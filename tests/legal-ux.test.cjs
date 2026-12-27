const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {stripTypeScriptTypes}=require('node:module');

test('access and privacy translations have matching, non-empty entries',async()=>{
  const source=stripTypeScriptTypes(readFileSync('apps/web/app/legal/labels.ts','utf8'));
  const {labels}=await import('data:text/javascript,'+encodeURIComponent(source));
  assert.deepEqual(Object.keys(labels['pt-BR']).sort(),Object.keys(labels['en-US']).sort());
  for(const dictionary of Object.values(labels)){
    for(const text of Object.values(dictionary))assert.ok(text.trim());
  }
});
