const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function tests(){
 for(const choice of ['heal','trim','stats']){
  start(1,false,false,false,true);take();birthRemoveCard()
  for(let part of route)for(let lane of part)lane.fill(0)
  for(let r=1;r<=12;r++){
   stepTo(r,rows()[r].length===1?0:1)
   assert.equal(progress,r)
   if(r===11){
    assert.equal(room,7)
    if(choice==='heal'){hp=23;leaveRest(true);assert.equal(hp,52)}
    if(choice==='trim'){
     const old=deck.length,fees=fee()
     trimRest(deck[0]);assert.equal(deck.length,old-1);assert.equal(fee(),fees)
    }
    if(choice==='stats'){
     redistribute()
     for(let i=0;i<4;i++)redistribute(1,-1)
     assert.equal(respec[1],-3)
     for(let i=0;i<3;i++)redistribute(2,1)
     commitStats();assert.deepEqual(stats,[1,17,7,5])
    }
   }else if(room===1)completeRoom()
   else if(r===12){
    assert.equal(room,5);beginLord(false)
    enemies[0].hp=1;enemies[0].armor=0;hand=[{k:31}]
    choose(0);attack(0);if(waiting)resumeStory()
    assert(box.innerHTML.includes('通關結算'));over(true);assert(box.innerHTML.includes('靈境踏破'))
   }else {confirmSkip();take()}
   while(points)upgrade(1)
   assert.equal(done,r)
  }
 }
 start(1);room=0;progress=1;battle()
 const cards=(h,d)=>{reset();clearBuffs();actionTurn=1;ap=10;block=shield=0;grave=[];hand=h.map(k=>({k}));drawPile=d.slice()}
 cards([28],[0,13,15,12,1])
 assert.deepEqual(targetsFor(28),[2])
 choose(0);assert(box.innerHTML.includes('冥想'));pickSearch(0,1);assert.equal(ap,10)
 pickSearch(0,2);assert.equal(ap,8);assert.equal(hand[0].k,15)
 cards([29],[5,9,6]);pickSearch(0,0);assert.deepEqual(drawPile,[9,6,5]);assert.equal(ap,9)
 cards([30],[7,8,6,2,22,22]);assert.equal(targetsFor(30).length,5)
 pickSearch(0,4);assert.equal(drawPile.at(-1).due,2);draw(2)
 assert.equal(pay(hand[0]),2);actionTurn++;refill();assert.equal(pay(hand[0]),0);assert.equal(pay(hand[1]),2)
 actionTurn++;refill();assert.equal(pay(hand[0]),2)
 cards([30],[6,5,13]);pickSearch(0,0);assert.equal(shield,3);assert.deepEqual(drawPile,[5,13,6])
 cards([30],[8]);pickSearch(0,0);assert.equal(block,4)
 cards([30],[]);choose(0);assert.equal(ap,10)
 cards([30],[31]);pickSearch(0,0)
 enemies=[spawn(6)];Object.assign(enemies[0],{phase:2,seq:3,move:cycle[3],hp:55})
 shield=200;finish();assert(waiting);resumeStory();assert.equal(hand[0].quick,true)
 cards([31,32],[]);enemies=[spawn(0),spawn(1)];forecast()
 buffs.ritual=buffs.armed=true
 choose(0);attack(1);assert.equal(ap,8);assert.equal(enemies[0].hp,20);assert.equal(enemies[1].hp,13)
 assert(buffs.trigger&&enemies.every(e=>e.el==='光'))
 hand[0].boost=true;choose(0);attack(0)
 assert.equal(enemies[0].hp,6);assert.equal(enemies[1].hp,0)
 cards([31],[]);enemies=[spawn(2),spawn(3)];forecast();enemies.forEach(e=>e.hp=1)
 const oldFunds=funds;choose(0);attack(0);assert(!inFight&&funds-oldFunds<=40&&funds>oldFunds)
 console.log('Shrine, rest and spell tests passed')
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+tests.toString()+')()')
