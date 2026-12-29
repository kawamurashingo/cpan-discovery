const test=require("node:test");
const assert=require("node:assert/strict");
const engine=require("../app.js"),catalog=require("../catalog.js");
const ids=(purpose,q="")=>engine.search(catalog.modules,{purpose,q},catalog).map(m=>m.id).sort();
for(const parent of new Set(Object.values(engine.topics).map(t=>t.parent))) {
  test(parent+" subcategories cover the parent without duplicates",()=>{
    const children=Object.entries(engine.topics).filter(([,t])=>t.parent===parent);
    assert.deepEqual(children.flatMap(([k])=>ids(k)).sort(),ids(parent));
    for(const [purpose,t] of children) {
      assert.deepEqual(ids(purpose),[...t.ids].sort());
      assert.ok(t.en && t.ja);
      const url=engine.toURL("https://example.org/",{purpose,lang:"ja"});
      assert.equal(engine.fromURL(url).purpose,purpose);
    }
  });
}
test("keyword search respects subcategories",()=>{
  assert.deepEqual(ids("config","yaml"),["YAML::PP","YAML::Tiny"]);
  assert.deepEqual(ids("encoding","yaml"),[]);
  assert.equal(engine.fromURL("https://example.org/?purpose=toString").purpose,"all");
});
