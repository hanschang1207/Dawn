// 以簡化 DOM 測試戰鬥邏輯，無需安裝套件
const document={
 getElementById:()=>({showModal(){this.open=true},close(){this.open=false},get innerText(){return this.innerHTML}}),
 createElement:()=>({style:{},remove(){}}),querySelector:()=>({append(){}})
}
const src=require('fs').readFileSync(__dirname+'/battle.js','utf8')
const setTimeout=()=>{}
function simulate(){
 render=()=>{}
 let seed=684
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(let build of ['basic','combo','array','physical','ritual','smash']){
 let wins=0,p2=0
 for(let attempt=0;attempt<300;attempt++){
 start();room=5;progress=12;stats=build==='physical'||build==='smash'?[10,10,4,6]:[1,16,4,9];hp=maxHP()
 if(build!=='physical'&&build!=='smash')deck=deck.filter(k=>k!==7)
 if(build==='array')deck.push(8)
 if(build==='combo')deck.push(3,3,9)
 if(build==='physical')deck.push(7,7,7)
 if(build==='ritual')deck.push(13,16,17)
 if(build==='smash')deck=deck.filter(k=>k!==5).concat(20,21,22)
 battle();beginLord(process.argv.includes("--original"))
 for(let i=0;i<500&&inFight;i++){
 if(waiting){resumeStory();continue}
 let e=enemies[0],{d,n}=intent(e)
 const find=(...ids)=>hand.findIndex(c=>ids.includes(c.k)&&pay(c)<=ap)
 let target=hand.findIndex(c=>repeatable(c)&&!c.temp)
 if(mode==='boost'||mode==='repeat'){choose(target>=0?target:hand.findIndex(c=>magic(c.k)));continue}
 if(mode==='drop'){hand.forEach((c,j)=>{if(!c.repeat&&!cone(c.k)&&![6,2].includes(c.k))marked.add(j)});finish();continue}
 if(mode==='forge'){hand.forEach((c,i)=>{if(c.k===hand[chosen].k-16)marked.add(i)});reinforce();continue}
 if(mode==='aim'){attack(0);continue}
 let index=hand.findIndex(c=>magic(c.k)&&pay(c)===0)
 if(index<0&&find(20,13)>=0)index=find(20,13)
 if(index<0&&build==='smash'){
  if(find(22)>=0&&ap>=4&&!buffs.cast)index=find(0,1)
  if(index<0&&find(21)>=0&&ap>=4&&!e.exposed)index=find(21)
  if(index<0)index=find(22,21)
 }
 if(index<0&&build==='ritual'){
  if(buffs.ritual&&e.el==='光')index=find(1,19)
  if(buffs.ritual&&e.el==='暗')index=find(0,18)
  if(index<0)index=find(18,19)
  for(let j=0;j<2;j++)if(index<0&&find(16+j)>=0&&hand.filter(c=>c.k===j).length>=2)index=find(16+j)
 }
 if(index<0&&find(8)>=0)index=find(8)
 if(index<0&&target>=0&&!hand[target].repeat&&ap>=2&&hand.length>=4)index=find(3)
 if(index<0&&shield+block<d*n&&e.hp+e.armor>10)index=find(6)
 if(index<0&&shield+block<d*n&&e.hp+e.armor>10)index=find(2)
 if(index<0&&target>=0&&ap>=2&&!hand[target].boost)index=find(5)
 if(index<0)index=find(0,1,7)
 if(index<0)index=find(4,6,5)
 if(index>=0){choose(index,undefined,true);continue}
 mode='end';hand.forEach((c,j)=>{if(marked.size<2&&[2,3,5,16,17].includes(c.k))marked.add(j)});finish()
 }
 if(enemies[0].phase===2)p2++
 if(inFight)throw Error('unfinished simulation');if(!enemies[0].hp)wins++
 }
 console.log(build,p2,wins)
 }
}
eval(src+'\n;('+simulate.toString()+')()')
