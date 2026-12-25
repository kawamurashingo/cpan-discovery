#!/bin/sh
# CPAN Discovery #8: task-level comparison, not a benchmark.
# Run with Perl (JSON::PP), Python 3, Ruby (json), jq and jq-lite on PATH.
# Override any executable with PERL, PYTHON, RUBY, JQ or JQ_LITE.
set -eu
perl_bin=${PERL:-perl}
python_bin=${PYTHON:-python3}
ruby_bin=${RUBY:-ruby}
jq_bin=${JQ:-jq}
jq_lite_bin=${JQ_LITE:-jq-lite}

# Select explicit JSON false only, in input order. Numeric zero, null,
# missing, the string "false", and true are not matches.
fixture='{"jobs":[{"id":"a","enabled":false},{"id":"b","enabled":0},{"id":"c","enabled":null},{"id":"d"},{"id":"e","enabled":"false"},{"id":"f","enabled":true},{"id":"g","enabled":false}]}'
expected='["a","g"]'
filter='[.jobs[] | select(.enabled == false) | .id]'

check() {
    name=$1
    shift
    if ! actual=$(printf '%s\n' "$fixture" | "$@"); then
        printf '%s: command failed\n' "$name" >&2
        return 1
    fi
    if [ "$actual" != "$expected" ]; then
        printf '%s: expected %s; got %s\n' "$name" "$expected" "$actual" >&2
        return 1
    fi
    printf '%s: %s\n' "$name" "$actual"
}

check 'Perl JSON::PP' "$perl_bin" -MJSON::PP -0777 -ne '
    my $input = decode_json($_);
    print encode_json([
        map { $_->{id} }
        grep { JSON::PP::is_bool($_->{enabled}) && !$_->{enabled} }
        @{$input->{jobs}}
    ]), "\n";
'
check Python "$python_bin" -c '
import json, sys
jobs = json.load(sys.stdin)["jobs"]
print(json.dumps([row["id"] for row in jobs if row.get("enabled") is False],
                 separators=(",", ":")))
'
check Ruby "$ruby_bin" -rjson -e '
  jobs = JSON.parse($stdin.read).fetch("jobs")
  puts JSON.generate(jobs.select { |row| row["enabled"].equal?(false) }
                         .map { |row| row.fetch("id") })
'
check jq "$jq_bin" -c "$filter"
check jq-lite "$jq_lite_bin" -c "$filter"
