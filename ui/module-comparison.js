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
  // Task descriptions are editorial guidance, independent of report counts.
  const tasks = new Map([
    ["JSON::PP","JSONを読み書きする。Perl 5.14以降に標準同梱","Read and write JSON with the module bundled since Perl 5.14"],
    ["JSON::MaybeXS","環境ごとに利用できるJSON実装を自動で選ぶ","Automatically select an available JSON backend"],
    ["Cpanel::JSON::XS","コンパイル済みのJSON実装を指定して使う","Use a specific compiled JSON backend"],
    ["JQ::Lite","jq風の式で必要な値だけを抽出する","Extract values with jq-style filters"],
    ["Text::CSV_PP","追加のCコンパイラなしでCSVを読み書きする","Read and write CSV using pure Perl"],
    ["Text::CSV_XS","大量のCSV処理で速度を重視し、XSを導入できる","Try a compiled parser for high-volume CSV workloads"],
    ["HTTP::Tiny","URLからページやAPIの応答を取得する","Fetch a page or make a simple API request"],
    ["URI","通信せずにURLやクエリ文字列を組み立てる","Build URLs and query strings without sending a request"],
    ["HTTP::API::Core","APIの再試行やページ送りをまとめて扱う","Manage API retries and pagination"],
    ["Time::Piece","ログの日付を読み取り、表示形式を変える","Parse log timestamps and change their format"],
    ["DateTime","夏時間を考慮して地域間で時刻を変換する","Convert between named time zones with daylight saving rules"],
    ["Path::Tiny","パスの組み立てからファイルの読み書きまで扱う","Build paths and read or write files"],
    ["File::Slurper","文字コードを指定してファイル全体を一度に読む","Read a whole text file with an explicit encoding"],
    ["File::Path","複数階層のディレクトリをまとめて作る","Create a nested directory tree"],
    ["Archive::Tar","tarファイルの中身を一覧する","List the contents of a tar archive"],
    ["File::Temp","一時ファイルや一時ディレクトリを作る","Create temporary files or directories"],
    ["Getopt::Long","自作コマンドの引数やオプションを解析する","Parse options for your command"],
    ["File::Which","コマンドがPATH上にあるか調べる","Locate an executable on PATH"],
    ["Capture::Tiny","既存処理の標準出力と標準エラーを別々に取得する","Capture standard output and errors separately"],
    ["IPC::System::Simple","外部コマンドの異常終了を例外として扱う","Treat unexpected command exit codes as exceptions"],
    ["YAML::Tiny","単純なキーと値だけのYAML設定を読む","Read simple YAML settings using a limited subset"],
    ["YAML::PP","YAMLのスキーマやタグの扱いを指定する","Choose how YAML schemas and tags are handled"],
    ["Config::Tiny","INI形式の設定をセクションごとに読む","Read settings from INI sections"],
    ["Text::Trim","文字列の両端だけから空白を取り除く","Trim whitespace at the edges only"],
    ["String::Util","文中の連続する空白も一つにまとめる","Also collapse repeated whitespace within text"],
    ["Encode","バイト列と文字列の間で文字コードを変換する","Decode bytes or encode characters"],
    ["Unicode::Normalize","同じ文字の異なるUnicode表現をそろえる","Normalize equivalent Unicode sequences"],
    ["Text::Unidecode","元の表記を失ってもよい場合にASCIIへ近似変換する","Approximate Unicode as ASCII when information loss is acceptable"],
    ["Text::Diff","変更前後のテキストを行ごとに比較する","Compare two texts line by line"],
    ["List::Util","配列の合計や最大値を求める","Find the sum or maximum of a list"],
    ["MIME::Base64","バイナリをBase64に変換する","Encode binary data as Base64"],
    ["Spreadsheet::Read","表計算のセル名と行・列番号を変換する","Convert spreadsheet cell labels to coordinates"],
    ["Data::Printer","入れ子のデータを見やすく表示する","Inspect nested data"],
    ["DBI","ドライバーを通してSQLを実行する","Run SQL through a database driver"],
    ["Try::Tiny","例外を捕捉してエラー処理を行う","Catch exceptions and handle errors"],
    ["File::Copy::Recursive","ディレクトリ階層をコピーする","Copy a directory tree"],
    ["Module::Runtime","実行時に既知のモジュールを読み込む","Load a known module at runtime"],
    ["Role::Tiny","クラス間で役割を共有する","Share roles between classes"],
    ["HTTP::Date","HTTPヘッダーの日付を変換する","Convert HTTP header dates"],
    ["Test::Deep","入れ子のデータをテストで比較する","Test nested data structures"],
    ["Log::Any","出力先を選べるログAPIを使う","Log using a selectable adapter"],
    ["Test::Fatal","例外を捕捉して内容を確認する","Capture an exception and inspect it"],
    ["Test::Warnings","警告を捕捉して期待値と比較する","Capture and assert warnings"],
    ["Test::Exception","例外発生をパターンで検証する","Assert that an exception matches a pattern"],
    ["Crypt::URandom", "OSの乱数をバイト列で取得", "Read random bytes from the OS"],
    ["Crypt::SysRandom", "Perl実装でもOS乱数を取得", "Read OS randomness with a Perl fallback"],
    ["Sys::GetRandom", "XSからgetrandomを直接呼ぶ", "Call getrandom directly via XS"],
    ["UUID::URandom", "レコード識別用のUUIDを生成", "Generate a UUID for a record"],
    ["Crypt::URandom::Token", "文字列のランダムトークンを生成", "Generate a random token as text"],
    ["Test::More", "期待した値と一致するかテスト", "Check a result with a simple test"],
    ["ExtUtils::MakeMaker", "配布準備でモジュールの版を読み取る", "Read a module version for packaging"],
    ["File::Spec", "OSに合わせてパスを組み立てる", "Build a path using platform conventions"],
    ["IO::File", "一時ファイルに書き込んで読み戻す", "Read and write a temporary file handle"],
    ["Carp", "呼び出し元に引数の誤りを伝える", "Report invalid arguments at the caller"],
    ["Test::Differences","文字列の不一致を差分付きで検証する","Assert text equality with diff diagnostics"],
    ["File::HomeDir","OSに応じたユーザーのホームディレクトリを取得する","Find the user’s home directory across supported operating systems"],
    ["File::ShareDir","インストール済みの配布物に付属するデータを探す","Find data shipped with an installed distribution"],
    ["Term::ReadKey","対話型CLIの端末サイズやキー入力を扱う","Work with terminal dimensions and input"],
    ["Module::Load","モジュール名から読み込む。クラスの返却が不要な場合","Load a known module by name when a returned class name is unnecessary"]
  ].map(([id,ja,en])=>[id,[ja,en]]));
  const starters = new Map([["json","JSON::PP"],["csv","Text::CSV_PP"],["http","HTTP::Tiny"],["dates","Time::Piece"],["filesystem","Path::Tiny"]]);
  function choices(entries, state, verdict) {
    if(entries.length<2 || (!state.q && state.purpose==="all"))return [];
    const groups=new Set(entries.map(m=>m.purpose));
    const term=state.q?.trim().toLowerCase();
    const group=term || entries[0].purpose;
    const simple=term ? starters.has(term) : groups.size===1;
    const rows=entries.map(m=>{
      const status=verdict(m);
      return {m,status,first:simple && m.purpose===group && starters.get(group)===m.id && status==="no-listed" && !m.maintenance?.archived && !m.editorialConflict};
    });
    return rows.sort((a,b)=>Number(b.first)-Number(a.first)||Number(a.status==="affected")-Number(b.status==="affected"));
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
      const picker=make("div","","task-picker");
      picker.hidden=true;
      panel.before(picker);
      const cards=new Map([...section.querySelectorAll("article[data-module]")].map(c=>[c.dataset.module,c]));
      section.showChoices=(entries,state)=>{
        const rows=choices(entries,state,m=>search.securityStatus(m,catalog));
        picker.replaceChildren();
        picker.hidden=!rows.length;
        if(!rows.length)return;
        picker.append(make("h3",t("どれを選ぶ？","Which module fits?")));
        const extra=make("details");
        extra.append(make("summary",t("ほかの用途を見る","More tasks")));
        const cutoff=rows.length>5?3:5;
        rows.forEach(({m,first,status},i)=>{
          const card=cards.get(m.id);
          const task=tasks.has(m.id)?t(...tasks.get(m.id)):card.querySelector(".task")?.textContent;
          const button=make("button","","task-option");
          button.type="button";
          const label=make("span",task||m.id);
          if(first)label.prepend(make("strong",t("迷ったらまず","Start here")));
          if(m.editorialConflict)label.append(make("small",t("運営者のモジュール","Owner-authored")));
          if(status==="affected")label.prepend(make("strong",t("掲載版に脆弱性あり","Advisory affects this release"),"task-alert"));
          else if(status!=="no-listed")label.append(make("small",t("脆弱性照合は未確認","Advisory check unconfirmed")));
          button.append(label,make("b",m.id+" →"));
          button.onclick=()=>{
            const details=card.querySelector(".module-more");
            if(details)details.open=true;
            card.tabIndex=-1;
            card.focus({preventScroll:true});
            card.scrollIntoView({block:"center"});
          };
          (i<cutoff?picker:extra).append(button);
        });
        if(rows.length>cutoff)picker.append(extra);
      };
      controls.push({t,panel,heading,status,body,clear,buttons});
    }
    refresh();
  }
  return {profile,install,choices,tasks};
})();
if(typeof module!=="undefined" && module.exports)module.exports=DiscoveryComparison;
