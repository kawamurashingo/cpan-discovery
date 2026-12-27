#!/usr/bin/env python3
"""Discovery #8: deterministic no-follow regular-file inventory on POSIX.

Perl File::Find, Python os.walk, Ruby Find use their standard libraries.
NUL-delimited paths preserve LF, tab, spaces and non-ASCII filename bytes.
Run as an unprivileged POSIX user: python3 tools/check-file-inventory.py
Use PERL or RUBY to select an alternative executable. The permission test
requires a filesystem on which mode 000 actually blocks directory reads.
Only a temporary fixture is traversed; root, traversal races, Windows and
performance are outside the scope of this comparison.
"""
import os
import subprocess
import sys
import tempfile

PERL = r'''
use strict;
use warnings;
use File::Find;
my $root = shift @ARGV;
my @paths;
local $SIG{__WARN__} = sub { die @_ } if $ENV{STRICT_TRAVERSAL};
binmode STDOUT, ':raw';
find({ no_chdir => 1, follow => 0, wanted => sub {
    my $name = $File::Find::name;
    my $regular;
    if ($ENV{FOLLOW_FILE_LINKS}) {
        $regular = -f $name;
    } else {
        lstat($name) or die "lstat failed: $name: $!";
        $regular = -f _;
    }
    push @paths, substr($name, length($root)+1) if $regular;
}}, $root);
print map { $_, "\0" } sort @paths;
'''
PYTHON = r'''
import os, stat, sys
root = os.fsencode(sys.argv[1])
paths = []
def onerror(error):
    raise error
for directory, _, files in os.walk(root, followlinks=False,
                                   onerror=onerror if os.getenv("STRICT_TRAVERSAL") else None):
    for name in files:
        item = os.path.join(directory, name)
        regular = (os.path.isfile(item) if os.getenv("FOLLOW_FILE_LINKS")
                   else stat.S_ISREG(os.lstat(item).st_mode))
        if regular:
            paths.append(os.path.relpath(item, root))
sys.stdout.buffer.write(b"".join(x + b"\0" for x in sorted(paths)))
'''
RUBY = r'''
require "find"
root = ARGV.fetch(0).b
paths = []
Find.find(root, ignore_error: !ENV["STRICT_TRAVERSAL"]) do |name|
  regular = ENV["FOLLOW_FILE_LINKS"] ? File.file?(name) : File.lstat(name).file?
  paths << name.b.byteslice(root.bytesize + 1..-1) if regular
end
STDOUT.binmode
paths.sort.each { |name| STDOUT.write(name + "\0") }
'''

def packed(paths):
    return b"".join(x + b"\0" for x in sorted(paths))

def check(name, command, root, expected, env):
    q = subprocess.run(command + [root], capture_output=True, timeout=10, env=env)
    if q.returncode != 0 or q.stderr or q.stdout != expected:
        raise SystemExit(f"{name}: expected {expected!r}, got {q.stdout!r}, stderr={q.stderr!r}, rc={q.returncode}")
    print(f"{name}: {len(q.stdout.split(bytes([0])))-1} exact paths")

def main():
    env = dict(os.environ, LC_ALL="C")
    env.pop("FOLLOW_FILE_LINKS", None)
    env.pop("STRICT_TRAVERSAL", None)
    files = [b".hidden", b"normal.txt", b"sub/a space", b"sub/new\nline",
             b"sub/tab\tname", b"sub/\xe6\x97\xa5.txt"]
    with tempfile.TemporaryDirectory(prefix="discovery-inventory-") as root:
        base = os.fsencode(root)
        os.mkdir(base + b"/sub")
        os.mkdir(base + b"/empty")
        for path in files:
            with open(os.path.join(base, path), "wb") as out:
                out.write(b"fixture\n")
        os.symlink(b"normal.txt", base + b"/file-link")
        os.symlink(b"sub", base + b"/directory-link")
        os.symlink(b"..", base + b"/sub/parent-link")
        os.symlink(b"missing", base + b"/dangling-link")
        os.mkfifo(base + b"/not-a-regular-file")
        commands = {
            "Perl File::Find": [os.environ.get("PERL", "perl"), "-e", PERL],
            "Python os.walk": [sys.executable, "-c", PYTHON],
            "Ruby Find": [os.environ.get("RUBY", "ruby"), "-e", RUBY],
        }
        for name, command in commands.items():
            check(name, command, root, packed(files), env)
            check(name + " strict normal", command, root, packed(files),
                  dict(env, STRICT_TRAVERSAL="1"))
            # Negative control: ordinary file type checks follow file symlinks.
            # Traversal still must not descend into directory-link.
            check(name + " follow-file negative control", command, root,
                  packed(files + [b"file-link"]), dict(env, FOLLOW_FILE_LINKS="1"))

        # An unreadable directory must not yield an apparently complete list.
        blocked = base + b"/unreadable"
        os.mkdir(blocked)
        with open(blocked + b"/hidden", "wb") as out:
            out.write(b"fixture\n")
        os.chmod(blocked, 0)
        try:
            if os.access(blocked, os.R_OK):
                raise SystemExit("permission test requires an unprivileged user")
            for name, command in commands.items():
                q = subprocess.run(command + [root], capture_output=True, timeout=10, env=env)
                if q.returncode != 0 or q.stdout != packed(files):
                    raise SystemExit(f"{name}: unexpected default control {q.returncode}, {q.stdout!r}, {q.stderr!r}")
                print(f"{name} default: rc=0, partial six paths; diagnostic={bool(q.stderr)}")
                q = subprocess.run(command + [root], capture_output=True, timeout=10,
                                   env=dict(env, STRICT_TRAVERSAL="1"))
                if q.returncode == 0 or q.stdout or not q.stderr:
                    raise SystemExit(f"{name}: fail-closed control failed {q.returncode}, {q.stdout!r}, {q.stderr!r}")
                print(f"{name} strict: rc={q.returncode}, no stdout, diagnostic present")
        finally:
            os.chmod(blocked, 0o700)

if __name__ == "__main__":
    main()
