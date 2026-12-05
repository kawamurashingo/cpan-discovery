# CPAN Discovery

Find great modules, not just popular ones. An independent bilingual editorial project and sister initiative to [CPAN Rescue](https://cpan-rescue.com/).

## Preview

Open `index.html` in a browser. No dependencies or build step. English is the default; Japanese is available via the language switch. Search filters the displayed candidates. Initial entries are documentation-based previews, not verified recommendations.

## Public website

[CPAN Discovery](https://cpan-discovery.pannakoota.chatgpt.site/)

Published on 2026-12-06 (JST) as a public, independent ChatGPT Site using the standard Sites URL. English is the default; Japanese switching and module search were verified in the published site. CPAN Rescue remains a separate site.

- Website source commit: [`0b4dc5b2ce0960b03ee2df19f72d854e9d08e312`](https://github.com/kawamurashingo/cpan-discovery/commit/0b4dc5b2ce0960b03ee2df19f72d854e9d08e312)
- Sites project ID: `appgprj_6b149139cfa4819180d6681904dda0a7`
- Sites saved version: `appgprj_6b149139cfa4819180d6681904dda0a7~appgver_7a28a75d8ebc81918e60d4aa0ae5a081`

## Publish with ChatGPT Sites

GitHub is the canonical source and revision history. The requested public host is ChatGPT Sites, not GitHub Pages. Deploy the HTML, CSS and JavaScript from the same Git commit to a separate CPAN Discovery Site, verify the bilingual content and search, and record the public URL and deployed commit once verified. Do not modify the CPAN Rescue site or configure a custom domain without a domain decision. The public URL and deployed website source commit are recorded above. Documentation-only commits may follow that source commit without changing the deployed page.

For a self-contained HTML export, run `python3 tools/export_site.py` from the repository root. The output is `dist/index.html`. Deploy the generated `dist/index.html` through the supported Sites publishing workflow; the script does not publish anything. Set `.openai/hosting.json` in the deployment checkout to the existing Sites project ID above and `static.directory` to `dist`. Keep GitHub as the canonical source; Sites stores a deployment copy. Verify the resulting site in the browser before recording a new deployment.

## Maintenance

Research weekly; update the matching English and Japanese cards in `index.html` and record changes in `CHANGELOG.md`. Follow `EDITORIAL.md`. Retain previous entries unless a documented correction requires revision. Use a pull request for substantial changes. No official CPAN endorsement is implied.

The source license is not yet selected; confirm licensing before accepting external contributions.
