const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const tokens=require('../packages/tokens/tokens.json');
const css=fs.readFileSync(path.join(__dirname,'../packages/tokens/theme.css'),'utf8');

function luminance(hex) {
  const rgb=hex.replace('#','').match(/../g).map(x=>parseInt(x,16)/255)
    .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
}
function contrast(a,b){
  const l=[luminance(a),luminance(b)].sort((x,y)=>y-x);
  return (l[0]+0.05)/(l[1]+0.05);
}
test('tokens: contraste das combinações semânticas fundamentais nos dois temas',()=>{
  const pairs=[['text','background',4.5],['text','surface',4.5],['textSecondary','surface',4.5],
    ['accent','onAccent',4.5],['destructive','onDestructive',4.5],['controlBorder','surface',3],
    ['success','surface',4.5],['text','surfaceAlt',4.5],['accent','surface',4.5],['accent','background',4.5],['focus','background',3],['error','surface',4.5]];
  for(const theme of ['light','dark'])for(const [a,b,min]of pairs){
    const colors=tokens.color[theme];
    assert.ok(contrast(colors[a],colors[b])>=min,`${theme} ${a}/${b}`);
  }
});
test('tokens: cores CSS sincronizadas com fonte versionada',()=>{
  for(const theme of ['light','dark']){
    const block=css.split(`[data-theme='${theme}'] {`)[1].split('}')[0];
    for(const [name,value]of Object.entries(tokens.color[theme])){
      const key=name.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
      assert.ok(block.includes(`--${key}: ${value};`), `${theme} ${name}`);
    }
  }
});
