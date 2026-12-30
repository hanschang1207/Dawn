// 牌名、消耗、圖示、色彩、張數
const defs=[
 ['光子球',1,'☀','#ffe499',3],['暗影球',1,'☾','#daa8ff',3],
 ['法術格擋',1,'⚔','#c1d6e9',2],['形塑光陰',2,'⌛︎','#ffb795',0],
 ['術法展開',1,'✧','#a4f2cd',3],['實體化・粒子球',1,'✺','#ffaede',3],
 ['實體化・元素盾',1,'⬡','#83e9ff',3],
 ['法杖敲擊',1,'⚒','#f5c893',3],['生成・粒子球陣',4,'☯','#ffda72',0],
 ['混沌球',0,'◑','#ccafff',0],['緊急生成',1,'✥','#9fe9d2',0],['超限生成',1,'✵','#ff958e',0],['厄運',1,'☠','#e9a7d4',0]]
defs.push(
 ['秘儀・晝夜虛界',3,'☯','#ffe4a3',0],['快速詠唱',2,'↯','#8ce9fe',0],
 ['冥想',2,'❈','#efb6ff',0],['形塑加固・光',1,'✴','#ffda86',0],
 ['形塑加固・暗',1,'✶','#c197fc',0],['疾光錐',1,'◭','#ffda86',0],
 ['疾影錐',1,'◮','#d3b3ff',0],['智力抵押手環',2,'◎','#ffa37e',0],
 ['狐狸拳！',1,'✊︎','#ffcb91',0],['物理超度！',2,'⚒','#ff9274',0])
defs.push(['法杖格擋',1,'⛨','#b7eeef',0],['引魔敲擊',1,'✧','#ffcd97',0])
defs.push(['魔力纏繞',1,'∞','#8cddff',0],['術式逆轉',1,'⟲','#c9a4ff',0],['秘術・魔引擊',3,'✦','#ffd574',0])
defs.push(['術式重構',2,'⟐','#d3b2ff',0],['術式準備',1,'✧','#91d9ff',0],['秘術・星空推演',2,'✵','#ffdf92',0],['光瀑',2,'☀','#fff3ad',0],['夜雨',2,'☂','#c29cfb',0])
let allocated,respec,actionTurn=1
const chapterTitle=()=>'被遺忘的神社'
const finalRoom=()=>12
const areaSpell=k=>k===31||k===32
const searchSpell=k=>k>=28&&k<=30
const cardID=v=>typeof v==='number'?v:v.k
const kindOf=k=>k===12?'厄運':magic(k)||physical(k)?'攻擊':power(k)?'強化':'變化'
const areaN=k=>areaSpell(k)?0:cone(k)?2:1
let fullFocus=true
const reverseValue=()=>Math.min(25,Math.ceil(shield/2))
const imbueBonus=()=>buffs.riposte+buffs.reversal+attackWisdom()*((buffs.weave ? .8 : 0)+(buffs.trigger ? .5 : 0))
let school=0,refreshes=0,healed=false
const schools=['原始牌組','魔法流','魔杖流']
const formatVal=x=>Number(x.toFixed(1))
const slots=()=>10-buffs.cones.length
const staffGuard=()=>Math.round(.6*stats[0]+.4*stats[1])
const cone=k=>k===18||k===19
const magic=k=>k===0||k===1||k===9||cone(k)||areaSpell(k)
const physical=k=>[7,21,22,24].includes(k)
const power=k=>[8,13,20,27].includes(k)
const forge=k=>k===16||k===17
const paths=['魔杖','強化','連擊']
const gifts=[[20,21,22,25,26],[13,14,15,16,17,28,29,30],[3,8,9,31,32]]
function opening(){
 return gifts.map(pool=>{
  const eligible=pool.filter(k=>[1,2].includes(tier[k]))
  return eligible[rnd(eligible.length)]
 })
}
let buffs
function clearBuffs(){
 buffs={ritual:false,converted:false,loan:0,broken:0,cast:false,
  armed:false,trigger:false,weave:false,reversal:0,riposte:0,parry:false,meditate:false,focus:false,cones:[],spent:[]}
}
const attackStrength=()=>stats[0]+buffs.loan
const attackWisdom=()=>stats[1]-buffs.loan
function expireTurn(){
 buffs.focus=false;buffs.trigger=false
 buffs.parry=false;buffs.converted=false;buffs.cast=false
 }
function startEffects(){
 expireTurn()
 buffs.focus=buffs.meditate;buffs.meditate=false
}
function carryCard({k,due}){
 return due===actionTurn?{k,quick:true}:due>actionTurn?{k,due}:{k}
}
function receive(v){
 const c=carryCard(typeof v==='number'?{k:v}:v)
 c.boost=buffs.focus&&magic(c.k)
 hand.push(c)
}
function targetsFor(k){
 const ids=drawPile.map((_,j)=>j).reverse()
 if(k===30)return ids.slice(0,5)
 return ids.filter(j=>kindOf(cardID(drawPile[j]))==='變化').sort((a,b)=>cardID(drawPile[a])-cardID(drawPile[b]))
}
function searchMenu(i,revealed=false){
 const k=hand[i].k
 const ids=targetsFor(k)
 if(!ids.length)return
 const reveal=k===30
 if(reveal&&!revealed)return modal(defs[k][0],'<p>消耗 '+pay(hand[i])+' AP，翻開頂端 '+ids.length+' 張牌。翻開後必須選一張置頂。</p>'+btn('取消','box.close()')+btn('確認翻牌','searchMenu('+i+',true)','gold'),true)
 // 一般檢索僅提供卡種與數量，不將抽牌堆位置帶進按鈕。
 const rows=reveal?ids.map((j,n)=>{
  const id=cardID(drawPile[j])
  return btn(label(id,(n+1)+' · '+kindOf(id)),'pickSearch('+i+','+j+')','line')
 }):defs.map((_,id)=>{
  const count=ids.filter(j=>cardID(drawPile[j])===id).length
  return count?btn(label(id,'變化 ×'+count),'chooseKind('+i+','+id+')','line'):''
 })
 modal(defs[k][0],'<p>'+desc(k)+'</p>'+(reveal?'由頂向下 · 其他牌保持原順序':'依圖鑑順序排列 · 同名合併，選取一張')+
 rows.join('')+(reveal?'':btn('取消','box.close()')),true)
}
function chooseKind(i,id){
 const k=hand[i]?.k
 if(k!==28&&k!==29)return
 const j=targetsFor(k).find(pos=>cardID(drawPile[pos])===id)
 if(j!==undefined)pickSearch(i,j)
}
function pickSearch(i,j){
 if(!activePlayer()||mode!=='play'||!hand[i])return
 const c=hand[i],k=c.k
 if(!searchSpell(k)||pay(c)>ap||!targetsFor(k).includes(j))return
 box.close();ap-=pay(c);remove(i)
 let v=drawPile.splice(j,1)[0]
 const id=cardID(v),kind=kindOf(id)
 if(k===30){
  if(kind==='變化')shield+=Math.round(stats[1]/3)
  if(kind==='強化')block+=Math.round(stats[1]/2.5)
  if(kind==='攻擊')v={k:id,due:actionTurn+1}
 }
 if(k===28)receive(v);else drawPile.push(v)
 log(defs[k][0]+(k===28?' · 加入手牌 ':' · 置頂 ')+defs[id][0]+(k===30&&kind==='攻擊'?' · 下回急速':''))
 reset();render()
}
function refill(){
 hand=hand.map(c=>carryCard(c))
 // 先預留形塑加固已承諾的手牌空間，再補牌，最後生成球陣。
 draw(Math.min(5-hand.length,10-hand.length-buffs.cones.length))
 for(let k of buffs.cones)if(hand.length<10)hand.push({k,temp:true})
 buffs.cones=[];generate(arrays,false)
}
function reinforce(){
 if(mode!=='forge'||!marked.size)return
 const c=hand[chosen],ball=c.k-16
 const ids=[...marked].filter(i=>hand[i].k===ball)
 if(!ids.length)return
 ap-=pay(c)
 for(let i of [...ids,chosen].sort((a,b)=>b-a)){
  if(i===chosen){hand.splice(i,1);grave.push(c.k)}
  else {remove(i,true);buffs.cones.push(ball+18)}
 }
 log('下回合取得 '+defs[ball+18][0]+' ×'+ids.length)
 reset();render()
}
function extraSkill(k){
 if(power(k))buffs.spent.push(k)
 if(k===13)buffs.ritual=true
 if(k===14){
  let targets=shuffle(hand.filter(c=>c.k!==12)).slice(0,2)
  targets.forEach(c=>grant(c,'quick'))
  log('急速 · '+(targets.map(c=>defs[c.k][0]).join('、')||'沒有其他行動牌'))
 }
 if(k===15)buffs.meditate=true
 if(k===25)buffs.weave=true
 if(k===26){buffs.reversal=reverseValue();shield-=buffs.reversal}
 if(k===27)buffs.armed=true
 if(k===20)buffs.loan+=attackWisdom()/2
}
function attackBase(k){
 if(k===24)return attackStrength()+(buffs.cast?attackWisdom()*.6:0)
 if(k===7)return attackStrength()
 if(k===21)return attackStrength()/1.5
 if(k===22)return attackStrength()*(buffs.cast?4:3)
 return attackWisdom()/(cone(k)?1.2:k===9?3:2)
}
const element=(k,e)=>k===9||physical(k)&&buffs.weave?(e.el==='暗'?'光':'暗'):areaSpell(k)?(k===31?'光':'暗'):magic(k)?'光暗'[k%2]:'無'
function damage(c,e,offset){
 const k=c.k,el=element(k,e)
 let multiplier=factor(el,e.el)
 if(buffs.ritual&&(magic(k)||physical(k)&&buffs.weave)&&multiplier>1)multiplier=1.8
 const bonus=physical(k)?(e.exposed?1.5:1):(c.boost||fullFocus&&buffs.focus?1.5:1)*Math.pow(.5,buffs.broken)
 return Math.max(0,Math.round((attackBase(k)+offset+(physical(k)?imbueBonus():0))*bonus*multiplier))
}
function strike(c,e){
 const n=areaN(c.k)
 const el=element(c.k,e)
 const dealt=hurtEnemy(e,damage(c,e,rnd(n*2+1)-n))
 if(magic(c.k)){
  if(!buffs.cast&&buffs.armed)buffs.trigger=true
  buffs.cast=true
  if(buffs.ritual&&!buffs.converted){e.el=el;buffs.converted=true}
 }else{
  buffs.weave=false;buffs.trigger=false;buffs.reversal=0;buffs.riposte=0; e.exposed=c.k===21&&dealt>0
  if(c.k===22)buffs.broken++
 }
 return dealt
}
function activeEffects(){
 let a=[]
 if(buffs.parry)a.push('格擋反擊準備')
 if(buffs.riposte)a.push('下次物攻 +'+buffs.riposte)
 if(buffs.ritual)a.push('虛界 ×1.8 · '+(buffs.converted?'已轉屬':'下擊轉屬'))
 if(buffs.meditate)a.push('下次行動冥想')
 if(buffs.focus)a.push(fullFocus?'冥想 · 全魔攻 ×1.5':'冥想 · 抽入魔攻 ×1.5')
 if(buffs.cones.length)a.push('下次行動疾錐 ×'+buffs.cones.length)
 if(buffs.loan)a.push('手環 · 攻擊時 力 '+formatVal(attackStrength())+'／智 '+formatVal(attackWisdom()))
 if(buffs.cast)a.push('本回已魔攻'+(deck.includes(24)?' · 引魔就緒':'')+(deck.includes(23)?' · 可反擊':'')+(deck.includes(22)?' · 超度 4 倍力量':''))
 if(buffs.armed)a.push('魔引擊 · '+(buffs.trigger?'下次物攻 −1 AP、附加 50% 攻擊智慧':buffs.cast?'下回合重置':'等待首次魔攻'))
 if(buffs.weave)a.push('纏繞 · 下次物攻附魔')
 if(buffs.reversal)a.push('逆轉 · 下次物攻 +'+buffs.reversal)
 if(buffs.broken)a.push('杖損 ×'+buffs.broken+' · 魔傷 ÷'+2**buffs.broken)
 if(buffs.spent.length)a.push('已移除強化牌 '+buffs.spent.length)
 return a.join('　')
}

let funds,removed,route,path,room,stock,progress,arrays,debt,trail
const names=['一般戰鬥','商店','寶箱','事件','精英','Boss','起點','休息間']
const tier=[0,0,0,2,1,1,1,0,3,2,0,1,-1,3,1,2,1,1,-1,-1,2,1,2,-1,0,1,2,3,2,1,3,1,1],prices=[40,65,105,160]
const fee=()=>removed?45+25*(removed-1):0
const colors=['#ecf2ff','#80c6ff','#d5a1ff','#ffda72']
function generate(count,instant=true){
 for(let i=0;i<count&&hand.length<slots();i++){
  for(let k of instant?[0,1]:[rnd(2)])if(hand.length<slots())hand.push({k,temp:true,quick:instant})
 }
}
const branded=c=>c.k===9
const repeatable=c=>magic(c.k)&&!branded(c)
function grant(c,status){
 if(status==='repeat'&&branded(c))return c
 c.quick=status==='quick'
 c.repeat=status==='repeat'
 return c
}
const canForge=k=>hand.some(c=>c.k===k-16)
const emptyDraw=k=>[4,5,10,11].includes(k)&&!drawPile.length&&!grave.length
const available=k=>!(forge(k)&&!canForge(k)||k===11&&emptyDraw(k))&&!(k===25&&buffs.weave||k===26&&(!shield||buffs.reversal)||k===27&&buffs.armed||k===15&&buffs.meditate)
const pay=c=>c.quick?0:Math.max(0,cost(c.k)-(physical(c.k)&&buffs.trigger?1:0))
let testMode=false
let lanes,done,awaitingStep,skips,inFight
function overdraw(i){
 const count=Math.min(3,slots()+1-hand.length,drawPile.length+grave.length)
 const choices=Array.from({length:count},(_,j)=>btn('抽 '+(j+1)+' 張　反噬 '+(j+1)*10,'choose('+i+','+(j+1)+')','line')).join('')
 modal('超限生成', '<p>消耗 '+pay(hand[i])+' AP，反噬於回合末結算。'+(count<3?'已依手牌空位與剩餘牌數限制選項。':'')+'</p>'+choices+btn('取消','box.close()'),true)
}

const types=[
 ['狐靈・白','光',25,'它們曾存在於此……意志早已消散，唯有守護神社的意志不變。','……安息吧，沒有人會再破壞這裡了'],
 ['狐靈・黑','暗',22,'它們曾存在於此……意志早已消散，唯有對入侵者的怨恨不變。','……安息吧，沒有人會再傷害我們了'],
 ['迷途的提燈','火',18,'破損的提燈內燃著青色火焰。添油後必定燃燒殆盡，自損 6 HP。'],
 ['作祟的掃帚','風',24,'在角落裡被遺忘數十年。牠將所有闖入者都視為垃圾，包含黎可。揚塵會隨機棄一張牌。'],
 ['無首的狛犬','水',65,'頸部不斷流出清澈的泉水，並在水中形成原先頭部的輪廓。石像之軀使每回合前三次受擊各減傷 2。','……安息吧，已經不用為任何人流淚了'],
 ['失控的紙人偶','暗',52,'曾替人承受災厄。開場洗入三張厄運，戰後移除。災厄降臨依手中的厄運追加傷害。','那些年來辛苦你了，消散吧，往日的哀魂們'],
 ['怨魂之主','無',200,'失控的守護者減傷 20%。HP ≤ 90 時強制結束你的回合，獲得 30 護盾與 2 怨。無盡的怨念使每回合開始與首次受擊各增加 1 怨。每層每段 +2，最多 4 層。低於 30 HP 首次插隊準備終局，暈眩會跳過你下一回合。','……安息吧，我們的守護神……在最後遏止了終局……']
]
types.push(['練習木人','無',Infinity,'不攻擊，生命無限。可回到練習場設定初始屬性。'])
const cycle=['怨靈猛擊','哀靈符札','怒靈絕唱','未迎奇蹟的終局']
const moves={
 靈火:[5],守護:[0,1,'全體盾 +4'],祈福:[0,1,'治療 6'],撕咬:[7],黑炎:[4,2],狩獵本能:[0,1,'下次攻擊翻倍'],
 火星:[4],添油:[0,1,'蓄力'],燃燒殆盡:[16,1,'自損 6'],清掃:[2,3],大掃除:[3,3],揚塵:[3,1,'棄 1'],
 鎮座:[0,1,'盾 +12'],水牙:[12],威壓:[8,1,'盾 +6'],神社守護者:[20],紙刃:[4,2],詛咒:[0,1,'洗入厄運'],災厄降臨:[6],
 殘叫:[10],驅逐符擊:[6,2,'破格擋'],怨靈狂潮:[20,1,'下回哀哭'],哀哭:[0,1,'回復缺血 30% · 怨 +1'],怨守:[0,1,'盾 +15 · 怨 +1'],
 怨靈猛擊:[10,2],哀靈符札:[8,3,'破格擋'],怒靈絕唱:[0,1,'回復 20 · 下回 AP −1'],未迎奇蹟的終局:[8,4,'暈眩一回合']
}
let stunned,penalty,waiting,original=false
const rage=e=>{e.rage=original?e.rage+1:Math.min(4,e.rage+1)}
function spawn(id){
 const [name,el,h]=types[id],max=Math.round(h*(id>=6?1:progress>=9?1.6:progress>=5?1.3:1))
 return {id,name,el,max,hp:max,armor:id===4?10:0,rage:0,phase:1,seq:0,hits:0}
}
function story(title,text,after){
 waiting=after;log(text.replace(/<[^>]+>/g,' '))
 modal(title,'<div class="speech">'+text+'</div>'+btn('繼續','resumeStory()','gold'),true)
}
function resumeStory(){let f=waiting;waiting=null;box.close();if(f)f()}
function prepareFoes(){
 original=false;stunned=false;penalty=0;waiting=null
 let ids=practice?[lab.enemy,...(lab.enemy<6&&lab.partner>=0?[lab.partner]:[])]:room===5?[6]:room===4?[4+rnd(2),rnd(4)]:shuffle([0,1,2,3]).slice(0,2)
 $('foes').innerHTML=''
 enemies=ids.map(spawn)
 if(practice&&lab.enemy===7)enemies[0].el=lab.el
 if(ids.includes(5)){
  const curses=Array(practice?3*ids.filter(x=>x===5).length:3).fill(12)
  drawPile=practice&&lab.ordered?[...curses,...drawPile]:shuffle([...drawPile,...curses])
 }
 reset();draw(5);forecast();log(practice?'練習開始 · 點敵人查看詳情':'第 '+progress+' 房開始 · 點敵人查看詳情');render()
 if(enemies[0].id===6)modal('怨魂之主','「啊！為什麼？」<br>「……⟟⋔⧖⸸◌̷ 快躲起來！」<br>「我……⟁҉⧗……呃……啊啊啊啊！」<br>「入侵者……去死吧！別想 ⸸⟁̷✶……再往前一步！」<p>標準 · 怨上限 4，轉階段盾 15。二階攻擊 8×2、6×3、5×4。<br>原案 · 怨無上限，轉階段盾 30。二階攻擊 10×2、8×3、8×4。</p><small>兩種難度的低血量插隊均只觸發一次。</small><p>'+btn('標準','beginLord(false)','gold')+btn('原案挑戰','beginLord(true)')+'</p>',true)
}
function beginLord(hard){
 original=hard;box.close();render()
}
function forecast(){
 for(const e of enemies.filter(x=>x.hp)){
  e.hits=0
  let r=rnd(10)
  switch(e.id){
   case 0:e.move=r<5?'靈火':r<8||!enemies.some(x=>x.hp&&x.hp<x.max)?'守護':'祈福';break
   case 1:e.move=r<5?'撕咬':r<8||e.hunt?'黑炎':'狩獵本能';break
   case 2:e.move=['火星','添油','燃燒殆盡'][(turn-1)%3];break
   case 3:e.move=['清掃','清掃','大掃除','揚塵'][rnd(4)];break
   case 4:e.move=['鎮座','水牙','威壓','神社守護者'][(turn-1)%4];break
   case 5:e.move=r<4?'紙刃':r<7?'詛咒':'災厄降臨';break
   case 6:
    if(e.phase===1)e.move=e.cry?'哀哭':['殘叫','驅逐符擊','怨靈狂潮','哀哭','怨守'][rnd(5)]
    else{
     rage(e)
     if(e.hp<30&&!e.forced){e.seq=3;e.forced=true}
     e.move=cycle[e.seq]
    }
  }
 }
}
function intent(e){
 if(e.id===7)return {d:0,n:1,note:'',text:'靜止 · 不攻擊'}
 let [base,n=1,note='']=moves[e.move]
 if(!original&&e.id===6&&e.phase===2)base=[8,6,0,5][cycle.indexOf(e.move)]
 if(e.move==='災厄降臨'){
  base+=4*hand.filter(c=>c.k===12).length
  note='依結算時厄運數量變動'
 }
 if(e.move==='怒靈絕唱')note='回復 '+Math.max(0,Math.min(20,90-e.hp))+' · 下回 AP −1'
 let d=base?Math.round(base*(e.id>=6?1:progress>=9?1.3:progress>=5?1.15:1))*(e.hunt?2:1)+2*e.rage:0
 return {d,n,note,text:e.move+' '+(d?d+(n>1?'×'+n:''):'')+' '+note}
}
function inspectFoe(i){
 const e=enemies[i]
 modal(e.name+' · '+e.el,'<p>'+types[e.id][3].replace('30 護盾',(original?30:15)+' 護盾').replace('最多 4 層',original?'無上限':'最多 4 層')+'</p><b>'+intent(e).text+'</b><p>破格擋會以 2 點格擋抵銷 1 點傷害，對護盾及生命無額外倍率。</p>'+(e.id===6?'第二階段順序<br>'+cycle.join(' → '):''))
}
function foeHTML(e,i){
 if(!e.hp)return ''
 const id=e.id, wide=id===6||enemies.length===1
 let art=id===7?woodenTarget:id<2?'<img class="fox'+id+'" src="fox.png">':id===6?'<img src="lord.png">':'<span class="sprite"><img src="spirits.png" style="left:'+(-100*(id%2))+'%;top:'+(id>=4?-100:0)+'%"></span>'
 return '<button class="foe '+(wide?'lord ':'')+(mode==='aim'?'target':'')+'" style="left:'+(wide?52:46+i*27)+'%;--h:0deg" onclick="attack('+i+')"><span class="intent">'+intent(e).text+'</span>'+art+'<span class="hp">'+foeStatus(e,id===6)+'</span></button>'
}
function foeStatus(e,boss){
 if(e.id===7)return '練習木人 · '+e.el+'　∞ HP'+(e.exposed?' · 物傷×1.5':'')
 return e.name+'・'+e.el+(e.exposed?' 物傷×1.5 ':' ')+e.hp+'/'+e.max+bar(e.hp,e.max)+(e.armor?'盾 '+e.armor+' ':'')+(boss?'階段 '+e.phase+' · 怨 '+e.rage+(original?' · 原案':'/4'):e.id===4?'石軀 '+Math.max(0,3-e.hits):'')}
function drawFoes(){
 const area=$('foes')
 if(!area.children?.length){area.innerHTML=enemies.map(foeHTML).join('');return}
 enemies.forEach((e,i)=>{
  const node=area.children[i]
  if(!node)return
  node.hidden=!e.hp
  node.classList.toggle('target',mode==='aim')
  node.querySelector('.intent').textContent=intent(e).text+(mode==='aim'?' ｜ '+preview(hand[chosen],e):'')
  node.querySelector('.hp').innerHTML=foeStatus(e,e.id===6)
 })
}
function reduced(e,d){
 if(e.id===4&&e.hits<3)d=Math.max(0,d-2)
 if(e.id===6){
  if(e.phase===1)d=Math.round(d*.8)
  }
 return d
}
function preview(c,e){
 const n=areaN(c.k)
 const net=x=>Math.min(e.hp,Math.max(0,reduced(e,damage(c,e,x))-e.armor))
 let note=''
 if(e.id===6&&e.phase===2&&!e.hits&&(original||e.rage<4))note=' · 怨 +1'
 return (e.id===7?'傷害 ':'扣血 ')+net(-n)+'～'+net(n)+note
}
function hurtEnemy(e,d){
 d=reduced(e,d)
 if(e.id===6&&e.phase===2&&!e.hits)rage(e)
 e.hits++
 const absorbed=Math.min(e.armor,d);e.armor-=absorbed
 e.hp=Math.max(0,e.hp-d+absorbed)
 return d-absorbed
}
function afterHit(e){
 if(e.id===6&&e.phase===1&&e.hp>0&&e.hp<=90){
  e.phase=2;e.armor+=original?30:15;rage(e);rage(e);e.cry=false
  return story('無盡的怨念','「守護神……⟡⸸̴……你在 ⟁҉？不 ⧖̸……你們……全都給我去死吧！」<p>黎可「……已經……失去理智了吧……」</p><small>本回合立即結束，原預告取消。護盾 +'+(original?30:15)+'，怨 +2。</small>',()=>finish(true))
 }
 if(e.hp)return
 const next=()=>{if(enemies.every(x=>!x.hp))reward()}
 if(types[e.id][4]&&(e.id===6||rnd(100)<(e.id<2?15:45)))story('黎可','「'+types[e.id][4]+'」',next)
 else next()
}
function incoming(d,pierce=false){
 let g=Math.min(block,d*(pierce?2:1));block-=g
 if(buffs.parry&&g)buffs.riposte=Math.min(8,buffs.riposte+(pierce?Math.floor(g/2):g))
 d-=pierce?Math.floor(g/2):g
 let s=Math.min(shield,d);shield-=s;hp=Math.max(0,hp-d+s)
}
function act(e){
 const {d,n,note}=intent(e),m=e.move,old=hp
 for(let j=0;j<n&&hp>0;j++){
  const h=hp,b=block,s=shield
  incoming(d,note==='破格擋')
  if(practice&&d)log(m+' '+(j+1)+'/'+n+' · 傷害 '+d+'，格擋消耗 '+(b-block)+'，盾 −'+(s-shield)+'，HP '+h+' → '+hp)
 }
 log(e.name+' · '+m+'，黎可失去 '+(old-hp)+' HP')
 if(!hp)return
 if(d){e.hunt=false}
 const heal=(x,a,limit=x.max)=>x.hp=Math.min(limit,x.hp+a)
 if(e.id===6){
  e.cry=m==='怨靈狂潮'
  if(e.phase===2)e.seq=(e.seq+1)%4
 }
 switch(m){
 case '守護':enemies.filter(x=>x.hp).forEach(x=>x.armor+=4);break
 case '祈福':heal(enemies.filter(x=>x.hp).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0],6);break
 case '狩獵本能':e.hunt=true;break
 case '燃燒殆盡':e.hp=Math.max(0,e.hp-6);break
 case '揚塵':if(hand.length)remove(rnd(hand.length),'forced');break
 case '鎮座':e.armor+=12;break
 case '威壓':e.armor+=6;break
 case '詛咒':drawPile.push(12);shuffle(drawPile);break
 case '哀哭':heal(e,Math.round((200-e.hp)*.3));rage(e);break
 case '怨守':e.armor+=15;rage(e);break
 case '怒靈絕唱':heal(e,20,90);penalty=1;break
 case '未迎奇蹟的終局':stunned=true;e.forced=e.forced||e.hp<30;break
 }
}
function enemyTurn(transition){
 let loss=hand.filter(c=>c.k===12).length*3
 if(loss){hp=Math.max(0,hp-loss);log('厄運 −'+loss+' HP')}
 let queue=transition?[]:enemies.filter(e=>e.hp&&e.id!==7)
 while(queue.length&&hp>0)act(queue.shift())
 if(hp<=0)return defeat()
 if(!enemies.some(e=>e.hp)){reward();return}
 turn++;block=prep=0;if(practice)meter.round=0
 if(stunned){
  if(practice)log('暈眩 · 本回合不補牌，繼續後敵方再行動')
  expireTurn();ap=0
  hand=hand.map(c=>carryCard(c))
 }else{
  ap=cap()+(ap>=cap()?1:0)-penalty;penalty=0
  actionTurn++;startEffects()
  const held=hand.length
  refill()
  if(practice)log('開始行動 · 保留 '+held+' 張，補入 '+(hand.length-held)+' 張，HP '+hp+'，AP '+ap)
 }
 forecast();reset();render()
 if(stunned){
  stunned=false
  story('暈眩','黎可無法行動一回合。<p>接下來　'+intent(enemies[0]).text+'</p>',()=>finish())
 }
}
function outcome(title,desc){
 log(title+' · '+desc)
 modal(title,wallet()+'<p>'+desc+'</p>'+btn(hp?'繼續':'旅程結束',hp?'completeRoom()':'over(false)','gold'),true)
}
function encounter(kind=rnd(4)){
 switch(kind){
 case 0:
  if(rnd(2))gain(30+rnd(21),'神社的寶箱',false)
  else chooseReward('神社的寶箱 · 選一張卡')
  break
 case 1:hp=Math.max(0,hp-10);outcome('狡猾的狐狸','黎可不小心被自己的巫女服絆倒啦！ HP −10');break
 case 2:modal('可疑的供品',wallet()+'<p>黎可在神像前發現了一瓶被遺落的未知藥劑。要喝喝看嗎？</p>'+btn('喝喝看','drinkPotion()','gold')+btn('放回原處','completeRoom()'),true);break
 case 3:modal('無人的賽錢箱',wallet()+'<p>積滿灰塵的賽錢箱裡，似乎還有不少錢。四周無人，應該……不會被發現吧？</p>'+(funds>=30?btn('虔誠參拜 · 付 30，隨機能力 +1','pray()','line'):'<p>參拜需要 30 資金</p>')+btn('稍微借用一下 · 得 60，50% 加入永久厄運','borrowCoins()','line')+btn('我可是正經的巫女','completeRoom()'),true)
 }
}
function changeStat(delta){
 let choices=[0,1,2,3].filter(i=>delta>0||stats[i]>1)
 if(!choices.length)return '能力已達下限'
 let i=choices[rnd(choices.length)],old=stats[i]
 stats[i]=Math.max(1,old+delta)
 if(i===2)hp=Math.max(1,Math.min(maxHP(),hp+(stats[i]-old)*8))
 return ['力量','智慧','體質','敏捷'][i]+' '+old+' → '+stats[i]
}
function drinkPotion(k=rnd(5)){
 if(k===3)hp=Math.max(0,hp-20)
 if(k===4)hp=Math.min(maxHP(),hp+20)
 outcome('可疑的供品',k<2?changeStat(k?-(1+rnd(2)):2):['好難喝……什麼也沒發生。','夭壽，是毒藥！ HP −20','竟然是恢復藥劑！ HP +20'][k-2])
}
function pray(){if(funds<30)return;funds-=30;outcome('虔誠參拜',changeStat(1))}
function borrowCoins(){
 funds+=60;let cursed=rnd(2)
 if(cursed)deck.push(12)
 outcome('稍微借用一下',cursed?'身後傳來一聲嘆息。厄運加入牌組，可在商店移除。':'……下次回來一定還。')
}

const $=id=>document.getElementById(id),box=$('box'),rnd=n=>Math.floor((practice&&drillSeed!==null?((drillSeed=(Math.imul(1664525,drillSeed)+1013904223)>>>0)/4294967296):Math.random())*n)
let stats,deck,hp,level,turn,ap,block,shield,drawPile,grave,hand,enemies,prep,mode,chosen,marked,logs,points,options
const maxHP=()=>50+stats[2]*8,cap=()=>3+[4,6,9,12].filter(x=>stats[3]>=x).length
const cost=k=>k===4?1+prep:defs[k][1],log=t=>logs.unshift((practice&&inFight?'〔'+turn+'〕 ':'')+t)
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function draw(n){
 while(n-->0&&hand.length<slots()){
  if(!drawPile.length){drawPile=shuffle(grave);grave=[];log('墓地洗回牌庫')}
  if(!drawPile.length)break
  const v=drawPile.pop();if(practice)log('抽入 '+defs[cardID(v)][0]);receive(v)
 }
}
function reset(){mode='play';chosen=-1;marked=new Set()}
function start(style=0,kit=false,med=false,stars=false,testing=false){
 testMode=testing
 practice=false;setScene();allocated=[0,0,0,0];respec=null
 school=style;refreshes=0;healed=false
 clearBuffs()
 box.close();prep=0;stunned=false;waiting=null;stats=[1,10,4,5];deck=defs.flatMap((d,k)=>Array(d[4]).fill(k))
 hp=maxHP();level=0;logs=[];funds=50;removed=0;progress=0;trail=[]
 if(school===1)deck=deck.filter(k=>k!==7).concat(10,10,6)
 if(school===2)deck=deck.map(k=>k===7?24:k===2?23:k)
 if(med)deck.push(15)
 if(kit)deck.push(25,26,27)
 if(stars)deck.push(28,29,30,31,32)
 route=[3,3,2].map((n,p)=>Array.from({length:3},()=>Array.from({length:n},(_,i)=>randomRoom(!p&&i<2))))
 skips=0;inFight=false;path=[];lanes=[];done=0;points=0;room=-1;awaitingStep=false
 mapView(false);chooseReward('神社入口 · 藍紫贈禮')
}
function skipFight(){
 if(!testMode||!inFight||practice)return
 modal('跳過戰鬥？','<p>測試功能 · 直接領取'+names[room]+'勝利獎勵，保留已受傷害，略過尚未結算的攻擊與反噬。'+(room===5?'這會結束本局。':'')+'</p>'+btn('繼續戰鬥','box.close()')+btn('確認跳過','confirmSkip()','gold'),true)
}
function confirmSkip(){
 if(!testMode||!inFight||practice)return
 skips++;log('測試跳過第 '+progress+' 房');reward()
}
function battle(){
 if(practice)$('labTools').innerHTML=labButtons()
 clearBuffs()
 inFight=true
 if(typeof window!=='undefined')window.scrollTo(0,0)
 $('atlas').hidden=true;$('arena').hidden=false
 arrays=debt=0;level++;actionTurn=turn=1;ap=cap();block=shield=prep=0;grave=[];hand=[];drawPile=practice&&lab.ordered?deck.slice().reverse():shuffle([...deck])
 prepareFoes()
}
function remove(i,discard=false){
 let c=hand.splice(i,1)[0]
 if(!c.temp)grave.push(c.k)
 if(discard==='forced')log('揚塵強制棄掉 '+defs[c.k][0]);else if(practice&&discard)log('棄掉 '+defs[c.k][0])
 if(discard===true&&c.k===9){ap++;log('捨棄混沌球，AP +1')}
}
function choose(i,count,allowEmpty=false){
 if(!activePlayer()||!hand[i])return
 let c=hand[i],k=c.k
 if(mode==='forge'){
  if(k!==hand[chosen].k-16)return
  if(marked.has(i))marked.delete(i);else marked.add(i)
 }else if(mode==='drop'||mode==='end'){
  if(mode==='drop'&&cone(k))return
  if(marked.has(i))marked.delete(i)
  else if(mode==='drop'||marked.size<2)marked.add(i)
 }else if(mode==='boost'||mode==='repeat'){
  if(!magic(k)||mode==='repeat'&&branded(c))return
  if(mode==='boost'){c.boost=true;reset()}
  else{grant(c,'repeat');mode='drop'}
 }else if(mode==='aim'){reset()}
 else{
  if(ap<pay(c)||!available(k))return
  if(emptyDraw(k)&&!allowEmpty){
   const note=k===5&&hand.some(x=>magic(x.k))?'仍可強化手中的魔法攻擊牌。':''
   return modal('沒有牌可抽','<p>牌庫與墓地皆空。繼續將花費 '+pay(c)+' AP，抽取 0 張。'+note+'</p>'+btn('取消','box.close()')+btn('仍要使用','box.close();choose('+i+',undefined,true)'),true)
  }
  if(searchSpell(k))return searchMenu(i)
  if(forge(k)){mode='forge';chosen=i}
  else if(magic(k)||physical(k)){mode='aim';chosen=i}
  else{
   if(k===3&&!hand.some(repeatable))return
   if(k===11){
    if(count===undefined)return overdraw(i)
    if(!Number.isInteger(count)||count<1||count>Math.min(3,slots()+1-hand.length,drawPile.length+grave.length))return
    box.close()
   }
   ap-=pay(c);hand.splice(i,1)
   log('使用 '+defs[k][0])
   if(k===23){block+=staffGuard();if(buffs.cast)buffs.parry=true}
   if(k===2)block+=Math.round(stats[1]*.8)
   if(k===3)mode='repeat'
   if(k===4){draw(2);prep++}
   if(k===5){draw(1);if(hand.some(x=>magic(x.k)))mode='boost';else log('手中沒有可強化的攻擊牌')}
   if(k===6)shield+=Math.round(stats[1]/1.5)
   if(k===8){arrays++;generate(1)}
   if(k===10)draw(1)
   if(k===11){let before=hand.length;draw(count);debt+=10*(hand.length-before)}
   extraSkill(k)
   if(k!==12&&!power(k))grave.push(k)
  }
 }
 render()
}
function factor(a,b){
 if(a+b==='光暗'||a+b==='暗光')return 1.2
 let beats={火:'風',風:'水',水:'火'}
 return beats[a]===b?1.2:beats[b]===a?.8:1
}
function hitAll(c){
 const targets=enemies.filter(e=>e.hp)
 const convert=buffs.ritual&&!buffs.converted
 let total=0
 for(const e of targets){
  const before=e.hp
  const dealt=hurtEnemy(e,damage(c,e,0))
  const actual=Math.min(before,dealt)
  total+=actual
  if(convert)e.el=element(c.k,e)
  log(defs[c.k][0]+' → '+e.name+' −'+actual+(dealt>actual?' · 溢出 '+(dealt-actual):''))
  const fx=document.createElement('b');fx.className='burst';fx.textContent='−'+actual
  fx.style.left=(enemies.length===1?73:59+enemies.indexOf(e)*27)+'%';fx.style.color=defs[c.k][3]
  document.querySelector('section').append(fx);setTimeout(()=>fx.remove(),900)
 }
 if(convert)buffs.converted=true
 if(!buffs.cast&&buffs.armed)buffs.trigger=true
 buffs.cast=true
 if(practice){meter.total+=total;meter.round+=total;meter.last=total;meter.peak=Math.max(meter.peak,total);meter.hits++}
 if(c.temp||!c.repeat)remove(chosen)
 reset();render()
 const boss=targets.find(e=>e.id===6)
 if(boss)return afterHit(boss)
 if(enemies.every(e=>!e.hp))reward()
}
function attack(i){
 if(!activePlayer())return
 let e=enemies[i]
 if(!e.hp)return
 if(mode!=='aim')return inspectFoe(i)
 let c=hand[chosen]
 ap-=pay(c)
 if(areaSpell(c.k))return hitAll(c)
 let hue=physical(c.k)&&!buffs.weave?'#ffa26b':element(c.k,e)==='光'?'#ffe48a':'#c999ff'
 let center=e.id===6||enemies.length===1?73:59+i*27
 let before=e.hp
 let d=strike(c,e)
 const overflow=Math.max(0,d-before)
 d=Math.min(d,before)
 if(practice){
  meter.last=d;meter.total+=d;meter.round+=d;meter.hits++;meter.peak=Math.max(meter.peak,d)
 }
 log(defs[c.k][0]+' → '+e.name+' −'+d+(overflow?' · 溢出 '+overflow:''))
 if(c.temp||!c.repeat)remove(chosen)
 reset();render()
 let spark=document.createElement("i");spark.className="spell";spark.style.color=hue;spark.style.left=center+"%";document.querySelector("section").append(spark);setTimeout(()=>spark.remove(),520)
 let el=document.createElement('b');el.className='burst';el.style.color=hue;el.style.left=center+'%';el.textContent='−'+d
 document.querySelector('section').append(el);setTimeout(()=>el.remove(),900)
 afterHit(e)
}
function finish(transition=false){
 if(!activePlayer())return
 if(mode==='drop'||mode==='end'){
  if(mode==='drop'){for(let i of marked)if(cone(hand[i].k))marked.delete(i);ap+=marked.size}
  ;[...marked].sort((a,b)=>b-a).forEach(i=>remove(i,true))
 }
 if(mode==='drop'){if(practice)log('形塑光陰 · 棄牌回費，仍是本回合');reset();render();return}
 if(practice)log('結束行動 · HP '+hp+'，格擋 '+block+'，盾 '+shield)
 hand=hand.filter(c=>!c.temp)
 if(debt){
  let g=Math.min(block,debt),s=Math.min(shield,debt-g)
  block-=g;shield-=s;hp=Math.max(0,hp-debt+g+s)
  log('超限生成反噬 '+debt+'，失去 '+(debt-g-s)+' HP');debt=0
  if(hp<=0)return defeat()
 }
 enemyTurn(transition)
}
const btn=(label,fn,cls='')=>'<button class="'+cls+'" onclick="'+fn+'">'+label+'</button>'
const bar=(x,y)=>'<span class="bar"><i style="width:'+100*x/y+'%"></i></span>'
const roundArea=c=>damage(c,{el:'無'},0)
function desc(k,c={k}){
 if(k===28)return '從抽牌堆選一張變化牌加入手牌。'
 if(k===29)return '從抽牌堆選一張變化牌置頂。'
 if(k===30)return '看頂端五張，選一張置頂。變化得盾 '+Math.round(stats[1]/3)+'，攻擊下回急速，強化得格擋 '+Math.round(stats[1]/2.5)+'。'
 let m=stats[1]
 if(magic(k)||physical(k)){
  const n=areaN(k)
  const range=damage(c,{el:'無'},-n)+'～'+damage(c,{el:'無'},n)
  if(areaSpell(k))return element(k,{})+' · 全體 '+roundArea(c)
  if(k===24)return '物理 '+range+(buffs.cast?' · 已引魔':'，本回合先魔攻可附加 60% 攻擊智慧')
  if(k===9)return '烙印 · 光暗 '+range+'，棄掉 +1 AP'
  if(k===21)return '物理 '+range+'，傷血後下次物傷 ×1.5'
  if(k===22)return '物理 '+range+'，先魔攻升至 4 倍力量。用後魔傷減半，可疊加'
  return (physical(k)?'物理':element(k,{}))+' '+range+(cone(k)?' · 負荷':'')
 }
 if(k===25)return '下次物攻附加 80% 攻擊智慧。對暗附光，其餘附暗，適用虛界剋制。'
 if(k===26)return '消耗一半護盾（進位，最多 25），等量加至下次物攻。'+(inFight?'目前 +'+reverseValue():'需有盾。')
 if(k===27)return '每回合首次魔攻後，本回合下次物攻 −1 AP，附加 50% 攻擊智慧。不可疊加。'
 if(k===23)return '獲得 '+staffGuard()+' 格擋。先魔攻，本回合格擋抵傷轉為下次物攻加值，上限 8'
 if(k>=13)return [
  '光暗剋制 ×1.8，每回合首次命中後轉屬',
  '隨機兩張其他手牌本回合急速',
  fullFocus?'下次可行動回合全部魔攻 ×1.5，與強化不疊加':'下次可行動回合抽到的魔攻獲得強化',
  '棄任意光子球，下次可行動回合取得等量臨時疾光錐',
  '棄任意暗影球，下次可行動回合取得等量臨時疾影錐',
  '','','僅攻擊時轉移 '+formatVal(attackWisdom()/2)+' 智慧至力量，防禦不變'
 ][k-13]
 return ['獲得 '+Math.round(.8*m)+' 格擋','無烙印魔攻獲得連發，棄牌換等量 AP。臨時牌仍只用一次','抽 2 張，本回合同名費用 +1','抽 1 張，強化一張魔法攻擊牌','獲得 '+Math.round(m/1.5)+' 護盾','','立即生成急速光暗球各一。之後每回合隨機生成一顆普通光或暗球，皆為臨時','','抽 1 張','自選抽 1～3 張，回合末每張反噬 10。勝利免除，轉階照扣','使用後本戰移除。回合末持有失去 3 HP'][k-2]
}
function render(){
 $('skipBtn').hidden=practice||!testMode
 $('labTools').hidden=!practice
 $('labMeter').hidden=!practice
 if(practice){
  $('labMeter').innerHTML=meterText()+(drill?'<div style="color:#ffdf9a">'+drillHint()+'</div>':'')
  $('stage').textContent='練習場 · 回合 '+turn
 }else $('stage').innerHTML=(testMode?'〔測試〕':'')+names[room]+' · '+progress+'/'+finalRoom()+'　回合 '+turn+'　<b>資金 '+funds+'</b>'
 $('hero').innerHTML='<b>黎可</b>　♥ '+hp+' / '+maxHP()+bar(hp,maxHP())+'格擋 '+block+'　護盾 '+shield
 drawFoes()
 $('ap').textContent='✦ '+ap+' / '+cap()+' AP'+(arrays?'　球陣 ×'+arrays:'')+(debt?'　⚠ 反噬 '+debt:'')
 $('hint').textContent=({forge:'選取要捨棄的'+defs[hand[chosen]?.k-16]?.[0]+'，已選 '+marked.size+' 張',play:logs[0],aim:(areaSpell(hand[chosen]?.k)?'點任一敵人攻擊全體 · ':'點選敵人施放 ')+defs[hand[chosen]?.k]?.[0],boost:'選一張魔法攻擊牌強化 ×1.5',repeat:'選一張無烙印的魔法攻擊牌'+(hand.some(x=>x.temp)?'。臨時牌仍只用一次，若有急速會被覆蓋':''),drop:'可棄任意張，獲得 '+(marked.size+[...marked].filter(i=>hand[i].k===9).length)+' AP',end:'可棄 0～2 張，再結束回合（'+marked.size+'/2）'})[mode]
 let cancel=btn('取消','reset();render()')
 $('actions').innerHTML=mode==='forge'?cancel+(marked.size?btn('確認加固','reinforce()','gold'):'<button disabled>請先選球</button>'):mode==='play'?btn('結束回合',"mode='end';render()",'gold'):mode==='aim'?cancel:mode==='end'?cancel+btn('確認結束','finish()','gold'):mode==='drop'?btn('確認捨棄','finish()','gold'):''
 $('cards').innerHTML=hand.map((c,i)=>{
 let k=c.k,[name,,symbol,color]=defs[k]
 let disabled=mode==='forge'&&k!==hand[chosen].k-16||mode==='drop'&&cone(k)||mode==='play'&&(!available(k)||searchSpell(k)&&!targetsFor(k).length||pay(c)>ap||k===3&&!hand.some(repeatable))||['repeat','boost'].includes(mode)&&!magic(k)||mode==='repeat'&&branded(c)||mode==='play'&&k===11&&!drawPile.length&&!grave.length
 return '<button '+(disabled?'disabled':'')+' class="card '+(chosen===i||marked.has(i)?'pick':'')+'" style="--c:'+color+'" onclick="choose('+i+')"><em>'+pay(c)+'</em><span>'+symbol+'</span><b>'+name+'</b><small>'+(power(k)?'強化 · 本戰一次｜':kindOf(k)+'｜')+desc(k,c)+(mode==='play'&&forge(k)&&!canForge(k)?'（缺少同色球）':'')+(mode==='play'&&emptyDraw(k)?'（無牌可抽）':'')+'</small>'+(c.due?'下回急速 ':'')+(c.temp?'臨時 ':'')+(c.quick?'急速 ':'')+(c.boost||fullFocus&&buffs.focus&&magic(k)?'強化 ':'')+(c.repeat?(c.temp?'用後消散':'連發'):'')+'</button>'
 }).join('')
 if(!inFight){
  $('actions').innerHTML=''
  $('hint').textContent=hp?'戰鬥結束':'黎可倒下了'
  $('cards').innerHTML=''
 }
 $('effects').textContent=activeEffects()
 $('foot').textContent='牌庫 '+drawPile.length+'　／　手牌 '+hand.length+'　／　墓地 '+grave.length+'　　 力 '+stats[0]+'　智 '+stats[1]+'　體 '+stats[2]+'　敏 '+stats[3]
}
function modal(title,body,lock=false){
 box.scrollTop=0;box.innerHTML='<h2>'+title+'</h2>'+body+(lock?'':'<p>'+btn('返回','box.close()','gold')+'</p>')
 box.oncancel=e=>{if(lock)e.preventDefault()}
 if(!box.open)box.showModal()
}
// 三組分歧，選路後用佇列依序取出房間
function randomRoom(early=false){
 const r=rnd(100)
 return r<55?0:r<70?1:r<90?3:early?0:4
}
function wallet(){
 return '<div class="row"><b>資金 '+funds+'</b><span>♥ '+hp+'/'+maxHP()+'　牌組 '+deck.length+' 張</span></div>'
}
function collection(){
 return '<details><summary>查看牌組及旅程</summary>力 '+stats[0]+'　智 '+stats[1]+'　體 '+stats[2]+'　敏 '+stats[3]+'<p>'+[...new Set(deck)].map(k=>defs[k][0]+' ×'+deck.filter(x=>x===k).length).join('　')+'</p>'+trail.map(r=>names[r]).join(' → ')+'</details>'
}
// 產生 12 列節點，三條平行路線只在精英、商店和首領匯合。
const statLabels=['力量','智慧','體質','敏捷']
const baseStats=[1,10,4,5]
function setScene(){
 const image=$('moonArt')
 if(!image.src)return
 $('atlas').style.backgroundImage='url("'+image.src+'")'
 $('scenery').src=image.src
 $('scenery').alt='黎可站在月下神社的石臺上'

}
function rest(){
 respec=null
 const amount=Math.round(maxHP()*.35)
 modal('休息間',wallet()+'<p>選一項整備。離開後不能返回。</p>'+
 '<button class="line" onclick="leaveRest(true)" '+(hp===maxHP()?'disabled':'')+'>休息 · 恢復 35% 生命（最多 '+amount+'）</button>'+
 btn('整理 · 免費移除一張牌','trimRest()','line')+btn('重新分配 · 移動最多 3 點能力','redistribute()','line')+
 collection()+btn('直接離開','leaveRest()'),true)
}
function leaveRest(heal=false){
 if(room!==7)return
 if(heal)hp=Math.min(maxHP(),hp+Math.round(maxHP()*.35))
 respec=null
 completeRoom()
}
function removable(k){
 const i=deck.indexOf(k)
 return i>=0&&deck.some((x,j)=>i!==j&&(magic(x)||physical(x)))
}
function trimRest(k){
 if(room!==7)return
 if(k!==undefined&&removable(k)){deck.splice(deck.indexOf(k),1);return leaveRest()}
 modal('整理牌組',btn('返回','rest()')+'<p>至少保留一張攻擊牌，不影響商店移除費用。</p>'+[...new Set(deck)].filter(removable).map(x=>btn(label(x,'×'+deck.filter(y=>y===x).length),'trimRest('+x+')','line')).join(''),true)
}
function redistribute(i,delta){
 if(room!==7)return
 if(!respec)respec=[0,0,0,0]
 const spent=()=>respec.reduce((s,x)=>s+Math.max(0,-x),0)
 const left=()=>-respec.reduce((s,x)=>s+x,0)
 const canTake=j=>respec[j]>0||spent()<3&&allocated[j]+respec[j]>0&&stats[j]+respec[j]>baseStats[j]
 if(i!==undefined&&((delta===-1&&canTake(i))||(delta===1&&left()>0)))respec[i]+=delta
 const newHP=Math.max(1,Math.min(maxHP()+8*respec[2],hp+8*respec[2]))
 modal('重新分配','<p>已取回 '+spent()+' / 3　待分配 '+left()+'　預計 HP '+newHP+' / '+(maxHP()+8*respec[2])+'</p>僅可移動手動投入的點數，不能低於起始能力。'+
 statLabels.map((name,j)=>'<div class="row"><b>'+name+'　'+stats[j]+' → '+(stats[j]+respec[j])+'</b><span><button '+(canTake(j)?'':'disabled')+' onclick="redistribute('+j+',-1)">－</button><button '+(left()?'':'disabled')+' onclick="redistribute('+j+',1)">＋</button></span></div>').join('')+
 btn('取消','rest()')+(spent()&&!left()?btn('確認並離開','commitStats()','gold'):''),true)
}
function commitStats(){
 if(!respec||room!==7||respec.reduce((a,b)=>a+b,0)!==0||!respec.some(x=>x<0))return
 stats=stats.map((v,j)=>v+respec[j]);allocated=allocated.map((v,j)=>v+respec[j])
 hp=Math.max(1,Math.min(maxHP(),hp+8*respec[2]));leaveRest()
}
const stops=()=>[4,1,7], icons=['⚔','◈','▣','？','♜','♛','⛩︎','☕']
function rows(){
 const grid=[[6]]
 route.forEach((part,i)=>{
  for(let j=0;j<part[0].length;j++)grid.push(part.map(lane=>lane[j]))
  grid.push([stops()[i]])
 })
 grid.push([5]);return grid
}
function birthRemove(){
 const choices=[...new Set(deck)].map(k=>btn(label(k,'× '+deck.filter(x=>x===k).length),'birthRemoveCard('+k+')','line')).join('')
 modal('神社入口 · 精簡牌組','<p>可免費移除一張牌。商店首次免費仍保留。</p>'+btn('保留全部','birthRemoveCard()','gold')+choices,true)
}
function birthRemoveCard(k){
 if(room!==-1)return
 if(k!==undefined&&deck.includes(k))deck.splice(deck.indexOf(k),1)
 room=-2;mapView()
}
function mapView(ready=true){
 box.close();$('arena').hidden=true;$('atlas').hidden=false
 awaitingStep=ready
 const grid=rows(), spots=[], lines=[],nodes=[]
 grid.forEach((row,r)=>{
  const part=Math.max(0,Math.floor((r-1)/4))
  const y=4+(92*r/finalRoom())
  spots[r]=row.map((kind,j)=>{
   const x=row.length===1?50:[18,50,82][j]+[0,-2,2,0][r%4]
   const taken=row.length===1||lanes[part]===j
   const active=ready&&r===done+1&&(lanes[part]===undefined||taken)
   const past=taken&&r<=done
   const state=active?'open':past?(r===done?'here':'past'):r<=done||(!taken&&lanes[part]!==undefined)?'miss':'future'
   const name=['戰鬥','商店','寶箱','事件','精英','Boss','起點','休息間'][kind]
   nodes.push('<button class="node n'+kind+' '+state+'" style="left:'+x+'%;top:'+y+'%" '+(active?'onclick="stepTo('+r+','+j+')"':'disabled')+'><i>'+(past&&r<done?'✓':icons[kind])+'</i> '+name+'</button>')
   if(r)spots[r-1].forEach((prev,k)=>{
    if(row.length>1&&spots[r-1].length>1&&j!==k)return
    const color=past&&prev.past?'#f7c781':active&&prev.past?'#8ef6eb':'#627998'
    lines.push('<path d="M'+prev.x+' '+prev.y+' C'+prev.x+' '+(y-4)+' '+x+' '+(y-4)+' '+x+' '+y+'" stroke="'+color+'" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>')
   })
   return {x,y,past}
  })
 })
 $('atlas').innerHTML='<div class="guide"><div class="kicker">曦 色 異 譚　 /　0.7.3 神社篇 · '+schools[school]+'</div><h1>'+chapterTitle()+'</h1>'+wallet()+'<p>已通過 '+done+' / '+finalRoom()+' 房　'+(done<10?'再走 '+(2-done%2)+' 房獲得 2 點':'終點將至')+'</p><div class="key">'+(ready?(path.length?'點選亮起的下一房':'選擇一條亮起的路線'):'整備中')+'</div><small>金色為目前位置，青色可進入。選路後沿該路線行進至會合點。</small>'+collection()+btn('玩法','help()')+'</div><div class="board"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+lines.join('')+'</svg>'+nodes.join('')+'</div>'
 if(ready&&typeof window!=='undefined'){
  if(!done)window.scrollTo(0,0)
  else document.querySelector('.node.open')?.scrollIntoView({block:'center'})
 }
}
function stepTo(r,j){
 if(!awaitingStep||r!==done+1||r>finalRoom())return
 const part=Math.floor((r-1)/4)
 if(r===finalRoom()){
  if(j!==0)return
  path=[5]
 }else if(!path.length){
  if(!route[part][j])return
  lanes[part]=j;path=[...route[part][j],stops()[part]]
 }else if(j!==(path.length===1?0:lanes[part]))return
 awaitingStep=false
 progress=r;room=path.shift();trail.push(room)
 if(room===1){refreshes=0;healed=false;stock=offer();shop();return}
 if(room===7)return rest()
 if(room===3)return encounter()
 
 battle()
}
function completeRoom(){
 if(done===progress)return
 done=progress
 if(done<=10&&done%2===0){points=2;upgrade()}
 else mapView()
}
// 候選牌不重複，形塑光陰權重為單卡三倍
function offer(elite=false){
 let ids=tier.map((_,k)=>k).filter(k=>tier[k]>=0&&k!==(school===2?7:24)),out=[]
 for(let slot=0;slot<3;slot++){
  let tickets=ids.flatMap(k=>Array(elite&&!slot&&tier[k]<2?0:[12,8,4,2][tier[k]]*(k===3?3:1)).fill(k))
  let k=tickets[rnd(tickets.length)]
  out.push(k);ids.splice(ids.indexOf(k),1)
 }
 return shuffle(out)
}
function label(k,tail=''){
 return '<b>'+tail+'</b><span style="color:'+(colors[tier[k]]||'#9bede1')+'">【'+('白藍紫金'[tier[k]]||(k===23?'初':k===12?'咒':'臨'))+'】'+defs[k][0]+'</span>　'+(inFight&&k===4&&prep?'本回合 '+cost(k)+' AP（基本 1 AP）':defs[k][1]+' AP')+'<br><small>'+(power(k)?'強化 · 本戰一次｜':kindOf(k)+'｜')+desc(k)+'</small>'
}
function gain(n,title,card=true){
 funds+=n;log(title+'　資金 +'+n)
 if(room===5){
  done=progress;const gold=shuffle(tier.flatMap((rank,k)=>rank===3?[k]:[]))[0];deck.push(gold)
  modal('怨魂之主 · 戰鬥結束',wallet()+'<p>資金 +'+n+'　金卡已加入牌組</p>'+label(gold)+collection()+btn('通關結算','over(true)','gold'),true)
 }else if(card)chooseReward(title+' · 資金 +'+n)
 else modal(title,wallet()+'<p>拾得 '+n+' 資金</p>'+btn('繼續','completeRoom()','gold'),true)
}
function reward(){
 if(practice)return practiceEnd(true)
 clearBuffs()
 inFight=false
 if(room!==5)hp=Math.min(maxHP(),hp+Math.round(maxHP()/4))
 if(room===5)gain(90+rnd(21),'Boss')
 else if(room===4)gain(60+rnd(11),'精英勝利')
 else gain(30+rnd(11),'戰鬥勝利')
}
function chooseReward(title){
 options=room===-1?opening():offer(room===4)
 modal(title,wallet()+'<p>選一張加入牌組</p>'+options.map((k,i)=>btn(label(k,room===-1?paths[i]+'流':''),'take('+k+')','line')).join('')+collection()+btn('跳過','take()'),true)
}
function take(k){
 if(k!==undefined)deck.push(k)
 if(room===-1)return birthRemove()
 completeRoom()
}
function upgrade(i){
 if(i!==undefined){allocated[i]++;stats[i]++;points--;if(i===2)hp+=8}
 if(!points)return mapView()
 modal('剩餘能力點 × '+points,wallet()+('<p>已完成第 '+done+' 房，前 10 房每兩房獲得 2 點。</p>')+['力量','智慧','體質','敏捷'].map((n,i)=>btn(n+' '+stats[i]+' ＋','upgrade('+i+')')).join('')+'<p>力量強化物理攻擊，智慧強化魔法。敏捷 4、6、9、12 各增加 1 AP，體質每點增加 8 HP。</p>',true)
}
function refreshShop(){
 if(room!==1||refreshes>=2||funds<20)return
 refreshes++;funds-=20;stock=offer();shop('商品已更新')
}
function healShop(){
 if(room!==1||healed||funds<35||hp>=maxHP())return
 healed=true;funds-=35;let old=hp
 hp=Math.min(maxHP(),hp+Math.round(maxHP()*.3));shop('恢復 '+(hp-old)+' HP')
}
function shop(note=''){
 let body=wallet()+'<p>第 '+progress+' 房　'+note+'</p>'
 stock.forEach((k,i)=>{
  if(k===null){body+='<p>◇ 已售出</p>';return}
  let price=prices[tier[k]]
  body+='<button class="line" '+(price>funds?'disabled':'')+' onclick="buy('+i+')">'+label(k,price+' 資金')+'</button>'
 })
 body+='<div class="services"><button onclick="refreshShop()" '+(refreshes>=2||funds<20?'disabled':'')+'>刷新 · 20（剩 '+(2-refreshes)+' 次）</button><button onclick="healShop()" '+(healed||hp>=maxHP()||funds<35?'disabled':'')+'>'+(healed?'已治療':'治療 30% · 35（限一次）')+'</button></div>'
 modal('神社商店',body+collection()+btn('移除卡牌 · '+(fee()||'免費'),'purgeMenu()')+btn('離開商店','completeRoom()','gold'),true)
}
function buy(i){
 let k=stock[i];if(k==null||funds<prices[tier[k]])return
 funds-=prices[tier[k]];deck.push(k);stock[i]=null;shop('買入 '+defs[k][0])
}
function purgeMenu(){
 if(funds<fee())return shop('移除費用不足')
 modal('移除一張牌 · '+(fee()||'免費'),wallet()+'<p>永久移除本局的一張牌，至少保留一張攻擊牌。</p>'+btn('返回商店','shop()')+'<hr>'+[...new Set(deck)].map(k=>btn(defs[k][0]+' ×'+deck.filter(x=>x===k).length,'purge('+k+')')).join(''),true)
}
function purge(k){
 let i=deck.indexOf(k)
 if(i<0||funds<fee())return
 if(!deck.some((x,j)=>j!==i&&(magic(x)||physical(x))))return shop('需保留攻擊牌')
 funds-=fee();deck.splice(i,1);removed++;shop('移除 '+defs[k][0])
}
function over(win){
 if(practice)return practiceEnd(win)
 inFight=false
 modal(win?'靈境踏破 ✧':'黎可倒下了',wallet()+'<p>'+chapterTitle()+' · '+progress+' / '+finalRoom()+' 房 · '+level+' 場戰鬥（測試跳過 '+skips+' 場）</p>'+collection()+btn('重新挑戰','titleScreen()','gold'),true)
}
function info(){
 if(practice)return modal('練習紀錄',meterText()+'<p>牌庫 '+drawPile.length+' 張，墓地 '+grave.length+' 張</p>'+battleHistory())
 let counts=a=>[...new Set(a)].sort((x,y)=>x-y).map(k=>defs[k][0]+' ×'+a.filter(x=>x===k).length).join('　')||'空'
 modal('牌組與紀錄',wallet()+collection()+'<b>接下來</b>　'+(path.map(r=>names[r]).join(' → ')||'本段終點')+'<p>牌庫（隱藏順序）　'+counts(drawPile.map(cardID))+'</p><p>本戰移除的強化牌　'+counts(buffs.spent)+'</p><p>墓地　'+counts(grave)+'</p>行動順序　'+enemies.filter(e=>e.hp).map(e=>e.name).join(' → ')+'<details><summary>最近 30 筆紀錄</summary>'+logs.slice(0,30).join('<br>')+'</details>')
}
function help(){
 modal(chapterTitle(),'<p>變化牌可由術式重構加入手牌，或以術式準備置頂。星空推演不會洗墓地，未選牌維持原順序。選中攻擊牌若保留或於下次行動回合抽到，該張獲得急速。光瀑與夜雨點任一目標即可打全體。</p><p>瞄準時顯示實際扣血範圍，含護盾、減傷及剩餘生命上限。魔杖流中，先魔攻再用法杖格擋，本回合格擋抵傷可累積至下次物攻，上限 8。引魔敲擊需本回合先魔攻才附加智慧傷害。</p><b>強化牌</b>每張每戰一次，使用後從本戰移除。同名副本獨立，魔引擊只能啟動一次。強化詞條只增加魔攻傷害，兩者分開計算。<p>虛界先結算傷害，再將本回合首次被光暗魔法命中的敵人改為該屬性。冥想於下次可行動回合生效，範圍依開局設定，與強化不疊乘。纏繞和逆轉可跨回合保留至下次物攻，同名不可累積。纏繞對暗出光，其他出暗，仍屬物攻。魔引擊須在首次魔攻前啟動，折扣最低 0 AP，回合結束失效。疾錐傷害為智慧 ÷ 1.2 ± 2，負荷禁止行動牌棄掉它。</p><p>手環只改變攻擊傷害計算，護盾、格擋沿用完整智慧。狐狸拳打傷生命才留下物傷標記。物理超度以力量 3 倍 ± 1 計算，先魔攻則為 4 倍 ± 1。每次使用後本戰魔傷再減半。</p>未選牌時點敵人查看來歷和招式。怨每層每段 +2，標準上限 4 層，原案無上限。厄運可花 1 AP 於本戰移除，若留在手中每回合失去 3 HP。點牌施放，攻擊再點敵人。光暗互剋 ×1.2，傷害最後四捨五入。強化 ×1.5，連發保留卡片，每次仍須支付費用。兩種狀態各限一層，本回合有效。<p>烙印使混沌球無法獲得連發，仍可強化，主動棄掉額外 +1 AP。回合結束棄牌得到的 AP 也會計入是否滿點。</p><p>每層球陣立即給急速光暗球各一，之後每個可行動回合補牌後隨機給一顆非急速光或暗球。急速使費用變為 0，與連發後賦予者覆蓋前者。臨時球用過即消散，棄掉或回合結束也不進墓地。手牌最多十張，加固後預留疾錐空位，啟動球陣空位不足先給光球。暈眩時冥想與疾錐延至下次可行動回合。</p><p>結束可棄兩張，其餘保留。擊敗最後一敵立即勝利，免除反噬。Boss 轉階強制結束回合仍會反噬。回合末反噬按實抽張數先結算，再由左至右處理敵方行動。先扣格擋再扣護盾，敵方行動後格擋清零。</p>新回合補至五張，抽空洗墓地，AP 回滿，上回合滿點則本回合額外 1 AP，暈眩不計。換戰鬥重洗牌組並清空護盾。重新整理會重開。')
}
// 練習場共用正式戰鬥流程，只有對手、初始條件及結算不同。
let practice=false, meter=null, drillSeed=null, drill=0, initialLoadout=''
const sequences={
 137:[[6,6,6,6],[6,6,6,6],[26,13],[20,20],[20,20],[20,20],[20,0,23],[25,0,22]],
 190:[[21,6,6,6],[6,6,6,6],[26,13],[20,20],[20,0,23],[25,0,22]]
}
function staffTrial(id){
 if(!drill&&!presetLoaded)backupLab()
 drill=id
 Object.assign(lab,{enemy:6,ordered:true,partner:-1,stage:1,stats:id===137?[11,10,4,5]:[1,20,4,5],cards:sequences[id].flat().concat(1,1)})
 initialLoadout=JSON.stringify(lab)
 trainingMenu()
}
function drillHint(){
 const steps=sequences[drill]?.[turn-1]
 return steps?'第 '+turn+' 回合　'+steps.map(k=>defs[k][0]).join(' → ')+'　／　不棄牌':'示範結束，可繼續自由練習'
}
function battleHistory(){
 return '<details><summary>本場紀錄 · 最新在上（'+logs.length+' 筆）</summary><div class="history">'+logs.join('<br>')+'</div></details>'
}
function activePlayer(){
 return inFight&&hp>0&&!waiting
}
function defeat(){
 hp=0;waiting=null;stunned=false;reset()
 log('黎可倒下 · 生命歸零，停止結算')
 over(false)
 render()
}
const lab={cards:[],stats:[1,10,4,5],enemy:7,partner:-1,stage:1,el:'無',ordered:true}
const labKey='dawn.shrine.practice.v2',backupKey=labKey+'.backup'
let backup=null,presetLoaded=false
function rememberLab(){
 if(drill)return
 try{localStorage.setItem(labKey,JSON.stringify(presetLoaded?{...lab,presetLoaded:true}:lab))}catch{}
}
function readLab(key,legacy=false){
 try{
  const x=JSON.parse(localStorage.getItem(key))
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
  if(!x)return
  if(legacy){
   if(int(x.enemy,8,10))x.enemy=7
   if(x.partner===8)x.partner=-1
  }
  const {cards,stats,enemy,partner,stage,el,ordered}=x
  if(Array.isArray(cards)&&cards.length<=100&&cards.every(k=>int(k,0,defs.length-1))&&
    Array.isArray(stats)&&stats.length===4&&stats.every(v=>int(v,1,99))&&
    int(enemy,0,7)&&int(partner,-1,5)&&[1,5,9].includes(stage)&&['光','暗','無','火','風','水'].includes(el)&&typeof ordered==='boolean')
    return {cards,stats,enemy,partner,stage,el,ordered,presetLoaded:!legacy&&x.presetLoaded===true}
 }catch{}
}
function loadLab(){
 const x=readLab(labKey)||readLab('dawn.practice.v1',true)
 if(x){
  const {presetLoaded:isPreset,...loadout}=x
  presetLoaded=isPreset
  Object.assign(lab,loadout)
 }
 const stored=readLab(backupKey)
 if(stored){
  const {presetLoaded:ignored,...loadout}=stored
  backup=loadout
 }
}
function backupLab(){
 if(!lab.cards.length)return
 backup=JSON.parse(JSON.stringify(lab))
 try{localStorage.setItem(backupKey,JSON.stringify(backup))}catch{}
}
function restoreLab(){
 if(!backup)return
 drill=0;presetLoaded=false;Object.assign(lab,JSON.parse(JSON.stringify(backup)));trainingMenu()
}
function trainingMenu(fromTitle=false){
 if(fromTitle){
  defs[15][1]=$('medCost').value==='3'?3:2
  fullFocus=$('medScope').value!=='draw'
 }
 practice=true;inFight=false;waiting=null;clearBuffs()
 stats=lab.stats.slice();prep=0
 const option=(v,name,current)=>'<option value="'+v+'" '+(current===v?'selected':'')+'>'+name+'</option>'
 const foes=types.map((x,i)=>i===7?'':option(i,x[0],lab.enemy)).join('')
 const second=types.map((x,i)=>i<6?option(i,x[0],lab.partner):'').join('')
 const lines=defs.map(([name,ap,icon,color],k)=>
  '<div class="labline" id="labrow'+k+'"><div><b style="color:'+color+'">'+icon+' '+name+'</b> · '+ap+' AP<small id="labdesc'+k+'"></small></div>'+
  '<div class="stepper"><button aria-label="移除'+name+'" onclick="adjustCard('+k+',-1)">−</button><b id="amount'+k+'"></b><button aria-label="加入'+name+'" onclick="adjustCard('+k+',1)">＋</button></div></div>').join('')
 modal('月下練習場','<div class="lab"><div class="labbar">'+btn('主畫面','titleScreen()')+'<b id="deckSize"></b><button class="gold" id="labGo" onclick="spar()">開始練習</button></div>'+
 '<div class="labsettings"><label>對手 <select onchange="lab.enemy=+this.value;labUpdate()">'+option(7,'木人 · 無限 HP',lab.enemy)+foes+'</select></label>'+
 '<label id="dummyEl">屬性 <select onchange="lab.el=this.value;labUpdate()">'+[...'無光暗火風水'].map(x=>option(x,x,lab.el)).join('')+'</select></label>'+
 '<label id="secondFoe">同伴 <select onchange="lab.partner=+this.value;labUpdate()">'+option(-1,'無',lab.partner)+second+'</select></label>'+
 '<label id="labScale">強度 <select onchange="lab.stage=+this.value;labUpdate()">'+[1,5,9].map(n=>option(n,'第 '+n+' 房',lab.stage)).join('')+'</select></label></div>'+
 '<small id="labNote"></small><div class="labstats">'+['力','智','體','敏'].map((s,i)=>'<label>'+s+' <input type="number" min="1" max="99" value="'+lab.stats[i]+'" onchange="setPracticeStat('+i+',this)"></label>').join('')+'</div>'+
 '<div id="labVitals"></div><div class="labpresets">'+btn('一杖挑戰 · 滿血','staffTrial(137)')+btn('一杖挑戰 · 狐狸拳','staffTrial(190)')+'</div><small id="drillInfo"></small><div class="labpresets">'+btn('魔法起手','preset(1)')+btn('魔杖起手','preset(2)')+btn('引魔示範','preset(3)')+btn('星空推演','preset(4)')+btn('清空','preset(0)')+'</div>'+
 '<label><input type="checkbox" '+(lab.ordered?'checked':'')+' onchange="lab.ordered=this.checked;labUpdate()"> 依加入順序抽牌</label>　<small>取消勾選可洗牌</small>'+
 '<div id="labHand"></div><label><input type="checkbox" id="labOnly" onchange="labUpdate()"> 只看已選</label><br><small>按 ＋ 加入，按 − 移除最後一張同名牌。可重複選牌，至多 100 張。疾錐直接入組時視為常駐牌。</small>'+lines+'</div>',true)
 labUpdate()
}
function setPracticeStat(i,input){
 presetLoaded=false
 input.value=lab.stats[i]=Math.max(1,Math.min(99,Math.trunc(+input.value)||1))
 stats=lab.stats.slice();labUpdate()
}
function preset(n){
 if(!drill&&!presetLoaded)backupLab()
 presetLoaded=true
 $('labOnly').checked=false
 const base=defs.flatMap((d,k)=>Array(d[4]).fill(k))
 lab.cards=n===1?base.filter(k=>k!==7).concat(10,10,6):n===2?base.map(k=>k===2?23:k===7?24:k):n===3?[27,0,24,6,23,1,25,26,24,22]:n===4?[30,15,29,28,6,31,32,13,4,5,0,1]:[]
 labUpdate()
}
function adjustCard(k,d){
 const j=lab.cards.lastIndexOf(k)
 presetLoaded=false
 if(d>0&&lab.cards.length<100)lab.cards.push(k)
 if(d<0&&j>=0)lab.cards.splice(j,1)
 if(!lab.cards.length)$('labOnly').checked=false
 labUpdate()
}
function labUpdate(){
 if(drill&&initialLoadout!==JSON.stringify(lab)){drill=0;presetLoaded=false}
 $('drillInfo').innerHTML=drill?'已載入固定亂數示範。選標準 Boss，按每回合提示出牌，全程不棄牌。'+btn('改用隨機','drill=0;labUpdate()'):'一杖挑戰會替換配牌與能力值，採用固定亂數。'
 const n=lab.cards.length
 $('deckSize').textContent=n+' 張'
 $('labGo').disabled=!n
 $('dummyEl').hidden=lab.enemy!==7
 $('secondFoe').hidden=lab.enemy>=6
 $('labScale').hidden=lab.enemy>=6
 $('labNote').textContent=lab.enemy===7?'木人不行動，生命無限。自己的反噬和厄運仍會扣血。':lab.enemy===6?'怨魂之主單獨出戰，開始後選擇標準或原案。':'可選一至兩名敵人，沿用旅程中的行動與強度。'
 $('labVitals').textContent=maxHP()+' HP　'+cap()+' AP　冥想 '+defs[15][1]+' AP · '+(fullFocus?'全魔攻':'僅抽牌')
 $('labHand').textContent=!n?'請從下方加入卡牌或選用預設牌組。':(lab.ordered?'前五張　':'洗牌　')+(lab.ordered?lab.cards.slice(0,5).map(k=>defs[k][0]).join('、'):'隨機抽取起手牌')
 defs.forEach((_,k)=>{
  const count=lab.cards.filter(x=>x===k).length
  $('amount'+k).textContent=count
  $('labdesc'+k).textContent=desc(k)
  const row=$('labrow'+k)
  row.hidden=!!$('labOnly').checked&&!count
  row.className='labline'+(count?' included':'')
  if(row.querySelectorAll){
   const [minus,plus]=row.querySelectorAll('button')
   minus.disabled=!count;plus.disabled=n>=100
  }
 })
 if(backup)$('drillInfo').innerHTML+=btn('還原上次自組牌組','restoreLab()')
 rememberLab()
}
function spar(){
 drillSeed=drill||null
 if(!lab.cards.length)return
 box.close();practice=true;setScene();deck=lab.cards.slice();stats=lab.stats.slice();hp=maxHP()
 progress=lab.enemy===6?12:lab.stage;room=lab.enemy===6?5:lab.enemy>=4?4:0
 logs=[];level=0;meter={total:0,last:0,round:0,peak:0,hits:0}
 battle()
}
function meterText(){
 return '本回合 '+meter.round+'　累計 '+meter.total+'　上次 '+meter.last+'　單次出牌最高 '+meter.peak+'　攻擊 '+meter.hits+' 次'
}
function practiceEnd(win){
 inFight=false;waiting=null
 modal(win?'練習完成':'黎可倒下了','<p>第 '+turn+' 回合 · 剩餘 '+hp+' HP</p><p>'+meterText()+'</p>'+labButtons()+'<p>'+logs.slice(0,5).join('<br>')+'</p>'+battleHistory(),true)
}
function labButtons(){
 return btn('重新練習','spar()','gold')+btn('調整牌組','trainingMenu()')+btn('主畫面','titleScreen()')
}
const woodenTarget='<svg viewBox="0 0 140 156" width="100%" height="60%" aria-hidden="true"><g stroke="#4a2630" stroke-width="3" stroke-linejoin="round"><path d="M25 143h90l10 9H15z" fill="#975439"/><path d="M60 32h20v115H60z" fill="#cd8648"/><path d="M6 56h128v16H6z" fill="#db9b60"/><rect x="47" y="6" width="46" height="44" rx="11" fill="#f8c579"/><path d="M52 18l13 5m23-5l-13 5M58 33h24" fill="none"/><path d="M44 42l52-3-2 11-51 3zM91 44l35-13-5 14 9 6-37 1z" fill="#cc4850"/><circle cx="70" cy="85" r="37" fill="#ffd494"/><circle cx="70" cy="85" r="27" fill="#a53940"/><circle cx="70" cy="85" r="17" fill="#ffe1a7"/><circle cx="70" cy="85" r="8" fill="#c74742"/></g></svg>'
loadLab()

function titleScreen(){
 if(drill)presetLoaded=false
 if(drill)Object.assign(lab,backup?JSON.parse(JSON.stringify(backup)):{cards:[],stats:[1,10,4,5],enemy:7,partner:-1,stage:1,el:'無',ordered:true})
 drill=0;drillSeed=null
 start()
 modal('被遺忘的神社','<div class="intro">曦色異譚　 /　0.7.3 神社篇</div><p>黎可握緊法杖。今晚，要怎麼打？</p>'+
 '<div class="intro">測試選項 · 本局冥想</div><label>消耗 <select id="medCost"><option value="2">2 AP</option><option value="3">3 AP</option></select></label>　<label>範圍 <select id="medScope"><option value="all">全魔攻</option><option value="draw">僅抽到的牌</option></select></label><p><small>下次行動回合 ×1.5，不與強化疊乘。全魔攻含保留牌、球陣與疾錐。舊版為 3 AP、僅抽牌。</small></p>'+
 '<p><label><input type="checkbox" id="testMode"> 測試模式 · 允許跳過戰鬥並領取獎勵</label></p>'+
 '<p><label><input id="trialStars" type="checkbox"> 五張新卡試用 · 三張變化、光瀑、夜雨各一張</label><br><label><input id="trialKit" type="checkbox"> 魔杖試用 · 纏繞、逆轉、魔引擊各一張</label><br><label><input id="trialMed" type="checkbox"> 冥想試用 · 額外帶一張冥想</label></p>'+
 btn('<b>練習場</b><small>自由組牌 · 無限木人 · 指定敵人　／　沿用上方冥想設定</small>','trainingMenu(true)','line entry dojoEntry')+
 btn('<b>魔法流</b><small>以法術格擋與元素盾護身，強化光暗魔法或連續施法。</small>','enter(1)','line entry mageEntry')+
 btn('<b>魔杖流</b><small>魔攻後引魔敲擊，或以法杖格擋蓄積反擊。商店與獎勵也可取得引魔敲擊。</small>','enter(2)','line entry staffEntry')+
 btn('懷舊 · 原始牌組','enter(0)')+'<small>　選定後領取藍紫贈禮，再免費移除一張。</small>',true)
}
function enter(i){
 defs[15][1]=$('medCost').value==='3'?3:2
 fullFocus=$('medScope').value!=='draw'
 start(i,$('trialKit').checked,$('trialMed').checked,$('trialStars').checked,$('testMode').checked)
}
titleScreen();
