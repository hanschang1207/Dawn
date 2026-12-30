const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function tests(){
 $('medCost').value='2';$('medScope').value='all'
 trainingMenu(true)
 assert.equal($('labGo').disabled,true)
 for(let k=0;k<defs.length;k++){
  adjustCard(k,1);assert.equal($('amount'+k).textContent,1)
  assert.equal(typeof $('labdesc'+k).textContent,'string')
 }
 adjustCard(0,1);adjustCard(0,-1);assert.equal(lab.cards.length,33)
 preset(1);assert.equal(lab.cards.length,20);assert(!lab.cards.includes(7))
 preset(2);assert(lab.cards.includes(24))
 preset(3);const list=lab.cards.slice();lab.cards=[];loadLab();assert.deepEqual(lab.cards,list)
 spar();assert.deepEqual(hand.map(c=>c.k),list.slice(0,5))
 choose(0);choose(0);attack(0);assert.equal(pay(hand[0]),0)
 choose(0);attack(0);assert.equal(meter.hits,2);assert(meter.total>0)
 assert.equal(enemies[0].hp,Infinity);assert(!foeStatus(enemies[0],false).includes('NaN'))
 const first=hp,total=meter.total
 for(let i=0;i<100;i++)finish()
 assert.equal(hp,first);assert.equal(meter.total,total);assert.equal(meter.round,0)
 assert.equal(enemies[0].hp,Infinity);assert.equal(intent(enemies[0]).d,0)
 spar();assert.equal(meter.total,0);assert.equal(turn,1)
 for(let i=0;i<7;i++){
  lab.enemy=i;lab.partner=-1;spar();assert.equal(enemies.length,1);assert.equal(enemies[0].id,i)
  const art=$('foes').innerHTML
  assert(art.includes('left:52%'))
  assert.equal(art.includes('lord.png'),i===6,'boss portrait for id '+i)
  assert.equal(art.includes('fox.png'),i<2)
  assert.equal(art.includes('spirits.png'),i>=2&&i<=5)
  if(i>=2&&i<=5)assert(art.includes('left:'+(-100*(i%2))+'%;top:'+(i>=4?-100:0)+'%'))
  if(i===6)beginLord(true)
  assert(intent(enemies[0]).text);finish();if(waiting)resumeStory()
 }
 lab.enemy=1;lab.partner=4;lab.stage=9;spar()
 assert.deepEqual(enemies.map(e=>e.id),[1,4]);assert.equal(enemies[1].max,104)
 lab.cards=[1];lab.partner=-1;lab.enemy=2;spar()
 enemies[0].hp=1;choose(0);attack(0)
 assert(!inFight&&box.innerHTML.includes('練習完成'));assert.equal(meter.total,1)
 assert.equal(done,0);assert.equal(funds,50)
 spar();hp=1;finish();assert(!inFight&&box.innerHTML.includes('倒下'))
 lab.enemy=7;lab.el='光';spar();assert.equal(enemies[0].el,'光')
 for(let i=0;i<100;i++){choose(0);attack(0);finish()}
 assert.equal(meter.hits,100);assert.equal(hp,maxHP())
 titleScreen();assert(!practice);assert.equal(deck.length,20)
 room=0;progress=1;battle();assert.equal(enemies.length,2);assert($('labMeter').hidden)
 console.log('Practice tests passed')
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+tests.toString()+')()')
