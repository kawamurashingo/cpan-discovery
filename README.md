# CPAN Discovery

Find great modules, not just popular ones. An independent bilingual editorial project and sister initiative to [CPAN Rescue](https://cpan-rescue.com/).

## Preview

Open `index.html` in a browser. No dependencies or build step. English is the default; Japanese is available via the language switch. Search filters the displayed candidates. Initial entries are documentation-based previews, not verified recommendations.

## Publish with ChatGPT Sites

GitHub is the canonical source and revision history. The requested public host is ChatGPT Sites, not GitHub Pages. Deploy the HTML, CSS and JavaScript from the same Git commit to a separate CPAN Discovery Site, verify the bilingual content and search, and record the public URL and deployed commit once verified. Do not modify the CPAN Rescue site or configure a custom domain without a domain decision. Publication is currently pending access to Sites.

For a self-contained HTML export, run `python3 tools/export_site.py` from the repository root. The output is `dist/index.html`. Import only when the Sites environment supports it; the script does not publish anything. Verify the resulting site manually.

## Maintenance

Research weekly; update the matching English and Japanese cards in `index.html` and record changes in `CHANGELOG.md`. Follow `EDITORIAL.md`. Retain previous entries unless a documented correction requires revision. Use a pull request for substantial changes. No official CPAN endorsement is implied.

The source license is not yet selected; confirm licensing before accepting external contributions.
