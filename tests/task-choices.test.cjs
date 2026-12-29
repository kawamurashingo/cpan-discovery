const test=require("node:test");
const assert=require("node:assert/strict");
const {tasks,choices}=require("../ui/module-comparison.js");
const {modules}=require("../catalog.js");
const json=modules.filter(m=>m.purpose==="json");
const ok=()=>"no-listed";
test("Each current choice has a distinct task in both languages",()=>{
  for(const m of modules)assert.ok(tasks.get(m.id)?.every(Boolean),m.id);
});
test("Do not rank the landing page, specific queries or a single result",()=>{
  assert.deepEqual(choices(modules,{purpose:"all",q:""},ok),[]);
  assert.deepEqual(choices(json.slice(0,1),{purpose:"json"},ok),[]);
  assert.ok(choices(json,{purpose:"json",q:"XS"},ok).every(r=>!r.first));
});
test("Only offer a visible starting point with current advisory evidence",()=>{
  const state={purpose:"json",q:""};
  assert.equal(choices(json,state,ok).find(r=>r.first).m.id,"JSON::PP");
  for(const status of ["unknown","affected","stale"])
    assert.ok(choices(json,state,()=>status).every(r=>!r.first));
  assert.ok(choices(json.filter(m=>m.id!=="JSON::PP"),state,ok).every(r=>!r.first));
});
test("A JSON keyword can also match API clients without losing the JSON starting point",()=>{
  const rows=choices([...json,modules.find(m=>m.id==="HTTP::Tiny")],{purpose:"all",q:"JSON"},ok);
  assert.equal(rows[0].m.id,"JSON::PP");
  assert.ok(rows[0].first);
});
