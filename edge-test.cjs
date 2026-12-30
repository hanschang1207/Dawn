const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function tests(){
 for(const style of [0,1,2]){
  start(style)
  assert.equal(defs[2][0],'法術格擋');assert.equal(defs[23][0],'法杖格擋')
 }
 trainingMenu(true);assert(fullFocus&&defs[15][1]===2)
 adjustCard(0,-1);assert.deepEqual(lab.cards,[])
 lab.cards=[6,0,4,5,6,0,0];spar()
 assert($('foes').innerHTML.includes('<svg'))
 block=8;shield=1;const old=hp;incoming(6,true);assert.deepEqual([block,shield,hp],[0,0,old-1])
 choose(2);assert.equal(cost(4),2);finish();assert.equal(cost(4),1)
 Object.assign(buffs,{riposte:8,reversal:25,weave:true,armed:true,trigger:true,parry:true,cones:[18],meditate:true})
 spar();const initial=JSON.stringify(buffs);clearBuffs();assert.equal(initial,JSON.stringify(buffs))
 hand=[{k:28}];drawPile=[15,{k:0,due:2},15,0];grave=[]
 choose(0);assert(box.innerHTML.includes('變化 ×2'))
 chooseKind(0,15);assert.deepEqual(grave,[28]);assert.deepEqual(drawPile,[15,{k:0,due:2},0])
 draw(2);assert.equal(hand[2].due,2);grant(hand[2],'repeat')
 finish();assert(hand[2].quick&&!hand[2].repeat&&!hand[1].quick)
 grant(hand[2],'repeat');assert(!hand[2].quick&&hand[2].repeat)
 finish();assert(!hand[2].quick&&!hand[2].repeat)
 for(const k of [31,32]){
  Object.assign(lab,{enemy:0,partner:1,cards:[k],stage:1});spar()
  enemies[0].hp=1;const before=enemies[1].hp;choose(0);attack(0)
  assert.equal(enemies[0].hp,0);assert(inFight&&enemies[1].hp>0)
  assert.equal(meter.total,1+before-enemies[1].hp)
 }
 start(1);room=7;allocated=[0,3,0,0];stats=[1,13,4,5];rest()
 redistribute(0,-1);assert.equal(respec[0],0)
 redistribute(1,-1);commitStats();assert.equal(stats[1],13)
 rest();redistribute();assert.deepEqual(respec,[0,0,0,0])
 console.log('Card identity, status, damage, practice and rest checks passed')
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+tests.toString()+')()')
