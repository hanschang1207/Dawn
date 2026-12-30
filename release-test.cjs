const assert=require('node:assert/strict')
const {document,localStorage,els,saved,setTimeout}=require('./mock-dom.cjs')()
function tests(){
 const old='dawn.practice.v1'
 const originalLab=JSON.stringify({...lab,cards:[6,1,0],stats:[2,11,5,6],enemy:9,partner:8})
 saved[old]=originalLab
 loadLab();trainingMenu()
 assert.equal(lab.enemy,7);assert.equal(lab.partner,-1);assert.deepEqual(lab.cards,[6,1,0])
 const prior=saved[labKey]
 preset(1);backup=null;presetLoaded=false;loadLab();trainingMenu()
 preset(2);restoreLab();assert.equal(JSON.stringify(lab),prior)
 for(const invalid of ['{',... [{cards:[33]},{partner:6},{partner:7}].map(bad=>JSON.stringify({...lab,...bad}))]){
  saved[labKey]=invalid;assert.equal(readLab(labKey),undefined)
 }
 saved[labKey]=prior
 staffTrial(137);staffTrial(190);assert.equal(saved[labKey],prior)
 restoreLab();assert.equal(JSON.stringify(lab),prior);assert.equal(saved[old],originalLab)
 preset(1);preset(2);preset(0);restoreLab();assert.equal(JSON.stringify(lab),prior)
 staffTrial(137);titleScreen();trainingMenu();assert.equal(saved[labKey],prior)
 const fight=(cards,enemy=7)=>{
  Object.assign(lab,{cards,enemy,partner:-1,stats:[1,10,4,5],ordered:true})
  spar();if(enemy===6)beginLord(false)
 }
 fight([30,6,6,6,6,0,1,2,3,4])
 choose(0);assert(!box.innerHTML.includes('pickSearch'));box.close();assert.equal(ap,4)
 choose(0);searchMenu(0,true)
 assert(!box.innerHTML.includes('取消'));let locked=false;box.oncancel({preventDefault(){locked=true}});assert(locked)
 pickSearch(0,4);assert.equal(ap,2);assert.equal(hand.length,4);assert.equal(drawPile.at(-1).due,2)
 fight([9,6],3);enemies[0].move='揚塵';choose(1);finish();assert.equal(ap,4)
 fight([9,6]);choose(1);mode='end';choose(0);finish();assert.equal(ap,5)
 fight([16,1]);choose(0);assert.equal(mode,'play');assert.equal(ap,4)
 fight([16,0]);choose(0);reinforce();assert.equal(ap,4);assert.equal(mode,'forge')
 fight([4]);choose(0);assert(box.innerHTML.includes('抽取 0 張'));assert.equal(ap,4)
 box.close();choose(0,undefined,true);assert.equal(ap,3)
 fight([5,0]);choose(0);assert(box.innerHTML.includes('仍可強化'));box.close();choose(0,undefined,true);assert.equal(mode,'boost')
 fight([4,29,1,2,7,5,6,4]);choose(0);choose(0);assert(box.innerHTML.includes('本回合 2 AP'));box.close()
 fight([11,6,6,6,6,31],2);hand[0].quick=true;choose(0);assert(box.innerHTML.includes('消耗 0 AP'))
 hp=1;stats[1]=40;choose(0,1);assert.equal(ap,4);choose(4);attack(0);assert(!inFight&&hp===1)
 fight([11,6,6,6,6,31],6);hp=1;stats[1]=40;enemies[0].hp=100;choose(0,1);choose(4);attack(0);resumeStory();assert(!inFight&&hp===0);assert(box.innerHTML.includes('黎可倒下了')&&!waiting)
 fight([0],6);const e=enemies[0];Object.assign(e,{phase:2,hp:86,move:cycle[2]});assert(intent(e).text.includes('回復 4'))
 fight([0],5);enemies[0].move='災厄降臨';assert(intent(enemies[0]).text.includes('依結算時'))
 start(1);room=0;progress=1;battle();assert($('skipBtn').hidden);confirmSkip();assert(inFight&&skips===0)
 enemies=[spawn(0),spawn(1)];forecast();enemies[0].hp=1;hand=[{k:1}];choose(0);attack(0);assert(logs.some(s=>s.includes('−1 · 溢出')))
 start(1,false,false,false,true);room=0;progress=1;battle();assert(!$('skipBtn').hidden);confirmSkip();assert.equal(skips,1)
 console.log('0.7.3 regression checks passed')
}
eval(require('fs').readFileSync(__dirname+'/battle.js','utf8')+'\n;('+tests.toString()+')()')
