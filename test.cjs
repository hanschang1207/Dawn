const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
const src=require('fs').readFileSync(__dirname+'/battle.js','utf8')
function suite(){
 let n=0
 function check(x,msg){n++;if(!x)throw Error(n+' '+msg)}
 check(deck.length===20&&options.length===3&&removed===0,'spawn')
 take(3);birthRemoveCard(7)
 check(deck.length===20&&deck.includes(3)&&fee()===0,'free deletion')
 check(rows().map(x=>x.length).join('')==='1333133313311','map')
 for(let i=0;i<500;i++){
  let a=offer(true);check(new Set(a).size===3&&a.some(k=>tier[k]>=2),'elite')
 }
 for(let j=0;j<3;j++){
  start();take();birthRemoveCard()
  route=[[ [1,3,0],[3,1,3],[0,0,1] ],[[0,3,1],[1,3,0],[3,0,1]],[[1,3],[0,1],[3,0]]]
  for(let r=1;r<=12;r++){
   if(r===2){stepTo(r,(j+1)%3);check(progress===1,'lane lock')}
   stepTo(r,[4,8,11,12].includes(r)?0:j)
   check(progress===r&&trail.length===r,'room '+r)
   if(room===7)leaveRest();else if(room===1){
    if(!removed){purge(7);check(removed===1&&fee()===45,'shop')}
    completeRoom()
   }else if(room===3){
    if(box.innerText.includes("神社的寶箱 ·"))take();else completeRoom()
   }else{
    if(room===5)beginLord(false);enemies[0].hp=1;enemies[0].armor=0;enemies[0].phase=2;enemies[0].hits=3;if(enemies[1])enemies[1].hp=0;hand=[{k:0}];choose(0);attack(0);if(waiting)resumeStory()
    if(r<11)take()
   }
   if(r<=10&&r%2===0){
    check(points===2,'allocate');upgrade(0);upgrade(1)
   }
   check(stats[0]===1+Math.min(5,Math.floor(r/2))&&points===0,'stat total')
  }
  check(tier[deck.at(-1)]===3&&room===5,'boss')
 }
 start();room=0;battle();enemies=[spawn(0),spawn(1)];forecast()
 hand=[{k:3},{k:9}];choose(0);check(mode==='play'&&ap===4,'brand')
 hand.push({k:1});choose(0);choose(0);check(mode==='repeat'&&!hand[0].repeat,'blocked')
 choose(1);choose(0);finish();check(hand[0].repeat&&ap===4,'chaos discard')
 hand=[{k:5},{k:9}];choose(0);choose(0);check(ap===3&&hand[0].boost,'boost')
 hand=[{k:3}];generate(1);choose(0);choose(0);finish()
 check(hand[0].temp&&hand[0].repeat&&!hand[0].quick&&pay(hand[0])===1,'quick replaced')
 ap=1;choose(0);attack(0);check(hand.length===1&&ap===0,'temporary')
 check(grant({k:1,repeat:true},'quick').repeat===false,'reverse')
 for(let i=1;i<=3;i++){
  hand=[{k:11}];drawPile=[1,2,0];debt=0;ap=4;choose(0)
  check(hand.length===1&&ap===4&&box.open,'before draw')
  choose(0,i);check(hand.length===i&&debt===10*i&&ap===3,'draw '+i)
 }
 hand=Array.from({length:10},()=>({k:11}));drawPile=[1,2,3];choose(0,3)
 check(hand.length===10&&drawPile.length===3,'cap')
 hand=[{k:10}];drawPile=[];grave=[1,4];choose(0);check(hand.length===1&&grave[0]===10,'emergency')
 hp=1;shield=0;debt=10;finish();check(!hp&&box.innerText.includes('倒下'),'death')
 start(0,false,false,false,true);take();birthRemoveCard();route[0][0]=[0,4,0];stepTo(1,0)
 let before=funds;skipFight();check(skips===0&&inFight&&funds===before,'skip prompt')
 box.close();skipFight();confirmSkip();confirmSkip()
 check(skips===1&&funds>=before+30&&funds<=before+40&&!inFight,'single payout')
 take();stepTo(2,0);confirmSkip();check(options.some(k=>tier[k]>=2),'skip elite')
 take();check(points===2,'skip progress');upgrade(0);upgrade(1)
 progress=12;room=5;battle();beginLord(false);confirmSkip();over(true)
 check(tier[deck.at(-1)]===3&&done===12&&box.innerText.includes('跳過 3 場'),'skip boss')
 start();check(skips===0,'reset')
 // 0.5 牌池與技能交互
 for(let j=0;j<300;j++){
  let group=opening()
  check(group.every((k,i)=>gifts[i].includes(k)&&[1,2].includes(tier[k]))&&group.length===3,'three schools')
  check(offer().every(k=>![12,18,19].includes(k)),'no generated cards')
 }
 start();room=0;progress=1;battle()
 let dummy=spawn(2);dummy.max=dummy.hp=10000
 enemies=[dummy];forecast()
 const give=(...ks)=>{hand=ks.map(k=>({k}));reset();ap=20;grave=[];drawPile=[]}
 give(13,0,1);choose(0)
 check(buffs.ritual&&!grave.length&&buffs.spent[0]===13,'ritual removed')
 check(damage(hand[0],dummy,0)===5,'before hit')
 choose(0);attack(0)
 check(dummy.el==='光'&&damage(hand[0],dummy,0)===9,'ritual 1.8')
 choose(0);attack(0)
 check(dummy.el==='光'&&buffs.converted,'convert once')
 finish();check(!buffs.converted&&buffs.ritual,'ritual reset')
 give(8);choose(0);check(arrays===1&&!grave.length&&hand.length===2,'array removed')
 give(14,2,3,12);choose(0)
 check(hand[0].quick&&hand[1].quick&&!hand[2].quick&&pay(hand[0])===0,'chant')
 give(15,0);drawPile=[1,7,9,1,0];choose(0);finish()
 check(buffs.focus&&!hand[0].boost&&hand[1].boost&&hand[2].boost&&hand[3].boost&&!hand[4].boost,'meditation')
 check(hand.slice(5).every(c=>!c.boost&&c.temp),'exclude generated')
 draw(1);check(hand.at(-1).boost,'later spell draws')
 finish();check(!buffs.focus&&hand.every(c=>!c.boost),'focus expires')
 arrays=0
 for(let j=0;j<2;j++){
  give(j,16+j,j,1-j);choose(1);choose(0);choose(2);choose(3)
  check(marked.size===2&&mode==='forge','select matching')
  reinforce();check(hand.length===1&&ap===19&&grave.length===3&&buffs.cones.length===2,'discard chosen')
  finish();check(hand.filter(c=>c.temp&&c.k===18+j).length===2,'correct cones')
  check(attackBase(18+j)===10/1.2&&element(18+j,dummy)==='光暗'[j],'cone formula')
 }
 give(3,0,18,19,2);hand[2].temp=hand[3].temp=true
 choose(0);choose(0);choose(1);choose(2);choose(3)
 check(marked.size===1&&marked.has(3),'load')
 finish();check(hand.length===3&&ap===19,'no cone refund')
 give(20,20);choose(0);check(attackWisdom()===5&&attackStrength()===6&&!grave.length,'transfer')
 choose(0);check(attackWisdom()===2.5&&attackStrength()===8.5&&!grave.length,'second copy')
 check(attackBase(0)===1.25&&attackBase(7)===8.5,'attack only')
 block=shield=0;give(2,6);choose(0);choose(0)
 check(block===8&&shield===7&&stats[1]===10&&stats[0]===1,'base defense')
 check(desc(2).includes('8 格擋')&&desc(6).includes('7 護盾'),'defense preview')
 check(tier[22]===2&&prices[tier[22]]===105&&gifts[0].includes(22),'purple finisher')
 clearBuffs();stats=[10,10,4,6];dummy.el='火'
 give(21,0,22,22)
 check(attackBase(22)===30,'3P')
 choose(0);attack(0)
 check(dummy.exposed&&damage({k:7},dummy,0)===15,'punch mark')
 choose(0);attack(0)
 check(dummy.exposed&&attackBase(22)===40&&damage(hand[0],dummy,0)===60,'4P and mark')
 choose(0);attack(0);check(!dummy.exposed&&buffs.broken===1&&damage({k:0},dummy,1)===3,'break')
 choose(0);attack(0);check(buffs.broken===2&&damage({k:0},dummy,0)===1,'stack break')
 finish();check(!buffs.cast&&buffs.broken===2&&attackBase(22)===30,'new turn')
 battle();check(!buffs.ritual&&!buffs.loan&&!buffs.spent.length&&!buffs.broken&&!arrays,'battle reset')
 room=5;progress=12;battle();beginLord(true)
 let boss=enemies[0]
 check(enemies.length===1&&boss.max===200&&boss.el==='無','single boss')
 check(cost(4)===1&&cost(5)===1,'costs')
 hand=[{k:4}];choose(0);check(cost(4)===2,'術法展開本回合加費')
 check(hurtEnemy(boss,10)===8,'resistance')
 boss.move='怨靈狂潮';act(boss);forecast();check(boss.move==='哀哭','cry forced')
 act(boss);check(boss.hp===194&&boss.rage===1,'cry heal')
 boss.hp=98;hurtEnemy(boss,10);afterHit(boss)
 check(boss.phase===2&&boss.armor===30&&boss.rage===3&&waiting,'transition')
 let beforeHP=hp;resumeStory()
 check(hp===beforeHP&&turn===2&&boss.move==='怨靈猛擊'&&boss.rage===4,'cancel intent')
 hurtEnemy(boss,2);hurtEnemy(boss,2);check(boss.rage===5&&boss.armor===26&&intent(boss).d===20,'first hit')
 block=8;shield=1;incoming(6,true);check(block===0&&shield===0&&hp===beforeHP-1,'pierce')
 boss.hp=29;boss.seq=0;forecast();check(boss.move===cycle[3],'execute')
 shield=500;finish();check(waiting&&boss.move===cycle[0],'stun')
 resumeStory();check(!waiting&&boss.move===cycle[1]&&turn===4,'recover')
 finish();check(boss.move===cycle[2],'third');ap=0;finish();check(ap===cap()-1&&boss.hp===49,'heal and penalty')
 boss.hp=1;boss.armor=0;hand=[{k:0}];choose(0);attack(0)
 check(box.innerText.includes('遏止了終局'),'victory speech');resumeStory()
 check(done===12,'reward after dialogue')
 start();room=5;progress=12;battle();beginLord(false);boss=enemies[0];boss.hp=90;afterHit(boss);resumeStory()
 check(boss.armor===15&&boss.rage===3,'standard')
 rage(boss);rage(boss);check(boss.rage===4&&intent(boss).d===16,'standard cap')
 for(let id=0;id<6;id++){
  enemies=[spawn(id)]
  for(let i=0;i<10;i++){turn=i+1;forecast();check(intent(enemies[0]).d>=0,'intent '+id)}
 }
 let dog=spawn(4);dog.armor=0;check([1,2,3,4].map(()=>hurtEnemy(dog,5)).join()==='3,3,3,5','stone')
 start();room=3;encounter(1);check(hp===72,'fall')
 drinkPotion(3);check(hp===52,'poison');drinkPotion(4);check(hp===72,'heal')
 encounter(2);check(box.innerText.includes('供品'),'potion')
 encounter(3);pray();check(funds===20,'coin')
 for(let j=0;j<25;j++)check(!offer().includes(12),'curse pool')
 start();check(funds===50&&deck.length===20,'cash')
 for(let a=0;a<60;a++){
  start();check(route[0].every(l=>l[0]!==4&&l[1]!==4),'early rooms')
 }
 room=1;stock=offer();funds=150;hp=40
 refreshShop();refreshShop();let last=stock;refreshShop()
 check(stock===last&&funds===110&&refreshes===2,'refresh limit')
 healShop();healShop();check(hp===65&&funds===75,'heal once')
 done=7;path=[1];awaitingStep=true;stepTo(8,0)
 check(!healed&&!refreshes,'reset store')
 room=3;let sum=stats.reduce((a,b)=>a+b);drinkPotion(0)
 check(stats.reduce((a,b)=>a+b)===sum+2,'potion +2')
 start();room=5;progress=12;battle();beginLord(false)
 check(cost(22)===2&&cost(16)===1&&cost(17)===1,'cost patch')
 give(16,0,0,11,4,6,6,2,1,7);drawPile=Array(12).fill(1);shield=200
 choose(0);choose(1);choose(2);reinforce();choose(0,3)
 check(hand.length===7&&!debt,'invalid overdraw')
 choose(0,2);draw(3);generate(1)
 check(hand.length===8&&slots()===8&&debt===20,'reserve')
 finish();check(hand.length===10&&hand.filter(c=>cone(c.k)).length===2,'cap 10')
 give(15,16,0);drawPile=Array(16).fill(1);shield=250
 boss=enemies[0];Object.assign(boss,{phase:2,seq:3,move:'未迎奇蹟的終局',hp:45,rage:4})
 choose(0);choose(0);choose(1);reinforce();buffs.cast=buffs.parry=true;ap=0;finish()
 check(!buffs.cast&&!buffs.parry&&ap===0,'stun resets temporary flags')
 check(waiting&&buffs.meditate&&buffs.cones.length===1&&!hand.length,'stun delays')
 resumeStory();check(ap===cap(),'stun no AP bonus');check(hand.length===6&&hand.slice(0,5).every(c=>c.boost)&&hand[5].temp&&hand[5].k===18,'stun restored')
 give(8);choose(0);check(hand.every(c=>c.quick)&&hand.map(c=>c.k).join()==='0,1','opening pair')
 hand=[];drawPile=Array(10).fill(1);refill()
 check(hand.length===6&&hand[5].temp&&![2,3].includes(hand[5].k)&&pay(hand[5])===1,'normal upkeep')
 check(desc(0,{k:0,boost:true}).includes('6～9'),'boosted range')
 buffs.focus=false;dog=spawn(4);dog.armor=2
 check(preview({k:0},dog)==='扣血 0～2'&&dog.armor===2&&!dog.hits,'preview stone')
 start(1);check(!deck.includes(7)&&deck.length===20&&deck.includes(10),'mage')
 start(2);room=0;battle();check(deck.length===20&&deck.includes(23)&&deck.includes(24)&&stats[0]===1,'staff')
 give(0,23,24);choose(0);attack(0);choose(0)
 check(block===5&&buffs.parry,'enchanted guard')
 incoming(5);startEffects();check(buffs.riposte===5&&damage({k:24},spawn(1),0)===6,'riposte persists')
 buffs.cast=true;check(attackBase(24)===7,'imbue')
 strike({k:24},spawn(1));check(!buffs.riposte,'spend')
 start(2,true)
 check(deck.length===23&&[25,26,27].every(k=>deck.includes(k)),'test kit')
 check(!deck.some(k=>label(k).includes('undefined')),'labels')
 for(let i=0;i<100;i++)check(!offer().includes(7),'replace old strike')
 check(prices[tier[24]]===40&&tier[27]===3,'prices')
 room=0;battle();dummy=spawn(0);dummy.hp=dummy.max=999;enemies=[dummy];forecast()
 give(27,0,24,1,24)
 choose(0);check(buffs.armed&&!available(27)&&!grave.length,'arm')
 choose(0);attack(0)
 check(pay(hand[0])===0&&pay({k:22})===1&&damage(hand[0],dummy,0)===12,'armed first')
 let apBefore=ap;choose(0);attack(0);check(ap===apBefore&&!buffs.trigger,'discount')
 choose(0);attack(0);check(pay(hand[0])===1,'once')
 startEffects();strike({k:0},dummy);check(buffs.trigger,'rearm')
 startEffects();check(!buffs.trigger,'expire discount')
 give(25,26,24);shield=0;choose(1);check(hand.length===3,'need shield')
 shield=71;choose(1);check(shield===46&&buffs.reversal===25&&!available(26),'shield cap')
 choose(0);startEffects();dummy.el='光';buffs.ritual=true
 check(!available(25)&&element(24,dummy)==='暗'&&damage(hand[0],dummy,0)===61,'weave + reversal')
 strike(hand[0],dummy);check(!buffs.weave&&!buffs.reversal&&!buffs.cast,'spend once')
 clearBuffs();fullFocus=true;buffs.meditate=true;startEffects()
 for(let k of [0,1,9,18,19]){
  check(damage({k},{el:'無'},0)===Math.round(attackBase(k)*1.5),'full focus')
  check(damage({k,boost:true},{el:'無'},0)===damage({k},{el:'無'},0),'no stacking')
 }
 check(damage({k:7},dummy,0)===1,'no melee focus')
 fullFocus=false;check(damage({k:0},dummy,0)===5,'legacy focus')
 fullFocus=true;start(1);buffs.cast=true;check(!activeEffects().includes('超度'),'contextual hint')
 console.log(n+' checks passed')
}
eval(src+'\n;('+suite.toString()+')()')
