const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function tests(){
 trainingMenu(true)
 for(const id of [137,190]){
  staffTrial(id)
  for(let pass=0;pass<2;pass++){
   spar();beginLord(false)
   const boss=enemies[0]
   for(const [index,steps] of sequences[id].entries()){
    assert.equal(turn,index+1)
    const expected='第 '+turn+' 回合　'+steps.map(k=>defs[k][0]).join(' → ')+'　／　不棄牌'
    assert.equal(drillHint(),expected)
    assert($('labMeter').innerHTML.includes(expected))
    for(const k of steps){
     if(k===22)assert.equal(boss.hp,id===137?200:199)
     const idx=hand.findIndex(c=>c.k===k)
     assert(idx>=0&&pay(hand[idx])<=ap)
     choose(idx);if(mode==='aim')attack(0)
    }
    if(!waiting)finish()
   }
   assert.equal(boss.hp,id===137?30:0)
   assert.equal(meter.peak,id===137?170:199)
   resumeStory()
   if(id===190)assert(box.innerHTML.includes('溢出 39'))
  }
 }
 drill=0;lab.cards=[0,1,6,2,1];lab.enemy=6
 for(const hard of [false,true])for(const move of ['殘叫','驅逐符擊','怨靈狂潮',...cycle.filter(m=>m!=='怒靈絕唱')]){
  spar();beginLord(hard);const boss=enemies[0]
  Object.assign(boss,{phase:cycle.includes(move)?2:1,move,rage:4})
  hp=1;mode='end';marked.add(1);finish()
  assert(!inFight&&hp===0&&turn===1&&!waiting&&box.open)
  assert(box.innerHTML.includes('HP 1 → 0')&&box.innerHTML.includes('本場紀錄'))
  const count=logs.length
  finish();choose(0);attack(0);resumeStory()
  assert.equal(logs.length,count);assert.equal(turn,1)
 }
 for(let source of ['厄運','反噬']){
  spar();beginLord(false);hp=1
  if(source==='厄運')hand=[{k:12}]
  else debt=10
  finish();assert(!inFight&&turn===1&&box.innerHTML.includes(source))
 }
 spar();beginLord(false);Object.assign(enemies[0],{phase:2,move:cycle[3],seq:3,hp:50,rage:4})
 hp=53;hand=[];finish();assert(hp===1&&waiting&&turn===2&&!hand.length)
 resumeStory();assert(!inFight&&turn===2&&box.innerHTML.includes('本回合不補牌')&&box.innerHTML.includes('怨靈猛擊'))
 console.log('Fixed-seed replay, death and stun checks passed')
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+tests.toString()+')()')
