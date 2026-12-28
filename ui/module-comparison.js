// CPAN Discovery: evidence-based comparison, shared by the bilingual integrated UI.
// No new network requests or speculative compatibility classifications.
const DiscoveryComparison = (() => {
  const day = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0,10) : null;
  function profile(m, catalog, search, now = Date.now()) {
    const state = kind => search.factStatus(m, kind, now);
    const sample = (m.perl?.tested || []).filter(r => r.grade === "pass" && r.distributionVersion === m.version && r.source && search.perlParts(r.version) && r.os);
    const versions = [...new Set(sample.map(r => r.version))].sort((a,b)=>search.comparePerl(a,b));
    const os = [...new Set(sample.map(r=>r.os.toLowerCase()))].sort();
    const source = kind => m.provenance?.[kind]?.source;
    const checked = kind => day(m.provenance?.[kind]?.retrievedAt);
    const count = m.adoption?.dependents;
    const counts = m.perl?.testSummary?.counts;
    return {
      id:m.id, distribution:m.distribution, version:m.version, purpose:m.purpose,
      minimum:m.perl?.source && search.perlParts(m.perl.minimum) ? {value:m.perl.minimum, source:m.perl.source, basis:m.perl.basis} : null,
      tests: {status:state("tests"),checked:checked("tests"),source:source("tests"),counts: counts && Number.isInteger(counts.pass) && Number.isInteger(counts.fail) ? counts : null,
        earliest:versions[0]||null, latest:versions[versions.length-1]||null, os},
      release:{date:day(m.release?.date),source:m.release?.source,checked:checked("release"),status:state("release")},
      repository:{archived:typeof m.maintenance?.archived==="boolean"?m.maintenance.archived:null,lastCommit:day(m.maintenance?.commitDate),source:m.maintenance?.repository||source("repository"),checked:checked("repository"),status:state("repository")},
      advisory:{status:search.securityStatus(m,catalog,now),checked:day(m.security?.checkedAt),source:m.security?.source,affected:m.security?.affected?.map(a=>a.id||a.cve).filter(Boolean)||[]},
      dependents:m.adoption?.source && Number.isInteger(count) && count>=0 ? {value:count,source:m.adoption.source,checked:day(m.adoption.checkedAt)}:null,
      core:m.adoption?.core?.source && m.adoption.core.perl ? {perl:m.adoption.core.perl,source:m.adoption.core.source}:null
    };
  }
  function install({catalog, sections, search}) {
    const chosen = new Set(), controls = [];
    const limit = 3;
    const byId = new Map(catalog.modules.map(m=>[m.id,m]));
    const make=(tag, label="", cls="")=>{const el=document.createElement(tag);el.textContent=label;if(cls)el.className=cls;return el};
    function toggle(id) {
      if(chosen.has(id)) chosen.delete(id);
      else if(chosen.size<limit && byId.has(id)) chosen.add(id);
      refresh();
      if(chosen.size===2) for(const c of controls)c.panel.open=true;
    }
    function refresh() {
      const profiles=[...chosen].map(id=>profile(byId.get(id),catalog,search));
      for(const c of controls) {
        const {t,heading,body,clear,buttons,status}=c;
        const unknown=t("未確認","Unknown");
        heading.textContent=t(`モジュール比較 (${chosen.size}/${limit})`,`Compare modules (${chosen.size}/${limit})`);
        clear.disabled=!chosen.size;
        status.textContent=chosen.size<2?t("一覧の「比較に追加」で2〜3件を選択してください。","Choose 2–3 modules using Add to comparison on the cards."):t("掲載版の記録を比較しています。","Comparing evidence for the listed releases.");
        for(const [id,b] of buttons) {
          const selected=chosen.has(id);
          b.textContent=selected?t("比較中","Selected for comparison"):t("比較に追加","Add to comparison");
          b.setAttribute("aria-pressed",String(selected));
          b.disabled=!selected && chosen.size>=limit;
        }
        body.replaceChildren();
        if(profiles.length<2)continue;
        const table=make("table","","comparison-table");
        const caption=make("caption",t("長期利用の判断材料（Software Longevity）","Evidence for long-term use (Software Longevity)"));
        table.append(caption);
        const head=table.createTHead().insertRow();const feature=make("th",t("判断材料","Evidence"));feature.scope="col";head.append(feature);
        for(const p of profiles){const h=make("th",p.id);h.scope="col";h.append(make("small",p.distribution+" "+p.version));head.append(h)}
        const tbody=table.createTBody();
        const state=s=>({observed:t("取得済み","Retrieved"),historical:t("過去の記録","Historical"),unavailable:t("再取得不可","Refresh unavailable"),unknown})[s]||unknown;
        const cell=(value,source,detail)=>({value:value||unknown,source,detail});
        const date=d=>d?t("確認 "+d,"Checked "+d):t("確認日不明","Check date unknown");
        const fields=[
          [t("宣言された最低Perl","Declared minimum Perl"),p=>p.minimum?cell(p.minimum.value,p.minimum.source,p.minimum.basis==="metadata"?t("配布メタデータ","Release metadata"):t("作者の文書","Author documentation")):cell(unknown)],
          [t("PASSが報告されたPerl（標本）","Reported PASS Perl (sample)"),p=>cell(p.tests.earliest?(p.tests.earliest===p.tests.latest?p.tests.earliest:p.tests.earliest+" – "+p.tests.latest):unknown,p.tests.source,state(p.tests.status)+" · "+date(p.tests.checked))],
          [t("PASSが報告されたOS（標本）","Reported PASS OS (sample)"),p=>cell(p.tests.os.join(", "),p.tests.source,state(p.tests.status)+" · "+date(p.tests.checked))],
          [t("テスト報告（合格 / 失敗）","Test reports (pass / fail)"),p=>cell(p.tests.counts?String(p.tests.counts.pass)+" / "+String(p.tests.counts.fail):unknown,p.tests.source,state(p.tests.status)+" · "+date(p.tests.checked))],
          [t("掲載版リリース日","Listed release date"),p=>cell(p.release.date,p.release.source,state(p.release.status)+" · "+date(p.release.checked))],
          [t("リポジトリの状態・最終コミット","Repository status & last commit"),p=>cell(p.repository.archived===null?unknown:p.repository.archived?t("アーカイブ済み","Archived"):t("非アーカイブ","Not archived"),p.repository.source,[p.repository.lastCommit,state(p.repository.status),date(p.repository.checked)].filter(Boolean).join(" · "))],
          [t("掲載版の脆弱性照合","Advisories for listed release"),p=>cell(({affected:t("該当あり","Affected"),"no-listed":t("照合範囲で該当なし","No listed match"),stale:t("照合期限切れ","Stale check"),unknown})[p.advisory.status]||unknown,p.advisory.source,[...p.advisory.affected,date(p.advisory.checked)].join(" · "))],
          [t("他の配布物からの依存数","Dependent distributions"),p=>p.dependents?cell(String(p.dependents.value),p.dependents.source,date(p.dependents.checked)):cell(unknown)],
          [t("Perlへの同梱実績","Evidence of core bundling"),p=>p.core?cell("Perl "+p.core.perl,p.core.source,t("掲載CPAN版とは異なる場合あり","Bundled version may differ")):cell(unknown)]
        ];
        for(const [name,get] of fields) {
          const row=tbody.insertRow();const th=make("th",name);th.scope="row";row.append(th);
          for(const p of profiles){const d=get(p),td=row.insertCell();td.append(make("strong",d.value));if(d.detail)td.append(make("small",d.detail));if(d.source && /^https:\/\//.test(d.source)){const a=make("a",t("出典","Source"));a.href=d.source;a.target="_blank";a.rel="noopener noreferrer";td.append(a)}}
        }
        body.append(table,make("p",t("報告されたPerlの範囲は連続した全バージョンの対応を意味しません。未確認と失敗は別です。依存数は本番利用件数ではなく、直接・推移的な実行時依存関係は未収集です。照合結果も安全性や将来の保守を保証しません。","Reported Perl endpoints do not imply every intervening version passed. Unknown is not failure. Dependent counts are not production usage; direct and transitive runtime dependencies are not yet collected. Advisory checks and history do not guarantee safety or future maintenance."),"comparison-note"));
      }
    }
    for(const section of sections) {
      const t=(j,e)=>section.dataset.lang==="ja"?j:e;
      const panel=make("details","","comparison-panel"),heading=make("summary"),status=make("p","","comparison-status"),body=make("div","","comparison-body"),clear=make("button",t("比較をクリア","Clear comparison"),"comparison-clear");
      status.setAttribute("aria-live","polite");
      clear.type="button";clear.onclick=()=>{chosen.clear();refresh()};
      panel.append(heading,status,clear,body);
      section.querySelector(".grid").before(panel);
      const buttons=new Map();
      for(const card of section.querySelectorAll("article[data-module]")) {
        const id=card.dataset.module,b=make("button","","compare-button");b.type="button";b.setAttribute("aria-label",t("比較対象を切り替え: ","Toggle comparison: ")+id);
        b.onclick=()=>toggle(id);card.append(b);buttons.set(id,b);
      }
      controls.push({t,panel,heading,status,body,clear,buttons});
    }
    refresh();
  }
  return {profile,install};
})();
if(typeof module!=="undefined" && module.exports)module.exports=DiscoveryComparison;
