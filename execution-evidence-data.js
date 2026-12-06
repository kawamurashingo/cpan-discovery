"use strict";
// Reviewed CI snapshots. Import with tools/import_execution_evidence.cjs.
const DISCOVERY_EXECUTIONS = {
  "schemaVersion": "1.0.0",
  "kind": "cpan-discovery-execution-evidence",
  "importedAt": "2026-12-06T04:04:19.411Z",
  "recentMaxAgeDays": 90,
  "artifacts": [
    {
      "artifactId": 15958888075,
      "artifactName": "recipe-checks-perl-5.44",
      "archiveSha256": "013f4cc4795ea22ded808ff399d5cd022945b893ab1a9df09cd5026b35ae422f",
      "reportSha256": "5ccc401bf6a07e7078e54c83f99663e09b5c36e90f604177240e74effcd740e1",
      "rawReport": "{\n  \"schemaVersion\": \"1.0.0\",\n  \"kind\": \"cpan-discovery-execution-report\",\n  \"checkedAt\": \"2026-12-05T23:38:55.168Z\",\n  \"sourceRevision\": \"adb752b2a0787aa542bad1202231404871b10233\",\n  \"result\": \"passed\",\n  \"environment\": {\n    \"architecture\": \"x86_64-linux\",\n    \"modules\": {\n      \"Data::Dumper\": \"2.192\",\n      \"HTTP::Tiny\": \"0.096\",\n      \"Text::CSV_PP\": \"2.06\"\n    },\n    \"os\": \"linux\",\n    \"perl\": \"v5.44.0\"\n  },\n  \"testExitCode\": 0,\n  \"signal\": null,\n  \"scope\": \"Published recipe examples and registry/search tests; HTTP uses loopback fixtures. No public HTTPS, full distribution matrix or production workload claim.\",\n  \"recipes\": [\n    {\n      \"id\": \"csv\",\n      \"module\": \"Text::CSV_PP\",\n      \"codeSha256\": \"257fe0f4aabb05b50e1f1b3b05f1f14d4c6ff99e21a31e8695f8e26ec479fb84\",\n      \"protocol\": \"script-output-v1\",\n      \"result\": \"passed\"\n    },\n    {\n      \"id\": \"http\",\n      \"module\": \"HTTP::Tiny\",\n      \"codeSha256\": \"2980c184f4a1820e7ac51d0b671610dec18807609033bf7acfece05ed6ddf0e4\",\n      \"protocol\": \"http-fixture-v1\",\n      \"result\": \"passed\"\n    },\n    {\n      \"id\": \"inspect\",\n      \"module\": \"Data::Dumper\",\n      \"codeSha256\": \"78aa7f339d9c351260dc52ced8937fdbd4b789c19df5d1da80b30d68e5b6e6d9\",\n      \"protocol\": \"script-output-v1\",\n      \"result\": \"passed\"\n    }\n  ]\n}\n",
      "run": {
        "id": 47583512365,
        "url": "https://github.com/kawamurashingo/cpan-discovery/actions/runs/47583512365",
        "sourceRevision": "adb752b2a0787aa542bad1202231404871b10233",
        "conclusion": "success"
      }
    },
    {
      "artifactId": 15959631612,
      "artifactName": "recipe-checks-perl-5.42",
      "archiveSha256": "2aef518758fd48c6d3d55ff3b093819e0e4db45d7a033acd123e5347269495f0",
      "reportSha256": "139a8190912c13b73db8fa891b3fdb968d457a9ac3d675bf022a56e5bc8d550f",
      "rawReport": "{\n  \"schemaVersion\": \"1.0.0\",\n  \"kind\": \"cpan-discovery-execution-report\",\n  \"checkedAt\": \"2026-12-05T23:38:54.498Z\",\n  \"sourceRevision\": \"adb752b2a0787aa542bad1202231404871b10233\",\n  \"result\": \"passed\",\n  \"environment\": {\n    \"architecture\": \"x86_64-linux\",\n    \"modules\": {\n      \"Data::Dumper\": \"2.192\",\n      \"HTTP::Tiny\": \"0.096\",\n      \"Text::CSV_PP\": \"2.06\"\n    },\n    \"os\": \"linux\",\n    \"perl\": \"v5.42.3\"\n  },\n  \"testExitCode\": 0,\n  \"signal\": null,\n  \"scope\": \"Published recipe examples and registry/search tests; HTTP uses loopback fixtures. No public HTTPS, full distribution matrix or production workload claim.\",\n  \"recipes\": [\n    {\n      \"id\": \"csv\",\n      \"module\": \"Text::CSV_PP\",\n      \"codeSha256\": \"257fe0f4aabb05b50e1f1b3b05f1f14d4c6ff99e21a31e8695f8e26ec479fb84\",\n      \"protocol\": \"script-output-v1\",\n      \"result\": \"passed\"\n    },\n    {\n      \"id\": \"http\",\n      \"module\": \"HTTP::Tiny\",\n      \"codeSha256\": \"2980c184f4a1820e7ac51d0b671610dec18807609033bf7acfece05ed6ddf0e4\",\n      \"protocol\": \"http-fixture-v1\",\n      \"result\": \"passed\"\n    },\n    {\n      \"id\": \"inspect\",\n      \"module\": \"Data::Dumper\",\n      \"codeSha256\": \"78aa7f339d9c351260dc52ced8937fdbd4b789c19df5d1da80b30d68e5b6e6d9\",\n      \"protocol\": \"script-output-v1\",\n      \"result\": \"passed\"\n    }\n  ]\n}\n",
      "run": {
        "id": 47583512365,
        "url": "https://github.com/kawamurashingo/cpan-discovery/actions/runs/47583512365",
        "sourceRevision": "adb752b2a0787aa542bad1202231404871b10233",
        "conclusion": "success"
      }
    },
    {
      "artifactId": 15959960175,
      "artifactName": "recipe-checks-perl-5.40",
      "archiveSha256": "2bd6a47d4ec11181279ac907c2bf0717ad8336eef36b8b9dbaac8a10919556ab",
      "reportSha256": "c520c0e36603a626157bc206811e8df0a6246b81283b45657ae33cebfdc8ef16",
      "rawReport": "{\n  \"schemaVersion\": \"1.0.0\",\n  \"kind\": \"cpan-discovery-execution-report\",\n  \"checkedAt\": \"2026-12-05T23:39:00.062Z\",\n  \"sourceRevision\": \"adb752b2a0787aa542bad1202231404871b10233\",\n  \"result\": \"passed\",\n  \"environment\": {\n    \"architecture\": \"x86_64-linux\",\n    \"modules\": {\n      \"Data::Dumper\": \"2.189\",\n      \"HTTP::Tiny\": \"0.096\",\n      \"Text::CSV_PP\": \"2.06\"\n    },\n    \"os\": \"linux\",\n    \"perl\": \"v5.40.5\"\n  },\n  \"testExitCode\": 0,\n  \"signal\": null,\n  \"scope\": \"Published recipe examples and registry/search tests; HTTP uses loopback fixtures. No public HTTPS, full distribution matrix or production workload claim.\",\n  \"recipes\": [\n    {\n      \"id\": \"csv\",\n      \"module\": \"Text::CSV_PP\",\n      \"codeSha256\": \"257fe0f4aabb05b50e1f1b3b05f1f14d4c6ff99e21a31e8695f8e26ec479fb84\",\n      \"protocol\": \"script-output-v1\",\n      \"result\": \"passed\"\n    },\n    {\n      \"id\": \"http\",\n      \"module\": \"HTTP::Tiny\",\n      \"codeSha256\": \"2980c184f4a1820e7ac51d0b671610dec18807609033bf7acfece05ed6ddf0e4\",\n      \"protocol\": \"http-fixture-v1\",\n      \"result\": \"passed\"\n    },\n    {\n      \"id\": \"inspect\",\n      \"module\": \"Data::Dumper\",\n      \"codeSha256\": \"78aa7f339d9c351260dc52ced8937fdbd4b789c19df5d1da80b30d68e5b6e6d9\",\n      \"protocol\": \"script-output-v1\",\n      \"result\": \"passed\"\n    }\n  ]\n}\n",
      "run": {
        "id": 47583512365,
        "url": "https://github.com/kawamurashingo/cpan-discovery/actions/runs/47583512365",
        "sourceRevision": "adb752b2a0787aa542bad1202231404871b10233",
        "conclusion": "success"
      }
    }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = DISCOVERY_EXECUTIONS;
