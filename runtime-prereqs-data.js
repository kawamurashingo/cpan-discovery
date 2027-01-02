"use strict";
// Generated from evidence/pause-meta-pilot-2026-12-29.json, evidence/runtime-prereqs-files-terminal-2027-01-02.json by tools/generate-runtime-prereqs.cjs.
const DISCOVERY_RUNTIME_PREREQS = [
  {
    "archivePath": "D/DA/DANKOGAI/Encode-3.25.tar.gz",
    "checkedAt": "2026-12-29T03:02:32.837475+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": false,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 3,
    "distribution": "Encode",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "5.58",
        "module": "Exporter",
        "requirement": "5.57",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.15",
        "module": "Storable",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": null,
        "module": "parent",
        "requirement": "0.221",
        "status": "not_bundled"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 1,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Test::More": "0.92"
        },
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "3.25",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/D/DA/DANKOGAI/Encode-3.25.meta",
    "sourceSha256": "a73229eb796cf5217c486169b3ae5af3d26ae867f546f18a2b5f091ba9df8565",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "D/DA/DANKOGAI/Encode-3.25.tar.gz",
    "checkedAt": "2026-12-29T03:02:32.837475+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 3,
    "distribution": "Encode",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "5.78",
        "module": "Exporter",
        "requirement": "5.57",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.32",
        "module": "Storable",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "0.241",
        "module": "parent",
        "requirement": "0.221",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Test::More": "0.92"
        },
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "3.25",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/D/DA/DANKOGAI/Encode-3.25.meta",
    "sourceSha256": "a73229eb796cf5217c486169b3ae5af3d26ae867f546f18a2b5f091ba9df8565",
    "status": "verified",
    "targetPerl": "v5.40.1"
  },
  {
    "archivePath": "E/ET/ETHER/File-Temp-0.2312.tar.gz",
    "checkedAt": "2026-12-29T03:03:15.240575+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": false,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 16,
    "distribution": "File-Temp",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.04",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.04",
        "module": "Carp::Heavy",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.12",
        "module": "Cwd",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.58",
        "module": "Exporter",
        "requirement": "5.57",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "Fcntl",
        "requirement": "1.03",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.08",
        "module": "File::Path",
        "requirement": "2.06",
        "status": "bundled_insufficient"
      },
      {
        "bundledVersion": "3.12",
        "module": "File::Spec",
        "requirement": "0.8",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.25",
        "module": "IO::Handle",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.10",
        "module": "IO::Seekable",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.09",
        "module": "POSIX",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.18",
        "module": "Scalar::Util",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.06",
        "module": "Symbol",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "constant",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.04",
        "module": "overload",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": null,
        "module": "parent",
        "requirement": "0.221",
        "status": "not_bundled"
      },
      {
        "bundledVersion": "1.03",
        "module": "strict",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 2,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": {
          "Dist::Zilla::PluginBundle::Author::ETHER": "0.168",
          "Dist::Zilla::PluginBundle::Git::VersionManager": "0.007"
        },
        "requires": {
          "Encode": "0",
          "File::Spec": "0",
          "IO::Handle": "0",
          "IPC::Open3": "0",
          "Pod::Wordlist": "0",
          "Test::CPAN::Changes": "0.19",
          "Test::CPAN::Meta": "0",
          "Test::Kwalitee": "1.21",
          "Test::Mojibake": "0",
          "Test::More": "0.96",
          "Test::Pod": "1.41",
          "Test::Pod::Coverage::TrustMe": "0.002001",
          "Test::Pod::No404s": "0",
          "Test::Portability::Files": "0",
          "Test::Spelling": "0.17",
          "warnings": "0"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": {
          "CPAN::Meta": "2.120900"
        },
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "File::Spec": "0.8",
          "FileHandle": "0",
          "Test::More": "0",
          "warnings": "0"
        },
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "5.006",
      "status": "met"
    },
    "releaseVersion": "0.2312",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/E/ET/ETHER/File-Temp-0.2312.meta",
    "sourceSha256": "f7cc42f5dc0b014fbb09eb528de6016172d212ce937e14b2bf8a981f0cfedfaf",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "E/ET/ETHER/File-Temp-0.2312.tar.gz",
    "checkedAt": "2026-12-29T03:03:15.240575+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 16,
    "distribution": "File-Temp",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.54",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.54",
        "module": "Carp::Heavy",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.91",
        "module": "Cwd",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.78",
        "module": "Exporter",
        "requirement": "5.57",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.18",
        "module": "Fcntl",
        "requirement": "1.03",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.18",
        "module": "File::Path",
        "requirement": "2.06",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.91",
        "module": "File::Spec",
        "requirement": "0.8",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.55",
        "module": "IO::Handle",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.55",
        "module": "IO::Seekable",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.20",
        "module": "POSIX",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.63",
        "module": "Scalar::Util",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.09",
        "module": "Symbol",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.33",
        "module": "constant",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.37",
        "module": "overload",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "0.241",
        "module": "parent",
        "requirement": "0.221",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.13",
        "module": "strict",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": {
          "Dist::Zilla::PluginBundle::Author::ETHER": "0.168",
          "Dist::Zilla::PluginBundle::Git::VersionManager": "0.007"
        },
        "requires": {
          "Encode": "0",
          "File::Spec": "0",
          "IO::Handle": "0",
          "IPC::Open3": "0",
          "Pod::Wordlist": "0",
          "Test::CPAN::Changes": "0.19",
          "Test::CPAN::Meta": "0",
          "Test::Kwalitee": "1.21",
          "Test::Mojibake": "0",
          "Test::More": "0.96",
          "Test::Pod": "1.41",
          "Test::Pod::Coverage::TrustMe": "0.002001",
          "Test::Pod::No404s": "0",
          "Test::Portability::Files": "0",
          "Test::Spelling": "0.17",
          "warnings": "0"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": {
          "CPAN::Meta": "2.120900"
        },
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "File::Spec": "0.8",
          "FileHandle": "0",
          "Test::More": "0",
          "warnings": "0"
        },
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "5.006",
      "status": "met"
    },
    "releaseVersion": "0.2312",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/E/ET/ETHER/File-Temp-0.2312.meta",
    "sourceSha256": "f7cc42f5dc0b014fbb09eb528de6016172d212ce937e14b2bf8a981f0cfedfaf",
    "status": "verified",
    "targetPerl": "v5.40.1"
  },
  {
    "archivePath": "I/IS/ISHIGAKI/JSON-PP-4.19.tar.gz",
    "checkedAt": "2026-12-29T03:02:21.351314+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": false,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 2,
    "distribution": "JSON-PP",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.18",
        "module": "Scalar::Util",
        "requirement": "1.08",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "0.62",
        "module": "Test::More",
        "requirement": "0.88",
        "status": "bundled_insufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 1,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "4.19",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/I/IS/ISHIGAKI/JSON-PP-4.19.meta",
    "sourceSha256": "554211b7fcdee5674342c5e0080170b69da1cb6b9bf75de24b3fc952ff577eb3",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "I/IS/ISHIGAKI/JSON-PP-4.19.tar.gz",
    "checkedAt": "2026-12-29T03:02:21.351314+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 2,
    "distribution": "JSON-PP",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.63",
        "module": "Scalar::Util",
        "requirement": "1.08",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.302199",
        "module": "Test::More",
        "requirement": "0.88",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "4.19",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/I/IS/ISHIGAKI/JSON-PP-4.19.meta",
    "sourceSha256": "554211b7fcdee5674342c5e0080170b69da1cb6b9bf75de24b3fc952ff577eb3",
    "status": "verified",
    "targetPerl": "v5.40.1"
  },
  {
    "archivePath": "J/JK/JKEENAN/File-Path-2.24.tar.gz",
    "checkedAt": "2026-12-29T03:02:29.680991+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 4,
    "distribution": "File-Path",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "3.12",
        "module": "Cwd",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.58",
        "module": "Exporter",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.74",
        "module": "File::Basename",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.12",
        "module": "File::Spec",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Carp": "0",
          "Config": "0",
          "Errno": "0",
          "Fcntl": "0",
          "File::Spec::Functions": "0",
          "POSIX": "0",
          "SelectSaver": "0",
          "Test::Simple": "0.44"
        },
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "2.24",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/J/JK/JKEENAN/File-Path-2.24.meta",
    "sourceSha256": "b0c72daa77f5ec4d38609dcf2ff38af62927f6aff0b5ddcfe8e90d1e1ae771f4",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "J/JK/JKEENAN/File-Path-2.24.tar.gz",
    "checkedAt": "2026-12-29T03:02:29.680991+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 4,
    "distribution": "File-Path",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "3.91",
        "module": "Cwd",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.78",
        "module": "Exporter",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.86",
        "module": "File::Basename",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.91",
        "module": "File::Spec",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Carp": "0",
          "Config": "0",
          "Errno": "0",
          "Fcntl": "0",
          "File::Spec::Functions": "0",
          "POSIX": "0",
          "SelectSaver": "0",
          "Test::Simple": "0.44"
        },
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "2.24",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/J/JK/JKEENAN/File-Path-2.24.meta",
    "sourceSha256": "b0c72daa77f5ec4d38609dcf2ff38af62927f6aff0b5ddcfe8e90d1e1ae771f4",
    "status": "verified",
    "targetPerl": "v5.40.1"
  },
  {
    "archivePath": "K/KH/KHW/Unicode-Normalize-1.26.tar.gz",
    "checkedAt": "2026-12-29T03:02:35.511649+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 8,
    "distribution": "Unicode-Normalize",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.04",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "DynaLoader",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.58",
        "module": "Exporter",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.12",
        "module": "File::Spec",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.01",
        "module": "SelectSaver",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "constant",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.03",
        "module": "strict",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "warnings",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "5.006000",
      "status": "met"
    },
    "releaseVersion": "1.26",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/K/KH/KHW/Unicode-Normalize-1.26.meta",
    "sourceSha256": "d624070fe3c13eebcbc9db4d4f901acbc36f3f97c2a65b38e38e4db07ed366da",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "K/KH/KHW/Unicode-Normalize-1.26.tar.gz",
    "checkedAt": "2026-12-29T03:02:35.511649+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 8,
    "distribution": "Unicode-Normalize",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.54",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.56",
        "module": "DynaLoader",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.78",
        "module": "Exporter",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.91",
        "module": "File::Spec",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.02",
        "module": "SelectSaver",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.33",
        "module": "constant",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.13",
        "module": "strict",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.70",
        "module": "warnings",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "5.006000",
      "status": "met"
    },
    "releaseVersion": "1.26",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/K/KH/KHW/Unicode-Normalize-1.26.meta",
    "sourceSha256": "d624070fe3c13eebcbc9db4d4f901acbc36f3f97c2a65b38e38e4db07ed366da",
    "status": "verified",
    "targetPerl": "v5.40.1"
  },
  {
    "archivePath": "L/LE/LEONT/File-Slurper-0.014.tar.gz",
    "checkedAt": "2026-12-29T03:02:23.893992+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 7,
    "distribution": "File-Slurper",
    "dynamicConfig": 0,
    "modules": [
      {
        "bundledVersion": "1.04",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.12",
        "module": "Encode",
        "requirement": "2.11",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.58",
        "module": "Exporter",
        "requirement": "5.57",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "0.09",
        "module": "PerlIO::encoding",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "constant",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.03",
        "module": "strict",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "warnings",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "perl": "5.008"
        },
        "suggests": {
          "JSON::PP": "2.27300"
        }
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Test::More": "0",
          "Test::Pod": "1.41"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": {
          "PerlIO::utf8_strict": "0"
        },
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "File::Spec::Functions": "0",
          "File::Temp": "0",
          "FindBin": "0",
          "Test::More": "0",
          "Test::Warnings": "0",
          "perl": "5.008"
        },
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "5.008",
      "status": "met"
    },
    "releaseVersion": "0.014",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/L/LE/LEONT/File-Slurper-0.014.meta",
    "sourceSha256": "2cd9a6803752089a8cc74673e30581a7f5616a5f121f1bd0def9ae3d7533ab37",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "L/LE/LEONT/File-Slurper-0.014.tar.gz",
    "checkedAt": "2026-12-29T03:02:23.893992+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": true,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 7,
    "distribution": "File-Slurper",
    "dynamicConfig": 0,
    "modules": [
      {
        "bundledVersion": "1.54",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.21",
        "module": "Encode",
        "requirement": "2.11",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "5.78",
        "module": "Exporter",
        "requirement": "5.57",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "0.31",
        "module": "PerlIO::encoding",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.33",
        "module": "constant",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.13",
        "module": "strict",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.70",
        "module": "warnings",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 0,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": null,
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "perl": "5.008"
        },
        "suggests": {
          "JSON::PP": "2.27300"
        }
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Test::More": "0",
          "Test::Pod": "1.41"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": {
          "PerlIO::utf8_strict": "0"
        },
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "File::Spec::Functions": "0",
          "File::Temp": "0",
          "FindBin": "0",
          "Test::More": "0",
          "Test::Warnings": "0",
          "perl": "5.008"
        },
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "5.008",
      "status": "met"
    },
    "releaseVersion": "0.014",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/L/LE/LEONT/File-Slurper-0.014.meta",
    "sourceSha256": "2cd9a6803752089a8cc74673e30581a7f5616a5f121f1bd0def9ae3d7533ab37",
    "status": "verified",
    "targetPerl": "v5.40.1"
  },
  {
    "archivePath": "R/RE/REHSACK/File-HomeDir-1.006.tar.gz",
    "checkedAt": "2027-01-02T12:04:17.005237+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": false,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 7,
    "distribution": "File-HomeDir",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.04",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.12",
        "module": "Cwd",
        "requirement": "3.12",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.74",
        "module": "File::Basename",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.08",
        "module": "File::Path",
        "requirement": "2.01",
        "status": "bundled_insufficient"
      },
      {
        "bundledVersion": "3.12",
        "module": "File::Spec",
        "requirement": "3.12",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "0.16",
        "module": "File::Temp",
        "requirement": "0.19",
        "status": "bundled_insufficient"
      },
      {
        "bundledVersion": null,
        "module": "File::Which",
        "requirement": "0.05",
        "status": "not_bundled"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 3,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {},
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "POSIX": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Module::CPANTS::Analyse": "0.96",
          "Test::CPAN::Changes": "0",
          "Test::CheckManifest": "0",
          "Test::Kwalitee": "0",
          "Test::Perl::Critic": "0",
          "Test::PerlTidy": "0",
          "Test::Pod": "0",
          "Test::Pod::Coverage": "0",
          "Test::Pod::Spelling::CommonMistakes": "0",
          "Test::Spelling": "0"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Test::More": "0.9"
        },
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "v5.8.3",
      "status": "met"
    },
    "releaseVersion": "1.006",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/R/RE/REHSACK/File-HomeDir-1.006.meta",
    "sourceSha256": "9269ad329b7e5e59cc0b6ba0ca209493a69409855c80cd38577c1fdba98185cc",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "R/RE/REHSACK/File-HomeDir-1.006.tar.gz",
    "checkedAt": "2027-01-02T12:04:17.005237+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": false,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 7,
    "distribution": "File-HomeDir",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.54",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.91",
        "module": "Cwd",
        "requirement": "3.12",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.86",
        "module": "File::Basename",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "2.18",
        "module": "File::Path",
        "requirement": "2.01",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "3.91",
        "module": "File::Spec",
        "requirement": "3.12",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "0.2311",
        "module": "File::Temp",
        "requirement": "0.19",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": null,
        "module": "File::Which",
        "requirement": "0.05",
        "status": "not_bundled"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 1,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {},
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "POSIX": "0"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Module::CPANTS::Analyse": "0.96",
          "Test::CPAN::Changes": "0",
          "Test::CheckManifest": "0",
          "Test::Kwalitee": "0",
          "Test::Perl::Critic": "0",
          "Test::PerlTidy": "0",
          "Test::Pod": "0",
          "Test::Pod::Coverage": "0",
          "Test::Pod::Spelling::CommonMistakes": "0",
          "Test::Spelling": "0"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": null,
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "Test::More": "0.9"
        },
        "suggests": null
      }
    },
    "perlRequirement": {
      "bundledVersion": null,
      "module": "perl",
      "requirement": "v5.8.3",
      "status": "met"
    },
    "releaseVersion": "1.006",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/R/RE/REHSACK/File-HomeDir-1.006.meta",
    "sourceSha256": "9269ad329b7e5e59cc0b6ba0ca209493a69409855c80cd38577c1fdba98185cc",
    "status": "verified",
    "targetPerl": "v5.40.1"
  },
  {
    "archivePath": "R/RE/REHSACK/File-ShareDir-1.118.tar.gz",
    "checkedAt": "2027-01-02T12:04:20.077054+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": false,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 4,
    "distribution": "File-ShareDir",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.04",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": null,
        "module": "Class::Inspector",
        "requirement": "1.12",
        "status": "not_bundled"
      },
      {
        "bundledVersion": "3.12",
        "module": "File::Spec",
        "requirement": "0.80",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.05",
        "module": "warnings",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 1,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "File::ShareDir::Install": "0.13"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": {
          "File::ShareDir::Install": "0.08",
          "inc::latest": "0.500"
        },
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "File::ShareDir::Install": "0.13"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "File::ShareDir::Install": "0.08",
          "Module::CPANTS::Analyse": "0.96",
          "Test::CPAN::Changes": "0",
          "Test::CheckManifest": "0",
          "Test::Kwalitee": "0",
          "Test::Perl::Critic": "0",
          "Test::PerlTidy": "0",
          "Test::Pod": "0",
          "Test::Pod::Coverage": "0",
          "Test::Pod::Spelling::CommonMistakes": "0",
          "Test::Spelling": "0",
          "inc::latest": "0.500"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": {
          "List::MoreUtils": "0.428",
          "Params::Util": "1.07"
        },
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": {
          "CPAN::Meta": "2.11044"
        },
        "requires": {
          "File::Path": "2.08",
          "Test::More": "0.90"
        },
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "1.118",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/R/RE/REHSACK/File-ShareDir-1.118.meta",
    "sourceSha256": "ff9468df37c9cd5edf6d6974a07ab3119524ff18fe446401aad6c2524fca1bbf",
    "status": "verified",
    "targetPerl": "v5.8.8"
  },
  {
    "archivePath": "R/RE/REHSACK/File-ShareDir-1.118.tar.gz",
    "checkedAt": "2027-01-02T12:04:20.077054+00:00",
    "coreListVersion": "5.20250118_40",
    "coreOnly": false,
    "coreSnapshotKnown": true,
    "declaredModuleCount": 4,
    "distribution": "File-ShareDir",
    "dynamicConfig": 1,
    "modules": [
      {
        "bundledVersion": "1.54",
        "module": "Carp",
        "requirement": "0",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": null,
        "module": "Class::Inspector",
        "requirement": "1.12",
        "status": "not_bundled"
      },
      {
        "bundledVersion": "3.91",
        "module": "File::Spec",
        "requirement": "0.80",
        "status": "bundled_sufficient"
      },
      {
        "bundledVersion": "1.70",
        "module": "warnings",
        "requirement": "0",
        "status": "bundled_sufficient"
      }
    ],
    "nonBundledOrInsufficientModuleCount": 1,
    "otherRelations": {
      "build": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "File::ShareDir::Install": "0.13"
        },
        "suggests": null
      },
      "configure": {
        "conflicts": null,
        "recommends": {
          "File::ShareDir::Install": "0.08",
          "inc::latest": "0.500"
        },
        "requires": {
          "ExtUtils::MakeMaker": "0",
          "File::ShareDir::Install": "0.13"
        },
        "suggests": null
      },
      "develop": {
        "conflicts": null,
        "recommends": null,
        "requires": {
          "File::ShareDir::Install": "0.08",
          "Module::CPANTS::Analyse": "0.96",
          "Test::CPAN::Changes": "0",
          "Test::CheckManifest": "0",
          "Test::Kwalitee": "0",
          "Test::Perl::Critic": "0",
          "Test::PerlTidy": "0",
          "Test::Pod": "0",
          "Test::Pod::Coverage": "0",
          "Test::Pod::Spelling::CommonMistakes": "0",
          "Test::Spelling": "0",
          "inc::latest": "0.500"
        },
        "suggests": null
      },
      "runtime": {
        "conflicts": null,
        "recommends": {
          "List::MoreUtils": "0.428",
          "Params::Util": "1.07"
        },
        "suggests": null
      },
      "test": {
        "conflicts": null,
        "recommends": {
          "CPAN::Meta": "2.11044"
        },
        "requires": {
          "File::Path": "2.08",
          "Test::More": "0.90"
        },
        "suggests": null
      }
    },
    "perlRequirement": null,
    "releaseVersion": "1.118",
    "scope": "Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.",
    "source": "https://www.cpan.org/authors/id/R/RE/REHSACK/File-ShareDir-1.118.meta",
    "sourceSha256": "ff9468df37c9cd5edf6d6974a07ab3119524ff18fe446401aad6c2524fca1bbf",
    "status": "verified",
    "targetPerl": "v5.40.1"
  }
];
if (typeof module !== "undefined" && module.exports) module.exports = DISCOVERY_RUNTIME_PREREQS;
