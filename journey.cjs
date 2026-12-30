// 以簡化 DOM 測試戰鬥邏輯，無需安裝套件
const document={
 getElementById:()=>({showModal(){this.open=true},close(){this.open=false},get innerText(){return this.innerHTML}}),
 createElement:()=>({style:{},remove(){}}),querySelector:()=>({append(){}})
}
const src=require('fs').readFileSync(__dirname+'/battle.js','utf8')
const setTimeout=()=>{}
// 實際走地圖與出牌，禁用跳過戰鬥。每個構築第 i 局重新播種。
function run(){
 render=mapView=()=>{}
 modal=(title)=>{dialog=title}
 let proactive=false
 let dialog,seed,style,build,order,got,seen,used,turns
 const N=Number(process.argv[2]||300),hard=process.argv.includes('--original')
 if(!Number.isInteger(N)||N<1)throw Error('node journey.cjs 300 [--original]')
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const best=(xs,fn)=>xs.slice().sort((a,b)=>fn(b)-fn(a))[0]
 const priority=k=>order.includes(k)?order.length-order.indexOf(k):0
 function claim(){
  let k=best(options,priority)
  if(priority(k)){got.add(k);take(k)}else take()
 }
 function visit(){
  if(hp<maxHP()*.8&&funds>=35)healShop()
  let remove=deck.includes(12)?12:deck.includes(7)&&build!=='原組近戰'?7:null
  if(remove!==null&&fee()<=funds)purge(remove)
  for(let j=0;j<6;j++){
   let k=best(stock.filter(x=>x!==null&&prices[tier[x]]<=funds),priority)
   if(priority(k)){got.add(k);buy(stock.indexOf(k))}
   else if(funds>=85&&refreshes<2)refreshShop()
   else break
  }
  completeRoom()
 }
 function fight(){
  if(room===5)beginLord(hard)
  for(let i=0;i<10000&&inFight;i++){
   if(waiting){resumeStory();continue}
   for(const c of hand)seen.add(c.k)
   if(hand.length>slots())throw Error('overflow')
   const live=enemies.filter(e=>e.hp),e=best(live,x=>-x.hp-x.armor)
   const find=(...ks)=>hand.findIndex(c=>ks.includes(c.k)&&available(c.k)&&pay(c)<=ap)
   const danger=live.reduce((s,x)=>s+intent(x).d*intent(x).n,0)
   const valid=hand.map((c,j)=>j).filter(j=>magic(hand[j].k))
   if(mode==='boost'||mode==='repeat'){
    const targets=valid.filter(j=>mode==='boost'||repeatable(hand[j]))
    choose(best(targets,j=>damage(hand[j],e,0)-(hand[j].temp?20:0)));continue
   }
   if(mode==='drop'){
    hand.forEach((c,j)=>{if(!c.repeat&&!cone(c.k)&&![2,6,23].includes(c.k))choose(j)})
    finish();continue
   }
   if(mode==='aim'){attack(enemies.indexOf(e));continue}
   if(mode==='forge'){
    hand.forEach((c,j)=>{if(c.k===hand[chosen].k-16)choose(j)})
    reinforce();continue
   }
   let index=-1
   const tryCard=(...ks)=>{if(index<0)index=find(...ks)}
   const hit=best(hand.map((c,j)=>j).filter(j=>pay(hand[j])<=ap&&(magic(hand[j].k)||physical(hand[j].k))),j=>damage(hand[j],e,0))
   if(hit!=null&&reduced(e,damage(hand[hit],e,-1))>=e.hp+e.armor)index=hit
   if(index<0)index=hand.findIndex(c=>magic(c.k)&&pay(c)===0)
   if(build==='魔杖'||build==='原組近戰'){
    tryCard(27,20)
    if(find(24,22,21,7)>=0&&ap>=2){
     tryCard(25)
     if(shield>=danger+6)tryCard(26)
    }
    if(!buffs.cast&&ap>=2&&find(23,24,22)>=0)tryCard(0,1,18,19)
    if(find(22)>=0&&ap>=3&&!e.exposed)tryCard(21)
    if(attackStrength()>=5||e.hp+e.armor<=attackStrength()*3)tryCard(22)
    if(buffs.cast&&danger>block+shield)tryCard(23)
    if(buffs.riposte||buffs.cast)tryCard(24)
   }
   tryCard(8,13)
   if(build==='連擊'&&hand.some(c=>repeatable(c)&&!c.temp&&!c.repeat)&&hand.length>=4)tryCard(3)
   if(block+shield<danger){
    tryCard(6);tryCard(2,23)
   }
   if(build.endsWith('強化')){
    if(buffs.ritual&&e.el==='光')tryCard(1,19)
    if(buffs.ritual&&e.el==='暗')tryCard(0,18)
    tryCard(18,19)
    for(let j=0;j<2;j++)if(hand.filter(c=>c.k===j).length>=2)tryCard(j+16)
    if(hand.length<=2||proactive&&hand.length<=4)tryCard(15)
   }
   if(build==='連擊'&&(hand.length<=2||proactive&&hand.length<=4))tryCard(15)
   if(!(fullFocus&&buffs.focus)&&valid.some(j=>!hand[j].boost)&&ap>=2)tryCard(5)
   if(index<0&&hit!=null&&(hand[hit].k!==22||attackStrength()>=5))index=hit
   tryCard(0,1,7,24,21)
   tryCard(12,10,4,6,5,14)
   if(index<0){
    const j=hand.findIndex(c=>searchSpell(c.k)&&pay(c)<=ap&&targetsFor(c.k).length)
    if(j>=0){
     const k=hand[j].k
     used.add(k)
     pickSearch(j,best(targetsFor(k),z=>priority(cardID(drawPile[z]))))
     continue
    }
   }
   if(index>=0){
    const c=hand[index]
    used.add(c.k);choose(index,undefined,true);continue
   }
   mode='end'
   hand.forEach((c,j)=>{if(marked.size<2&&!c.temp&&[2,5,14,16,17,21,22,23].includes(c.k))choose(j)})
   finish()
  }
  if(inFight)console.error(turn,ap,mode,hand,enemies,shield)
  if(inFight)throw Error('unfinished '+build+' '+seed)
  turns+=turn
 }
 if(process.argv.includes('--study')||process.argv.includes('--combo')){
  build='強化';style=1
  console.log('套牌,策略,範圍,費用,場次,勝場,使用冥想局數,平均回合')
  for(const [name,add] of process.argv.includes('--combo')?[['連擊',[3,3,9,8]]]:[['基礎',[]],['虛界疾錐',[13,16,17]],['球陣疾錐',[8,16,17]]]){
   if(name==='連擊')build='連擊'
   for(const policy of ['殘手','主動']){
    proactive=policy==='主動'
    for(const [scope,fee] of [['無',0],['抽牌',3],['抽牌',2],['全部',3],['全部',2]]){
     fullFocus=scope==='全部';defs[15][1]=fee
     let wins=0,casts=0;turns=0
     for(let a=0;a<N;a++){
      seed=684+a*7919;start(1);stats=[1,16,4,9];hp=maxHP()
      got=new Set();seen=new Set();used=new Set()
      deck.push(...add);if(fee)deck.push(15)
      room=5;progress=12;battle();fight()
      wins+=Number(hp>0);casts+=Number(used.has(15))
     }
     console.log([name,policy,scope,fee,N,wins,casts,(turns/N).toFixed(2)].join(','))
    }
   }
  }
  return
 }
 let report=[]
 for(let config of [
  ['原組強化',0,[13,8,9,6,14,5,16,17,15]],
  ['強化',1,[13,8,9,6,14,5,16,17,15]],
  ['連擊',1,[8,3,9,6,13,14,4]],
  ['原組近戰',0,[20,22,21,8,6,9,13]],
  ['魔杖',2,[27,20,22,25,24,26,21,8,6,9,13]]
 ]){
  ;[build,style,order]=config
  if(build.endsWith("強化"))order.push(30,31,32,28,29)
  let wins=0,health=0,total=0,wonTurns=0
  let rooms=Array.from({length:12},(_,j)=>({room:j+1,entered:0,deaths:0}))
  let cards=defs.map((d,k)=>({id:k,name:d[0],obtained:0,seen:0,used:0,wins:0}))
  for(let a=0;a<N;a++){
   seed=684+a*7919;start(style);turns=0
   got=new Set(deck);seen=new Set();used=new Set()
   claim();birthRemoveCard(deck.includes(7)&&build!=='原組近戰'?7:5)
   for(let r=1;r<=12;r++){
    let lane=r===finalRoom()?0:path.length?(path.length===1?0:lanes[Math.floor((r-1)/4)]):best([0,1,2],j=>route[Math.floor((r-1)/4)][j].reduce((n,k)=>n+[3,2,0,1,0][k],0))
    rooms[r-1].entered++
    awaitingStep=true;stepTo(r,lane)
    if(room===7)leaveRest(true)
    else if(room===1)visit()
    else if(room===3){
     if(dialog.includes('選一張卡'))claim()
     else if(dialog==='無人的賽錢箱'&&funds>=30){pray();completeRoom()}
     else if(hp)completeRoom()
    }else{
     fight()
     if(hp&&room!==5)claim()
    }
    if(r<finalRoom())for(const k of deck)got.add(k)
    if(!hp){rooms[r-1].deaths++;break}
    if(done!==r||skips)throw Error('route '+r+' '+done)
    while(points){
     const melee=build==='魔杖'||build==='原組近戰'
     upgrade(stats[3]<(melee?6:9)?3:melee&&stats[0]<8?0:1)
    }
   }
   total+=turns
   if(hp){wins++;health+=hp;wonTurns+=turns}
   for(let k of got){cards[k].obtained++;if(hp)cards[k].wins++}
   for(let k of seen)cards[k].seen++
   for(let k of used)cards[k].used++
  }
  const pct=(x,y)=>y?+(100*x/y).toFixed(2):null
  for(let c of cards)Object.assign(c,{acquirePct:pct(c.obtained,N),usePct:pct(c.used,c.seen),winPct:pct(c.wins,c.obtained)})
  for(let r of rooms)r.deathPct=pct(r.deaths,r.entered)
  report.push({build,N,hard,wins,winPct:pct(wins,N),winHP:wins?health/wins:null,meanTurns:total/N,winTurns:wins?wonTurns/wins:null,rooms,cards})
 }
 console.log(JSON.stringify(report,null,2))
}
eval(src+'\n;('+run.toString()+')()')
