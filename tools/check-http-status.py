#!/usr/bin/env python3
"""Discovery #8: loopback-only HTTP status and redirect comparison.

Run with Python 3, Perl HTTP::Tiny 0.096 and Ruby Net::HTTP.
PERL and RUBY override interpreter paths. No external network, TLS,
performance or installation-effort claim; Python uses stdlib urllib.
"""
import http.server
import os
import subprocess
import sys
import threading

PERL = r'''
use strict;
use warnings;
use HTTP::Tiny 0.096;
my $res = HTTP::Tiny->new(verify_SSL => 1, timeout => 10)->get($ARGV[0]);
die "HTTP $res->{status}: $res->{reason}\n" unless $res->{success};
print "HTTP $res->{status}\n";
'''
PYTHON = r'''
import sys, urllib.request, urllib.error
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
try:
    with opener.open(sys.argv[1], timeout=10) as res:
        print("HTTP", res.status)
except urllib.error.HTTPError as err:
    sys.exit(f"HTTP {err.code}: {err.reason}")
'''
RUBY = r'''
require "net/http"
require "uri"
def request(url)
  uri = URI(url)
  Net::HTTP.start(uri.host, uri.port, nil, open_timeout: 10, read_timeout: 10) do |http|
    http.get(uri.request_uri)
  end
end
url = ARGV.fetch(0)
res = request(url)
# Match this fixture's one relative redirect. Reject other destinations:
# this is not a general-purpose redirect handler.
if res.code == "302" && res["location"] == "/ok" && ENV["NO_FOLLOW"] != "1"
  res = request(URI.join(url, "/ok").to_s)
end
abort "HTTP #{res.code}: #{res.message}" unless res.is_a?(Net::HTTPSuccess)
puts "HTTP #{res.code}"
'''

class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        routes = {"/ok": 200, "/unavailable": 503, "/redirect": 302}
        self.send_response(routes.get(self.path, 404))
        if self.path == "/redirect":
            self.send_header("Location", "/ok")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def log_message(self, *args):
        pass

def check(name, command, url, expected, env):
    proc = subprocess.run(command + [url], capture_output=True, text=True,
                          timeout=15, env=env)
    if expected == 200:
        passed = (proc.returncode, proc.stdout, proc.stderr) == (0, "HTTP 200\n", "")
    else:
        passed = (proc.returncode != 0 and proc.stdout == ""
                  and proc.stderr.startswith(f"HTTP {expected}:"))
    if not passed:
        raise SystemExit(f"{name}: unexpected result: {proc}")
    print(f"{name}: {url.rsplit('/', 1)[-1]} => {expected}, exit {proc.returncode}")

def main():
    env = {k: v for k, v in os.environ.items() if not k.lower().endswith("_proxy")}
    env.pop("NO_FOLLOW", None)
    env["no_proxy"] = "127.0.0.1"
    commands = {
        "Perl HTTP::Tiny": [os.environ.get("PERL", "perl"), "-e", PERL],
        "Python urllib": [sys.executable, "-c", PYTHON],
        "Ruby Net::HTTP": [os.environ.get("RUBY", "ruby"), "-e", RUBY],
    }
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{server.server_port}"
        try:
            for name, command in commands.items():
                for path, status in (("/ok", 200), ("/unavailable", 503), ("/redirect", 200)):
                    check(name, command, base + path, status, env)
            # Default Ruby call does not follow the redirect: negative control.
            check("Ruby without follow", commands["Ruby Net::HTTP"], base + "/redirect",
                  302, dict(env, NO_FOLLOW="1"))
        finally:
            server.shutdown()
            thread.join()

if __name__ == "__main__":
    main()
