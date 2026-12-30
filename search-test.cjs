const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function tests(){
 start(1);room=0;battle()
 const a=[15,4,15,6,1,0,8],b=[1,6,8,0,15,15,4]
 function show(k,pile){
  hand=[{k}];drawPile=pile.slice();ap=4;reset();choose(0)
  assert.deepEqual(drawPile,pile);assert.equal(ap,4)
  if(k===30){assert(!box.innerHTML.includes("pickSearch"));searchMenu(0,true);assert(!box.innerHTML.includes("取消"))}
  const html=box.innerHTML;box.close();return html
 }
 for(const k of [28,29]){
  const html=show(k,a)
  assert.equal(html,show(k,b))
  assert.equal((html.match(/chooseKind/g)||[]).length,3)
  assert(html.includes('變化 ×2')&&!html.includes('pickSearch'))
  assert(html.includes('chooseKind(0,15)'))
  chooseKind(0,15)
  assert.deepEqual(drawPile,k===28?[1,6,8,0,15,4]:[1,6,8,0,15,4,15])
  assert.equal(ap,k===28?2:3)
  if(k===28)assert.equal(hand[0].k,15)
 }
 assert.notEqual(show(30,a),show(30,b))
 assert.equal((box.innerHTML.match(/pickSearch/g)||[]).length,5)
 drawPile=a;info();const first=box.innerHTML;drawPile=b;info()
 assert.equal(first,box.innerHTML)
 console.log('Search and deck order checks passed')
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+tests.toString()+')()')
