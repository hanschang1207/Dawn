const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function tests(){
 let seed=713,steps=0,hits=0,turns=0,casts=new Set(),fightCount=0
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const pick=a=>a[rnd(a.length)]
 trainingMenu(true)
 render=()=>{}
 for(let run=0;run<3000;run++){
  lab.enemy=run%8;lab.partner=rnd(7)-1;lab.cards=Array.from({length:1+rnd(30)},()=>rnd(33));lab.stage=pick([1,5,9]);lab.stats=[1+rnd(20),1+rnd(30),4+rnd(10),1+rnd(14)]
  lab.ordered=!!rnd(2);fullFocus=!!rnd(2);spar();if(lab.enemy===6)beginLord(!!rnd(2))
  for(let t=0;t<100&&inFight;t++){
   steps++
   assert(hand.length<=slots()&&ap>=0&&hp>0&&hp<=maxHP()&&shield>=0&&block>=0)
   assert(!hand.some(c=>c.quick&&c.repeat))
   if(waiting){resumeStory();continue}
   const indices=hand.map((_,i)=>i)
   if(mode==='aim'){
    const e=pick(enemies.filter(x=>x.hp)),c=hand[chosen]
    const [low,high]=preview(c,e).match(/\d+/g).map(Number),before=e.hp
    attack(enemies.indexOf(e));hits++
    const actual=e.id===7?meter.last:before-e.hp
    assert(actual>=low&&actual<=high); continue
   }
   if(mode==='boost'||mode==='repeat'){
    choose(pick(indices.filter(i=>mode==='repeat'?repeatable(hand[i]):magic(hand[i].k))));continue
   }
   if(mode==='forge'||mode==='drop'){for(let i of indices)if(rnd(2))choose(i);if(mode==="forge"){if(!marked.size)choose(hand.findIndex(c=>c.k===hand[chosen].k-16));reinforce()}else finish();continue}
   assert.equal(mode,'play')
   const legal=indices.filter(i=>{const c=hand[i],k=c.k;return pay(c)<=ap&&available(k)&&(!searchSpell(k)||targetsFor(k).length)&&(k!==11||grave.length+drawPile.length)&&(k!==3||hand.some(repeatable))})
   if(!legal.length||!rnd(8)){mode='end';for(let i of indices)if(!rnd(3))choose(i);finish();turns++;continue}
   let i=pick(legal),k=hand[i].k;casts.add(k)
   choose(i,undefined,true)
   if(k===11)choose(i,1)
   if(searchSpell(k))pickSearch(i,pick(targetsFor(k)))
  }
  if(!inFight)fightCount++
 }
 console.log({steps,hits,turns,unique:casts.size,fightCount})
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+tests.toString()+')()')
