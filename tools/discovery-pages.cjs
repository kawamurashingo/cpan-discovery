'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {base,rows} = require('./discovery-data.cjs');
const {runtimePrerequisites} = require('../app.js');
const index = path.resolve(process.argv[2]);
const out = path.dirname(index);
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function write(file,data) {
  const dest = path.join(out,file);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,data);
}
let html = fs.readFileSync(index,'utf8');
const jsonld = data => '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c')+'</script>';
const byModule = new Map(require('../catalog.js').modules.map(m => [m.id,m]));
const guides = new Map(require('../catalog.js').modules.filter(m => m.guide).map(m => [m.id,m.guide]));
const items = [];
const links = [];
for (const [i,m] of rows.entries()) {
  const rel = m.url.slice(base.length);
  const detail = rel+'evidence.json';
  const id = esc(m.module);
  const title = id+' '+esc(m.version)+' · Perl requirements and tests';
  const min = esc(m.minimum_perl || 'Unknown / 未確認');
  const desc = id+' ('+esc(m.distribution)+') '+esc(m.version)+'. Declared Perl minimum: '+min+'. Sampled CPAN Testers reports: '+m.sampled_reports+'.';
  const guide = guides.get(m.module);
  const adoption = byModule.get(m.module).adoption;
  const runtime = runtimePrerequisites(byModule.get(m.module));
  const pass = m.example_pass;
  const anchor = (url,label) => {
    if(!/^https:\/\//.test(url)) throw Error('Expected HTTPS source');
    return '<a href="'+esc(url)+'">'+esc(label)+'</a>';
  };
  const h = '<h3>'+id+'</h3>';
  let count = 0;
  html = html.replaceAll(h,()=>{ count++; return '<h3><a href="'+rel+'">'+id+'</a></h3>'; });
  if (count !== 2) throw Error('Expected bilingual headings for '+id);
  items.push({'@type':'ListItem',position:i+1,name:m.module,url:m.url});
  links.push('- ['+m.module+' '+m.version+']('+m.url+'): [JSON]('+base+detail+')');
  write(detail, JSON.stringify(m,null,2)+'\n');
  write(rel+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | CPAN Discovery</title><meta name="description" content="${desc}">
<link rel="canonical" href="${m.url}"><link rel="alternate" type="application/json" href="evidence.json">
${jsonld({'@type':'WebPage',url:m.url,name:m.module+' '+m.version,about:{'@type':'SoftwareSourceCode',name:m.distribution,version:m.version,programmingLanguage:'Perl',url:m.release_source}})}
<style>body{margin:auto;padding:2rem 6%;max-width:46rem;font:17px/1.6 system-ui;color:#183042;background:#f7faf9;overflow-wrap:anywhere}a{color:#006554;text-underline-offset:3px}h1{letter-spacing:-.04em;font-size:clamp(2rem,6vw,3rem);margin:.5em 0}h2{font-size:1.14rem}section{background:white;border:1px solid #d2dfda;border-radius:14px;padding:0 1.4rem;margin:1rem 0}small{color:#485e68}nav,footer{display:flex;gap:1rem;flex-wrap:wrap}footer{margin-top:1.5rem}</style></head>
<body><nav><a href="../../">CPAN Discovery</a><a href="../../?lang=ja" lang="ja">日本語で検索</a></nav>
<main><h1>${id}</h1><p>${anchor(m.release_source,m.distribution+' '+m.version)} · ${esc(m.purpose)} · <small>Release checked ${esc(m.checked_at.slice(0,10))} UTC</small></p>
${adoption.snapshotDate && Number.isInteger(adoption.dependents) ? `<section><h2>CPAN River · 利用実績</h2><p>${anchor(adoption.source,m.distribution)} · ${adoption.dependents} directly dependent distributions · ${esc(adoption.snapshotDate)}</p><p>Includes build and test use. This is a distribution count. <span lang="ja">ビルドやテストも含む直接依存の配布数です。利用者数とは異なります。</span></p></section>` : ''}
${guide ? `<section><h2>${anchor(guide.url,guide.scope)}</h2><p>${esc(guide.en)}</p><p lang="ja">${esc(guide.ja)}</p><small>Guide coverage only · 監査認証を意味しません</small></section>` : ''}
<section><h2>Declared minimum Perl · <span lang="ja">最低要件</span></h2><p>${m.minimum_source ? anchor(m.minimum_source,min) : min}</p><p>Check the declared requirement separately from test results. <span lang="ja">申告された要件と動作実績は別々に確認してください。</span></p></section>
<section><h2>Declared runtime modules not satisfied by stock Perl · <span lang="ja">同梱版では不足する宣言上の実行時モジュール</span></h2>
${runtime.map(r => `<p>Perl ${esc(r.targetPerl.slice(1))}: ${r.status === "verified" ? `${r.nonBundledOrInsufficientModuleCount}/${r.declaredModuleCount} · ${anchor(r.source, "META v2")} · ${esc(r.checkedAt)} · Module::CoreList ${esc(r.coreListVersion)}` : "Not verified / 未確認"}</p>`).join("")}
<p>Declared direct module names only. Dynamic, transitive, build, test and optional dependencies are not assessed. Not an installation result or safety claim. <span lang="ja">宣言上の直接モジュール名数のみ。動的・間接・ビルド・テスト・任意依存、導入可否、安全性は別途確認が必要です。</span></p></section>
<section><h2>CPAN Testers · <span lang="ja">テスト実績</span></h2>
<p>${m.sampled_reports ? m.sampled_passes+' PASS / '+m.sampled_reports+' sampled reports · 抽出した報告の内訳' : 'No reports in this sample. <span lang="ja">収録した報告はありません。失敗を意味しません。</span>'}</p>
${pass ? '<p>'+anchor(pass.source,'Example PASS · Perl '+pass.perl+' · '+pass.os+' · '+pass.architecture)+' · '+esc(pass.reported_at.slice(0,10))+'</p>' : ''}
<p><small>${esc(m.tests_status)} · ${esc(m.tests_checked_at.slice(0,10))} UTC · Limited sample / 全環境の保証ではありません</small></p></section>
<footer><a href="evidence.json">JSON</a><a href="../../?q=${encodeURIComponent(m.module)}#find-en">Full evidence</a><a href="../../?lang=ja&amp;q=${encodeURIComponent(m.module)}#find-ja" lang="ja">出典と詳細</a></footer></main></body></html>`);
}
write(path.basename(index),html.replace('</head>','<link rel="alternate" type="application/json" href="https://raw.githubusercontent.com/kawamurashingo/cpan-discovery/registry/api/v1/registry.json">'+jsonld({'@type':'ItemList',name:'CPAN Discovery',itemListElement:items})+'</head>'));
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[base,...rows.map(m=>m.url)].map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('\n')+'\n</urlset>\n');
write('llms.txt','# CPAN Discovery\n\n> Selected Perl releases. Cite version, date and source. Missing tests are unknown. A PASS only covers the recorded environment.\n\n## Data\n\n- [Registry](https://raw.githubusercontent.com/kawamurashingo/cpan-discovery/registry/api/v1/registry.json)\n- [Contract](https://raw.githubusercontent.com/kawamurashingo/cpan-discovery/registry/api/v1/contract.json)\n\n## Modules\n\n'+links.join('\n')+'\n');
