const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function experiment(){
 trainingMenu(true)
 lab.enemy=6;lab.stats=[11,10,4,5];lab.ordered=true
 const random=Math.random
 const strikeFn=strike
 let raw=0
 strike=(c,e)=>raw=strikeFn(c,e)
 try{
 for(const opener of [6]){
  const moves=[[opener,6,6,6],[6,6,6,6],[26,13],[20,20],[20,20],[20,20],[20,0,23],[25,0,22]]
  lab.cards=moves.flat().concat(1,1)
  for(let seed=1;seed<=50000;seed++){
   let n=seed
   Math.random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
   spar();assert(room===5&&progress===12);beginLord(false);if(enemies[0].move!=='哀哭')continue
   const e=enemies[0],history=[]
   for(let j=0;j<8&&inFight&&!waiting;j++){
    for(const k of moves[j]){
     const idx=hand.findIndex(c=>c.k===k&&!c.temp)
     assert(idx>=0&&pay(hand[idx])<=ap)
     if(k===22)raw=0
     if(k===22)history.push([e.hp,e.armor,buffs.riposte,buffs.reversal,preview(hand[idx],e)])
     choose(idx);if(mode==='aim')attack(0)
    }
    history.push([turn,e.move,e.hp,e.armor,shield,hp])
    if(j<7)finish()
   }
   if(history.length===9&&history[7][0]===(opener===21?199:200)&&history[7][1]===0&&history[7][2]===8&&history[7][3]===25&&raw>=(opener===21?235:170)){
    console.log({seed,opener,raw,history});break
   }
   assert(seed!==50000)
  }
 }
 }finally{Math.random=random;strike=strikeFn}
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+experiment.toString()+')()')
