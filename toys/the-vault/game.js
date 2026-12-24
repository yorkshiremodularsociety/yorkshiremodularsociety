'use strict';
const $=id=>document.getElementById(id),pick=a=>a[Math.floor(Math.random()*a.length)],N=6;
const roles={
 blade:{name:'Oscillator',c:'#dfa89d',ink:'#663d35',path:'M3 16Q6 4 10 16T18 16T26 16L29 16'},
 ward:{name:'Filter',c:'#aabfcd',ink:'#344b5a',path:'M4 6v21h25M6 10h10q4 0 6 7l5 9'},
 rune:{name:'Envelope',c:'#c9b8e4',ink:'#554365',path:'M3 26 9 5l7 11h7l6 10M3 29h26'},
 lantern:{name:'Modulator',c:'#e2d2a0',ink:'#635025',path:'M3 16Q8 4 13 16T23 16 29 16M5 26 27 6M24 6h3v4'},
 key:{name:'Patcher',c:'#a7d9cf',ink:'#28584e',path:'M5 5h7v7H5ZM20 20h7v7h-7ZM9 12v7q0 5 5 5h6'},
 echo:{name:'Sampler',c:'#b0d7ad',ink:'#365c38',path:'M3 6h26v20H3ZM6 16h3v-6h4v12h4v-8h4v4h5'},
 res:{name:'Resonator',c:'#d2b3c4',ink:'#624355',path:'M3 16Q6 2 9 16T15 16T21 16T27 16M3 26h26'},
 vca:{name:'VCA',c:'#c8c29e',ink:'#5e5832',path:'M4 5v22l23-11ZM9 16h11M17 13l3 3-3 3'},
 wait:{name:'Delay',c:'#a4c4c8',ink:'#37575a',path:'M4 11a4 4 0 1 0 0-.1M12 18a3.5 3.5 0 1 0 0-.1M21 25a3 3 0 1 0 0-.1M7 13l5 4m6 4 4 3'},
};
const feedbackPath='M6 15a10 10 0 1 1 4 9M6 15V6m0 9h9M12 13l4 7 4-7 4 7';
const threats={
 fang:{name:'Hush',role:'blade',c:roles.blade.c,ink:roles.blade.ink,desc:'Oscillator',path:'M4 16h24M6 13v6m20-6v6M13 10l6 12M13 22l6-12'},
 stone:{name:'Noise',role:'ward',c:roles.ward.c,ink:roles.ward.ink,desc:'Filter',path:'M3 17 6 7 9 26 12 11 15 21 18 4 21 28 24 9 29 16'},
 veil:{name:'Drone',role:'rune',c:roles.rune.c,ink:roles.rune.ink,desc:'Envelope',path:'M3 10Q9 4 16 10T29 10M3 16Q9 10 16 16T29 16M3 22Q9 16 16 22T29 22'},
 rift:{name:'The Feedback',role:'dragon',c:'#dfab88',ink:'#5e3824',desc:'3 different modules',path:feedbackPath},
 omen:{name:'Feedback omen',role:'dragon',c:'#b49b83',ink:'#5e3824',desc:'Feeds the loop',path:feedbackPath},
 cache:{name:'Relic',role:'key',c:roles.key.c,ink:roles.key.ink,desc:'Patcher',path:'M6 6h20v20H6ZM10 10h4v4h-4Zm8 8h4v4h-4ZM14 12h6v6'},
 spring:{name:'Charge',role:'echo',c:roles.echo.c,ink:roles.echo.ink,desc:'Restore a module',path:'M10 4h12v4h4v20H6V8h4ZM18 10l-6 7h6l-3 9'},
};
const mats={
 quartz:{name:'Balanced',cost:0,c:'#cfd4de',tier:1,sides:6,deck:['blade','ward','rune','lantern','key','echo'],desc:'One of each starter module.'},
 moss:{name:'Recovery',cost:4,c:'#a8ccad',tier:2,sides:8,deck:['blade','ward','ward','rune','echo','echo','key','lantern'],desc:'2 Filters, 2 Samplers.'},
 ember:{name:'Oscillation',cost:8,c:'#e7a48e',tier:2,sides:8,deck:['blade','blade','blade','ward','rune','key','lantern','lantern'],desc:'3 Oscillators, 2 Modulators.'},
 opal:{name:'Contour',cost:10,c:'#b8ccff',tier:3,sides:10,deck:['rune','rune','rune','rune','ward','key','key','lantern','lantern','echo'],desc:'4 Envelopes, 2 Patchers, 2 Modulators.'},
 obsidian:{name:'Spectral',cost:15,c:'#c0afd9',tier:4,sides:12,deck:['ward','ward','ward','ward','blade','blade','rune','rune','lantern','lantern','key','echo'],desc:'4 Filters, 2 Oscillators, 2 Envelopes.'},
 aether:{name:'Modulation',cost:24,c:'#e1d8af',tier:5,sides:20,deck:['lantern','lantern','lantern','lantern','lantern','lantern','lantern','lantern','key','key','key','key','echo','echo','echo','blade','blade','ward','ward','rune'],desc:'8 Modulators, 4 Patchers.'},
 resonance:{name:'Resonance',cost:5,level:2,c:'#d2b3c4',tier:2,sides:8,deck:['res','res','blade','ward','rune','lantern','key','echo'],desc:'2 Resonators. Sweep all Hush or Drone.'},
 amplifier:{name:'Amplification',cost:9,level:4,c:'#c8c29e',tier:3,sides:10,deck:['vca','vca','ward','ward','rune','blade','lantern','key','echo','echo'],desc:'2 VCAs. Sweep all Noise or Drone.'},
 delayline:{name:'Delay line',cost:12,level:5,c:'#a4c4c8',tier:4,sides:12,deck:['wait','wait','wait','echo','echo','blade','ward','rune','lantern','lantern','key','key'],desc:'3 Delays. Recall two spent modules.'}
};
const sets={
 metallic:{name:'Metallic',light:'#b3b9c1',mid:'#7b818b',dark:'#414650',edge:'#282f39',shine:'#d9dde0',ink:'#181d26',label:'Brushed titanium'},
 stone:{name:'Stone',light:'#e3ded0',mid:'#ccc5b4',dark:'#9d968a',edge:'#777166',shine:'#fffae9',ink:'#322f2a',label:'Weathered ivory'},
 glass:{name:'Glass',light:'#c3e9ee',mid:'#689aa9',dark:'#27454f',edge:'#15303a',shine:'#e4ffff',ink:'#e9f9f6',label:'Smoky sea glass'},
 amethyst:{name:'Amethyst',light:'#cfb3e0',mid:'#977da9',dark:'#4c355d',edge:'#30223d',shine:'#e8d2f9',ink:'#efe4f6',label:'Polished violet crystal'},
 holo:{name:'Holographic',light:'#ccf6ed',mid:'#c8b0e8',dark:'#8caad7',edge:'#6459a0',shine:'#fff0c3',ink:'#302a55',label:'Reach depth 5'},
 neon:{name:'Neon',light:'#344743',mid:'#142b29',dark:'#071c19',edge:'#03100e',shine:'#4dfcac',ink:'#9dffb6',label:'Defeat the Feedback'},
 copper:{name:'Patina',light:'#dfb98a',mid:'#976b43',dark:'#4d392d',edge:'#2b2923',shine:'#e6d1a2',ink:'#212622',label:'Level 6'},
 onyx:{name:'Onyx',light:'#827c84',mid:'#39343e',dark:'#17171d',edge:'#08090d',shine:'#ded8e8',ink:'#dad6e0',label:'Level 7'}
};
Object.assign(sets,{
 moonstone:{name:'Moonstone',light:'#d5e4ed',mid:'#a0b4cf',dark:'#667388',shine:'#f5f9fd',ink:'#3d4a59',label:'Level 3',level:3},
 meteorite:{name:'Meteorite',light:'#aeb4ba',mid:'#565c62',dark:'#202329',shine:'#c5ccd7',ink:'#e8ded1',label:'Level 5',level:5},
 ember:{name:'Ember',light:'#dd8050',mid:'#4b2417',dark:'#100907',shine:'#ff8e3c',ink:'#f7c48a',label:'Clear depth 6',depth:6},
 abyss:{name:'Abyss',light:'#7b9fce',mid:'#25314c',dark:'#050919',shine:'#b0d2ff',ink:'#daeaff',label:'Clear depth 9',depth:9},
 glowbug:{name:'Glowbug',light:'#60b889',mid:'#154b36',dark:'#081a11',shine:'#d1ff8b',ink:'#d5ffc3',label:'Level 8',level:8},
 liquid:{name:'Liquid Core',light:'#c3c5f4',mid:'#527b9b',dark:'#202947',shine:'#d5fff1',ink:'#f0f1ff',label:'Level 10',level:10}
});
const effectPacks={
 space:{name:'Natural',label:'Original room acoustics',colour:'#9aa8aa'},
 spring:{name:'Spring',label:'Level 2',level:2,colour:'#d0b179'},
 tape:{name:'Tape Echo',label:'Level 4',level:4,colour:'#ba8c71'},
 shimmer:{name:'Shimmer',label:'Clear depth 6',depth:6,colour:'#bcaeee'}
};
const residuals={
 dissolve:{name:'Dissolve',label:'Original',colour:'#c5bab0'},
 dust:{name:'Dust',label:'Level 2',level:2,colour:'#c9bdac'},
 ember:{name:'Embers',label:'Level 3',level:3,colour:'#ffa459'},
 phosphor:{name:'Phosphor',label:'Clear depth 4',depth:4,colour:'#bcf7a7'},
 spectral:{name:'Spectral',label:'Clear depth 7',depth:7,colour:'#d0b6ff'}
};
const rackLights={
 smokey:{name:'Smokey',label:'Original',colour:'#b9a07f'},
 candle:{name:'Candlelight',label:'Level 2',level:2,colour:'#ffc483'},
 ultraviolet:{name:'Ultraviolet',label:'Level 4',level:4,colour:'#a18aff'},
 crimson:{name:'Deep Red',label:'Defeat the Feedback',feedback:1,colour:'#df575c'},
 biolume:{name:'Bioluminescence',label:'Level 6',level:6,colour:'#71e7a7'}
};
const rewardCategories={dice:sets,fx:effectPacks,traces:residuals,rack:rackLights};
const rewardLabels={dice:'Dice',fx:'FX',traces:'Traces',rack:'Rack'};
const rewardSelected={dice:'set',fx:'fxPack',traces:'trace',rack:'rackTheme'};
const dungeonSet={light:'#5c555f',mid:'#352f38',dark:'#17141c',edge:'#0b0910',shine:'#938593',ink:'#dfe0e4'};
const realmNames=['THE OUTER VAULT','THE SUNKEN HALL','THE VEIL','THE QUIET BELOW','THE DEEP'];
const routes={
 outer:{name:'The Outer Vault',level:1,extra:0,bonus:0,desc:'The original passage.'},
 resonant:{name:'The Resonant Hall',level:3,extra:1,bonus:1,desc:'+1 dungeon die · +1 echo per cleared chamber'},
 self:{name:'Self-oscillation',level:5,extra:2,bonus:2,desc:'+2 dungeon dice · +2 echoes per cleared chamber'}
};
const milestones=[
 {level:2,name:'Resonator',desc:'Resonance D8'},
 {level:3,name:'The Resonant Hall',desc:'A deeper route'},
 {level:4,name:'VCA',desc:'Amplification D10'},
 {level:5,name:'Delay + Self-oscillation',desc:'Delay line D12 and a new route'},
 {level:6,name:'Patina',desc:'Dice finish'},
 {level:7,name:'Onyx',desc:'Dice finish'}
];
const thresholds=[0,18,45,85,140,210,300];
function levelAt(xp){let l=1;while(l<100&&xp>=threshold(l+1))l++;return l}
function threshold(l){if(l<=thresholds.length)return thresholds[l-1]||0;let k=l-7;return 300+100*k+15*k*(k-1)}
const level=()=>levelAt(p.xp);
const fresh=()=>({bank:0,best:0,loadout:Array(N).fill('quartz'),owned:Array.from({length:N},()=>['quartz']),xp:0,runs:0,cleared:0,fx:true,route:'outer',run:null,last:'',lastSummary:null,track:0,set:'metallic',fxPack:'space',trace:'dissolve',rackTheme:'smokey',seenFinishes:[],seenRewards:[],earnedRewards:null,dragons:0});
let p=fresh(),selected=new Set(),restoreTarget=null,focusedThreat=null,withdrawArmed=false,busy=false,entered=false,forgeIndex=0,musicOn=false,musicTouched=false;
function load(){try{const raw=localStorage.getItem('yms-vault-party-v1');let d=JSON.parse(raw);if(d&&d.loadout?.length===N&&d.loadout.every(t=>mats[t])&&Number.isFinite(d.bank)){p={...fresh(),...d};if(!Number.isFinite(d.xp))p.xp=Math.max(0,Math.min(160,(d.best||0)*6+(d.dragons||0)*12));return}
const old=JSON.parse(localStorage.getItem('yms-vault-depth-v1'));if(old&&Array.isArray(old.loadout)){p.bank=Math.max(0,Number(old.bank)||0)+(old.run?.phase==='cleared'?Math.max(0,Number(old.run.found)||0):0);p.best=Math.max(0,Number(old.best)||0);p.track=Number(old.track)||0;p.loadout=Array.from({length:N},(_,i)=>mats[old.loadout[i]]?old.loadout[i]:'quartz');p.xp=p.best*6;}}catch(_){}}
function save(){try{localStorage.setItem('yms-vault-party-v1',JSON.stringify(p))}catch(_){}}
load();if(!sets[p.set])p.set='metallic';if(!Array.isArray(p.seenFinishes))p.seenFinishes=[];
p.xp=Math.max(0,Math.floor(Number(p.xp)||0));p.runs=Math.max(0,Number(p.runs)||0);p.cleared=Math.max(0,Number(p.cleared)||0);
p.owned=Array.from({length:N},(_,i)=>[...new Set(['quartz',p.loadout[i],...(Array.isArray(p.owned?.[i])?p.owned[i].filter(k=>mats[k]):[])])]);
if(!routes[p.route]||routes[p.route].level>level())p.route='outer';
if(!Array.isArray(p.seenRewards))p.seenRewards=[];
p.seenRewards=[...new Set([...p.seenRewards,...p.seenFinishes.map(k=>'dice:'+k)])];
for(const [cat,field] of Object.entries(rewardSelected))if(!rewardCategories[cat][p[field]]||!rewardUnlocked(cat,p[field]))p[field]=Object.keys(rewardCategories[cat])[0];
if(!Array.isArray(p.earnedRewards))p.earnedRewards=rewardIds(true);
if(p.run){p.run.omen=p.run.omen||0;p.run.route=routes[p.run.route]?p.run.route:'outer';p.run.floors=Math.max(0,Number(p.run.floors??(p.run.depth-1+(p.run.bonus?1:0)))||0);p.run.feedback=Math.max(0,Number(p.run.feedback)||0);}
save();
// Every throw gets its own resting pose; it belongs to the saved die, not its UI slot.
function randomPose(){return {x:Math.random()*2-1,y:Math.random()*2-1,angle:(Math.random()*2-1)*58,scale:.95+Math.random()*.10}}
function poseFor(d){return d.pose||(d.pose=randomPose())}
if(p.run){p.run.party.forEach(poseFor);p.run.dungeon.forEach(poseFor);save()}
function rollParty(material){return {material,role:pick(mats[material].deck),spent:false,pose:randomPose()}}
function rollDungeon(r){let n=Math.min(7,3+(routes[r.route]?.extra||0)+Math.floor((r.depth-1)/2)),pool=['fang','stone','veil','cache','spring','rift'];let ds=[];for(let i=0;i<n;i++){let kind=pick(pool);if(kind==='rift'){r.omen++;if(r.omen===3){r.omen=0;ds.push({kind:'rift',resolved:false})}else ds.push({kind:'omen',resolved:true})}else ds.push({kind,resolved:false})}return ds.map(d=>({...d,pose:randomPose()}))}
function newRun(){let r={depth:1,found:0,floors:0,feedback:0,earnings:{creatures:0,relics:0,feedback:0,chambers:0},discoveries:[],route:p.route,party:p.loadout.map(rollParty),dungeon:[],omen:0,bonus:false,log:''};r.dungeon=rollDungeon(r);return r}
function isThreat(d){return !['cache','spring','omen'].includes(d.kind)}
function normalThreats(){return p.run?.dungeon.filter(x=>isThreat(x)&&x.kind!=='rift'&&!x.resolved).length||0}
function unresolved(){return p.run?.dungeon.filter(x=>isThreat(x)&&!x.resolved).length||0}
function ready(){return !!p.run&&unresolved()===0}
function available(){return p.run?.party.filter(x=>!x.spent).length||0}
function spentCount(){return p.run?.party.filter(x=>x.spent).length||0}
function earnings(r,key,amount){if(!r.earnings)r.earnings={creatures:0,relics:0,feedback:0,chambers:0};r.earnings[key]=(r.earnings[key]||0)+amount}
function discover(r,name){r.discoveries||=[];if(!r.discoveries.includes(name))r.discoveries.push(name)}
function awardFloor(){if(p.run&&ready()&&!p.run.bonus){let r=p.run;r.bonus=true;r.floors=(r.floors||0)+1;let reward=1+Math.floor(r.depth/2)+(routes[r.route]?.bonus||0);r.found+=reward;earnings(r,'chambers',reward);p.best=Math.max(p.best,r.depth);r.log=r.log?r.log+' · clear':'Clear';if(r.depth===5&&p.best===5&&!p.holoNotice){p.holoNotice=true;discover(r,'Holographic dice');r.log+=' · Holographic set unlocked'}}}
const selectedParty=()=>[...selected].filter(i=>!p.run.party[i].spent);
function canSweep(role,kind){return role===threats[kind].role&&['fang','stone','veil','cache'].includes(kind)||(role==='res'&&['fang','veil'].includes(kind))||(role==='vca'&&['stone','veil'].includes(kind))}
function spendFor(kind){if(!p.run)return null;let ids=selectedParty();if(!ids.length)return null;if(kind==='rift'){if(normalThreats()||ids.length!==3||new Set(ids.map(i=>p.run.party[i].role)).size!==3)return null;return ids}
let match=ids.find(i=>canSweep(p.run.party[i].role,kind));if(match!==undefined)return[match];let wild=ids.find(i=>isThreat({kind})&&p.run.party[i].role==='lantern');if(wild!==undefined)return[wild];return ids.length>=2?ids.slice(0,2):null}
function atmosphereTone(depth){const d=Math.max(1,Math.floor(Number(depth)||1));return String(d<=8?d:7+(d-7)%4)}
function directMatch(role,kind){return canSweep(role,kind)||(role==='lantern'&&isThreat({kind})&&kind!=='rift')}
function helpfulColour(d,i){
 if(!p.run||busy||d.spent)return null;
 const r=p.run,focus=focusedThreat===null?null:r.dungeon[focusedThreat];
 const eligible=r.dungeon.filter(t=>!t.resolved&&(t.kind==='rift'?!normalThreats():isThreat(t)||ready()&&t.kind==='cache'));
 if(focus&&!focus.resolved){
  if(!eligible.includes(focus))return null;
  if(focus.kind==='rift'){
   // A third distinct module is a real match. Don't light every potential combination.
   const chosen=selectedParty().filter(j=>j!==i);
   return chosen.length===2&&new Set(chosen.map(j=>r.party[j].role)).size===2&&!chosen.some(j=>r.party[j].role===d.role)?threats.rift.c:null;
  }
  return directMatch(d.role,focus.kind)?threats[focus.kind].c:null;
 }
 // Once modules are selected, the clearable *targets* provide the feedback.
 // Never blanket-highlight a party just because arbitrary pairs can be spent.
 if(selected.size)return null;
 const target=eligible.find(t=>directMatch(d.role,t.kind));
 return target?threats[target.kind].c:null;
}
function addAura(b,colour){if(!colour)return;b.classList.add('invited');b.style.setProperty('--call-colour',colour);const aura=document.createElement('span');aura.className='call-aura';aura.setAttribute('aria-hidden','true');b.querySelector('.cube').append(aura)}
function glyph(path){return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'"/></svg>'}
let serial=0;
function rngFor(seed){let a=(seed+1)*2654435761>>>0;return ()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)/4294967296}}
function placeDie(b,i,camp,dungeon=false,d=null){
 const rnd=rngFor(43+i*13),pose=camp?{x:rnd()*2-1,y:rnd()*2-1,angle:(rnd()-.5)*49,scale:.94+rnd()*.12}:poseFor(d);
 b.style.setProperty('--rest',pose.angle.toFixed(2)+'deg');
 b.style.setProperty('--drift-x',(pose.x*(camp?10:20)).toFixed(2)+'px');
 b.style.setProperty('--drift-y',(pose.y*(camp?8:dungeon&&p.run.dungeon.length<=3?30:17)).toFixed(2)+'px');
 b.style.setProperty('--size-offset',pose.scale.toFixed(4));
}
const dieFaceGeometry={"6-0":{"x":50.0,"y":60.22,"size":39},"8-0":{"x":50.0,"y":61.56,"size":32.53},"10-0":{"x":52.06,"y":60.92,"size":29.31},"12-0":{"x":50.0,"y":62.94,"size":31.82},"20-0":{"x":50.0,"y":63.22,"size":23},"6-1":{"x":50.0,"y":60.03,"size":39},"8-1":{"x":50.0,"y":61.27,"size":31.81},"10-1":{"x":52.36,"y":60.89,"size":25.74},"12-1":{"x":50.0,"y":62.95,"size":31.78},"20-1":{"x":50.0,"y":63.1,"size":23}};
const dieColumns=[6,8,10,12,20],dieRows=['metallic','stone','glass','amethyst','holo','neon','copper','onyx','dungeon'];
const extraRows=['moonstone','meteorite','ember','abyss','glowbug','liquid'];
const extraFaceClip={"6-0":"polygon(26.8% 31.5%,61.8% 21.2%,73.2% 52.9%,73.2% 68.5%,38.2% 78.8%,26.8% 47.1%)","8-0":"polygon(21.2% 35.7%,69.7% 21.4%,78.8% 64.3%,30.3% 78.6%)","10-0":"polygon(24.8% 33.1%,38.1% 27.3%,75.0% 21.2%,75.2% 66.9%,61.9% 72.7%,25.0% 78.8%)","12-0":"polygon(21.2% 52.3%,26.7% 32.4%,41.1% 27.5%,58.9% 22.9%,73.3% 37.0%,78.8% 47.7%,73.3% 67.6%,58.9% 72.5%,41.1% 77.1%,26.7% 63.0%)","20-0":"polygon(21.2% 46.8%,40.9% 22.3%,62.2% 27.7%,69.7% 32.6%,78.8% 53.2%,59.1% 77.7%,37.8% 72.3%,30.3% 67.4%)","6-1":"polygon(26.7% 51.8%,39.6% 21.2%,73.3% 33.0%,73.3% 48.2%,60.4% 78.8%,26.7% 67.0%)","8-1":"polygon(21.7% 62.6%,32.0% 21.2%,78.3% 37.4%,68.0% 78.8%)","10-1":"polygon(21.2% 58.9%,41.8% 25.5%,57.1% 29.1%,78.8% 41.1%,58.2% 74.5%,42.9% 70.9%)","12-1":"polygon(21.2% 46.3%,27.6% 35.9%,42.5% 22.5%,60.3% 28.0%,74.1% 33.5%,78.8% 53.7%,72.4% 64.1%,57.5% 77.5%,39.7% 72.0%,25.9% 66.5%)","20-1":"polygon(21.2% 51.8%,31.7% 31.8%,38.7% 27.4%,60.4% 23.0%,78.8% 48.2%,68.3% 68.2%,61.3% 72.6%,39.6% 77.0%)"};
function cubeEl(role,path,mat,skinName=null,side=null,seed=1){
 const box=document.createElement('span'),sides=side||mat?.sides||6,finish=skinName||(mat?p.set:'dungeon'),skin=sets[finish]||dungeonSet,variant=seed%2,face=dieFaceGeometry[sides+'-'+variant]||dieFaceGeometry['6-0'],col=variant*5+Math.max(0,dieColumns.indexOf(sides)),extra=extraRows.includes(finish),row=extra?extraRows.indexOf(finish):Math.max(0,dieRows.indexOf(finish));
 box.className='cube cube-d'+sides;box.dataset.finish=finish;
 box.style.setProperty('--ink',mat?skin.ink:role.c);
 box.style.setProperty('--roll-light',skin.light);box.style.setProperty('--roll-mid',skin.mid);box.style.setProperty('--roll-dark',skin.dark);box.style.setProperty('--roll-shine',skin.shine);
 if(finish==='neon')box.classList.add('neon');if(finish==='holo')box.classList.add('holo');
 box.style.setProperty('--face-left',(face.x-face.size/2)+'%');box.style.setProperty('--face-top',(face.y-face.size/2)+'%');box.style.setProperty('--face-size',face.size+'%');box.style.setProperty('--face-angle',variant?'12deg':'-12deg');
 const art=document.createElement('span');art.className='die-form';art.style.backgroundPosition=(col/9*100)+'% '+(row*(extra?20:12.5))+'%';if(extra)art.classList.add('extra-atlas');art.setAttribute('aria-hidden','true');
 const g=document.createElement('span');g.className='glyph';g.innerHTML=glyph(path);
 box.append(art);
 if(finish==='glowbug'||finish==='liquid'){const core=document.createElement('span');core.className='core-movement core-'+finish;core.style.clipPath=extraFaceClip[sides+'-'+variant]||'inset(18% round 16%)';core.setAttribute('aria-hidden','true');if(finish==='glowbug'){for(let j=0;j<4;j++){let dot=document.createElement('i');dot.style.setProperty('--dot-index',j);core.append(dot)}}else{core.append(document.createElement('i'))}box.append(core)}
 box.append(g);return box;
}
function style(el,role,mat){el.style.setProperty('--glyph',role.c);el.style.setProperty('--rim',mat?.c||role.c)}
function canUpgrade(i){return Object.entries(mats).some(([key,m])=>key!==p.loadout[i]&&!p.owned[i].includes(key)&&level()>=(m.level||1)&&p.bank>=m.cost)}
function deckBar(mat){return '<div class="face-map" aria-label="'+Object.entries(roles).map(([k,r])=>{let n=mat.deck.filter(x=>x===k).length;return n?n+' '+r.name:''}).filter(Boolean).join(', ')+'">'+mat.deck.map(k=>'<i title="'+roles[k].name+'" style="--face-colour:'+roles[k].c+'">'+glyph(roles[k].path)+'</i>').join('')+'</div>'}
function partyDie(d,i,camp){let mat=mats[d.material],role=camp?{name:mat.name,c:mat.c,path:'M16 4 27 10v12l-11 6-11-6V10Z M16 4v24M5 10l11 6 11-6'}:roles[d.role];let b=document.createElement('button');b.className='die tier'+mat.tier+(selected.has(i)?' chosen':'')+(d.spent?' spent':'');if(d.spent&&restoreTarget!==null)b.classList.add('recover');style(b,role,mat);placeDie(b,i,camp,false,d);b.append(cubeEl(role,role.path,mat,null,null,1+i));let name=document.createElement('span');name.className='name';name.textContent=camp?'D'+mat.sides:role.name;b.append(name);if(camp){let s=document.createElement('span');s.className='material-name';s.textContent=mat.name;b.append(s)}
b.setAttribute('aria-label',camp?'Patch slot '+(i+1)+', '+mat.name+' die':role.name+' module '+(i+1)+(d.spent?', exhausted':''));if(!camp)b.setAttribute('aria-pressed',String(selected.has(i)));
b.disabled=busy||(!camp&&d.spent&&restoreTarget===null&&!canRecallSelected());
if(camp&&canUpgrade(i)){b.classList.add('upgrade-ready');b.setAttribute('aria-label',b.getAttribute('aria-label')+', upgrade available')}
if(!camp)addAura(b,d.spent&&(restoreTarget!==null||canRecallSelected())?roles.echo.c:helpfulColour(d,i));b.onclick=()=>camp?showForge(i):partyTap(i);return b}
function canRecallSelected(){return !!p.run&&selectedParty().length===1&&p.run.party[selectedParty()[0]].role==='echo'||!!p.run&&selectedParty().length===1&&p.run.party[selectedParty()[0]].role==='wait'}
function dungeonDie(d,i){let role=threats[d.kind],b=document.createElement('button');b.className='die dungeon'+(d.resolved?' resolved':'')+(d.kind==='omen'?' omen':'');style(b,role,null);placeDie(b,i,false,true,d);b.append(cubeEl(role,role.path,null,null,null,20+i+(p.run?.depth||1)*7));let name=document.createElement('span');name.className='name';name.textContent=role.name;b.append(name);let small=document.createElement('span');small.className='material-name';small.textContent=d.kind==='omen'?'to loop':d.resolved?'resolved':role.desc;b.append(small);b.disabled=busy||d.resolved;
let can=!busy&&!d.resolved&&((isThreat(d)&&spendFor(d.kind))||(!isThreat(d)&&ready()&&(d.kind==='spring'&&spentCount()||d.kind==='cache'&&spendFor('cache'))));if(can){b.classList.add('target');addAura(b,role.c)}if(restoreTarget===i)b.classList.add('chosen');
if(!d.resolved&&focusedThreat===i)b.classList.add('focused');
b.setAttribute('aria-label',role.name+' dungeon die '+(i+1)+(d.resolved?', resolved':', '+role.desc));b.onclick=()=>dungeonTap(i);return b}
function renderDice(){const camp=!p.run,party=camp?p.loadout.map(material=>({material,spent:false})):p.run.party;$('partyDice').replaceChildren(...party.map((d,i)=>partyDie(d,i,camp)));if(p.run)$('dungeonDice').replaceChildren(...p.run.dungeon.map(dungeonDie));else $('dungeonDice').replaceChildren()}
function btn(id,label,sub='',disabled=false,hide=false){let b=$(id);b.hidden=hide;b.disabled=disabled;b.replaceChildren(document.createTextNode(label));if(sub){let s=document.createElement('small');s.textContent=sub;b.append(s)}}
function renderActions(){let r=p.run,camp=!r;$('bank').textContent=p.bank;$('foundStat').hidden=camp;$('found').textContent=r?.found||0;$('depth').textContent=camp?(p.best?String(p.best).padStart(2,'0'):'—'):String(r.depth).padStart(2,'0');$('depthLabel').textContent='';$('lairStat').hidden=camp||(!(r.omen||0)&&!r.dungeon.some(x=>x.kind==='rift'&&!x.resolved));$('lair').textContent=r?.dungeon.some(x=>x.kind==='rift'&&!x.resolved)?'AWAKE':(r?.omen||0)+'/3';$('setsBtn').hidden=!camp;$('inspectBtn').hidden=!camp;$('setsBtn').textContent='COLLECTION';$('setsBtn').classList.toggle('new-finish',newFinishes().length>0);$('setsBtn').setAttribute('aria-label',newFinishes().length?'Collection, new cosmetics unlocked':'Open collection');if(document.body)document.body.dataset.rackTheme=p.rackTheme;
$('safeRoom').hidden=!camp;$('dungeon').hidden=camp;if(r)$('vaultAtmosphere').dataset.tone=atmosphereTone(r.depth);
$('deckLabel').textContent=camp?'Slots':'Modules';$('deckDetail').textContent='';$('note').textContent=camp?(p.last||''):r.log;
if(camp){$('hint').textContent='';btn('primary','DESCEND','',busy);btn('secondary','','',true,true);return}
let remaining=unresolved(),done=remaining===0;$('realm').textContent=realmNames[Math.min(4,Math.floor((r.depth-1)/3))];$('roomTitle').textContent=done?'Clear':routes[r.route]?.name||'The deep';$('roomHint').hidden=true;
if(restoreTarget!==null)$('hint').textContent='Restore a module';
else if(canRecallSelected()&&spentCount())$('hint').textContent='Recall a module';
else if(selectedParty().length)$('hint').textContent='';
else if(done)$('hint').textContent='';
else $('hint').textContent='';
btn('primary','DEEPER','',busy||!done||available()===0);
btn('secondary',done?'RETURN':withdrawArmed?'LEAVE '+r.found+' ECHOES':'WITHDRAW','',busy);
}
function sweepGroups(){
 if(!p.run||busy||!selected.size)return [];
 const groups=[];
 for(const kind of ['fang','stone','veil','cache']){
  if(kind==='cache'&&!ready())continue;
  const cost=spendFor(kind);
  if(!cost||cost.length!==1||!canSweep(p.run.party[cost[0]].role,kind))continue;
  const ids=p.run.dungeon.map((d,i)=>d.kind===kind&&!d.resolved?i:-1).filter(i=>i>=0);
  if(ids.length>1)groups.push({kind,ids});
 }
 return groups;
}
function renderSweepLinks(){
 const svg=$('sweepLinks');svg.replaceChildren();
 const groups=sweepGroups(),host=$('dungeon'),dice=[...$('dungeonDice').children];for(const el of dice)el.classList.remove('sweep-target');
 if(!groups.length||host.hidden)return;
 const bounds=host.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
 svg.setAttribute('viewBox','0 0 '+bounds.width+' '+bounds.height);
 for(const group of groups){
  const pts=group.ids.map(i=>{const die=dice[i];die.classList.add('sweep-target');let b=die.querySelector('.cube').getBoundingClientRect();return{x:b.left+b.width/2-bounds.left,y:b.top+b.height/2-bounds.top}}).sort((a,b)=>a.x-b.x);
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M '+a.x+' '+a.y+' Q '+(a.x+b.x)/2+' '+(Math.min(a.y,b.y)-16)+' '+b.x+' '+b.y);p.setAttribute('stroke',threats[group.kind].c);p.setAttribute('fill','none');p.classList.add('sweep-link');svg.append(p)}
 }
}
function render(){renderDice();renderActions();renderSweepLinks();updateProgress();syncScore()}
function animate(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function partyTap(i){let r=p.run,d=r?.party[i];if(!r||busy||!d)return;if(withdrawArmed){withdrawArmed=false;renderActions()}
if(d.spent&&(restoreTarget!==null||canRecallSelected())){
 if(restoreTarget!==null){r.dungeon[restoreTarget].resolved=true;r.log='Module restored';restoreTarget=null;}else{let e=selectedParty()[0],double=r.party[e].role==='wait';let second=double?r.party.findIndex((x,j)=>x.spent&&j!==i&&j!==e):-1;r.party[e].spent=true;if(second>=0)r.party[second]={...rollParty(r.party[second].material),pose:poseFor(r.party[second])};r.log=second>=0?'Two modules recalled':'Module recalled';}
 r.party[i]={...rollParty(d.material),pose:poseFor(d)};recoverySound();selected.clear();save();render();return;}
if(d.spent)return;restoreTarget=null;if(selected.has(i))selected.delete(i);else{if(selected.size>=3)selected.delete([...selected][0]);selected.add(i)}render()}
async function dungeonTap(i){let r=p.run,d=r?.dungeon[i];if(!r||busy||!d||d.resolved)return;if(withdrawArmed){withdrawArmed=false;renderActions()}if(d.kind==='rift'&&normalThreats()){r.log='Clear the creatures first';renderActions();return}if(!isThreat(d)&&!ready()){r.log='Creatures first';renderActions();return}
if(d.kind==='spring'){if(!spentCount()){r.log='No spent modules';renderActions();return}selected.clear();focusedThreat=null;restoreTarget=i;render();return}
if(!selectedParty().length){focusedThreat=focusedThreat===i?null:i;r.log='';render();return}
let cost=spendFor(d.kind);if(!cost){focusedThreat=i;r.log=d.kind==='rift'?'3 different modules':d.kind==='cache'?'Patcher or two modules':threats[d.kind].desc+', Modulator or two modules';render();return}
let sweep=cost.length===1&&canSweep(r.party[cost[0]].role,d.kind);
let cleared=sweep?r.dungeon.filter(x=>x.kind===d.kind&&!x.resolved):[d];await impactDice(cost,cleared.map(x=>r.dungeon.indexOf(x)),d.kind);cost.forEach(j=>r.party[j].spent=true);cleared.forEach(x=>x.resolved=true);selected.clear();restoreTarget=null;focusedThreat=null;
let points=(d.kind==='cache'?3:d.kind==='rift'?5:1)*cleared.length;r.found+=points;earnings(r,d.kind==='cache'?'relics':d.kind==='rift'?'feedback':'creatures',points);if(d.kind==='rift'){p.dragons=(p.dragons||0)+1;r.feedback=(r.feedback||0)+1;if(p.dragons===1)discover(r,'Neon dice');r.log='Feedback broken · +'+points+' echoes'+(p.dragons===1?' · Neon set unlocked':'');}else r.log='+'+points+' '+(points===1?'echo':'echoes')+(cleared.length>1?' · '+cleared.length+' cleared':d.kind==='cache'?' · relic opened':'');awardFloor();save();render()
}
// Small procedural percussion and resonances, with independent mute.
// No sound files or external libraries: everything is generated in the browser.
let fxContext=null,fxBus=null,fxSamples=null;
function usePlaybackSession(){try{if(typeof navigator!=='undefined'&&navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(_){}}
const roomEffects=['roll-small','roll-large','clear','relic','recall'];
const effectNames=[...roomEffects,'return','tap',...roomEffects.flatMap(name=>[name+'-stone',name+'-cavern'])],effectPool={};
function effectVariant(name){if(!p.run||!roomEffects.includes(name))return name;const tone=Number(atmosphereTone(p.run.depth));return name+([1,5,7].includes(tone)?'-stone':'-cavern')+(p.fxPack!=='space'?'-'+p.fxPack:'')}
function makeEffect(name){const version=name.startsWith('roll-')&&/-(stone|cavern)/.test(name)?30:/^(clear|recall|relic)-(stone|cavern)/.test(name)?30:/-(spring|tape|shimmer)$/.test(name)?24:name==='return'?30:16;let a=new Audio('fx/'+name+'.mp3?v='+version);a.preload='auto';a.playsInline=true;a.volume=1;if(a.dataset)a.dataset.effect=name;a.hidden=true;document.body?.append?.(a);return a}
function preloadEffects(){if(typeof Audio==='undefined')return;const extra=p.fxPack!=='space'?roomEffects.flatMap(name=>[name+'-stone-'+p.fxPack,name+'-cavern-'+p.fxPack]):[];for(const name of [...effectNames,...extra])if(!effectPool[name])effectPool[name]=[makeEffect(name)]}
// Vary only the existing recorded bowl impact. Pick a different sample
// playback rate each time, without changing the ambient/music players.
const bowlStrikeRates=Object.freeze([.749154,.840896,.943874,1.059463,1.122462]);
let lastBowlStrike=-1;
function nextBowlStrikeRate(){
 const choices=bowlStrikeRates.length-Number(lastBowlStrike>=0);
 let i=Math.floor(Math.random()*choices);
 if(lastBowlStrike>=0&&i>=lastBowlStrike)i++;
 lastBowlStrike=i;return bowlStrikeRates[i];
}
function playEffect(name,fallback){
 if(p.fx===false)return;name=effectVariant(name);
 usePlaybackSession();
 if(typeof Audio==='undefined'){if(fallback){prepareFX();fallback()}return}
 try{
  let pool=effectPool[name]||(effectPool[name]=[makeEffect(name)]),a=pool.find(el=>el.paused||el.ended);
  if(!a){if(pool.length<3){a=makeEffect(name);pool.push(a)}else{a=pool[0];a.pause()}}
  a.currentTime=0;a.volume=1;
  // Each successful monster attack re-pitches the existing bowl recording
  // before playback. No running media-rate updates or music changes.
  if(name==='clear'||name.startsWith('clear-')){
   a.preservesPitch=false;a.webkitPreservesPitch=false;
   a.playbackRate=nextBowlStrikeRate();
  }
  const playing=a.play();
  if(playing&&playing.catch)playing.catch(()=>{if(p.fx!==false&&fallback){prepareFX();fallback()}});
 }catch(_){if(fallback){prepareFX();fallback()}}
}
function stopEffects(){for(const pool of Object.values(effectPool))for(const a of pool){try{a.pause();a.currentTime=0}catch(_){}}}

function ensureAudio(){
 usePlaybackSession();try{if(!fxContext){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;fxContext=new AC();}
 if(fxContext.state!=='running')fxContext.resume().catch(()=>{});return fxContext;}catch(_){return null}
}
function prepareFX(){
 if(p.fx===false)return;
 try{
  if(!ensureAudio())return;
  if(!fxSamples){
   fxBus=fxContext.createGain();fxBus.gain.value=.56;fxBus.connect(fxContext.destination);
   const rate=fxContext.sampleRate;
   function make(len,fn){let b=fxContext.createBuffer(1,Math.ceil(rate*len),rate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=fn(i/rate,i);return b}
   // Rounded, low-pass tactile noise and resonant tails. Smooth both ends,
   // so even stacked dice are a quiet wash rather than a pile of ticks.
   const tau=2*Math.PI, smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
   function envelope(t,attack,decay,len){return smooth(t/attack)*Math.exp(-t*decay)*smooth((len-t)/.12)}
   const taps=Array.from({length:8},(_,i)=>{
    const r=rngFor(200+i*7),f=190+r()*105,cutoff=560+r()*280,len=.46;
    const alpha=1-Math.exp(-tau*cutoff/rate);let low=0,deep=0;
    return make(len,t=>{const n=r()*2-1;low+=alpha*(n-low);deep+=alpha*.42*(low-deep);const felt=deep*.85*envelope(t,.013,18,len);const stone=(Math.sin(tau*f*t)*.21+Math.sin(tau*f*1.82*t)*.082)*envelope(t,.016,12,len);const after=(Math.sin(tau*f*.99*t)*.022)*envelope(t,.065,6,len);return felt+stone+after})
   });
   function shade(freq,decay,attack,offset,t,len,phase=0){
    let q=t-offset;if(q<0)return 0;let bend=Math.sin(q*.9+phase)*.17;
    return envelope(q,attack,decay,len-offset)*(Math.sin(tau*freq*q+bend)*.78+Math.sin(tau*freq*2.003*q+bend)*.14*Math.exp(-q*2.8));
   }
   // Deep, almost bowed resonance when a creature dissolves. A small diffuse
   // echo has its own soft attack, rather than a hard digital repeat.
   const hit=make(2.5,t=>.35*shade(110,2.05,.075,0,t,2.5)+.16*shade(165.1,2.3,.12,.045,t,2.5,1)+.075*shade(220,2.8,.17,.18,t,2.5,2)+.085*shade(110,1.9,.16,.27,t,2.5,2.3)+.04*shade(165,2.1,.16,.49,t,2.5,3));
   // Glass harmonics open into a long airy tail; not a gamey major-key chime.
   const collect=make(3.6,t=>.25*shade(392,1.65,.065,0,t,3.6)+.17*shade(587.8,1.45,.14,.09,t,3.6,1)+.09*shade(791.2,1.65,.18,.22,t,3.6,2)+.045*shade(1176.6,1.95,.22,.32,t,3.6,3)+.072*shade(392,1.55,.22,.38,t,3.6,4)+.035*shade(587.8,1.6,.25,.65,t,3.6,2));
   const recover=make(2.9,t=>{const swell=smooth(t/.42)*Math.exp(-Math.max(0,t-.42)*2.1)*smooth((2.9-t)/.12);return swell*(Math.sin(tau*196*t+Math.sin(t*2)*.26)*.24+Math.sin(tau*293.7*t)*.095)+.13*shade(392,1.8,.14,.32,t,2.9,1)+.07*shade(196,1.6,.2,.64,t,2.9,2)});
   const home=make(3.4,t=>.23*shade(130.8,1.65,.19,0,t,3.4)+.16*shade(196,1.5,.25,.16,t,3.4,1)+.065*shade(261.6,1.7,.3,.35,t,3.4,2)+.06*shade(130.8,1.65,.25,.55,t,3.4,3));
   fxSamples={taps,hit,collect,recover,home};
  }
  if(fxContext.state!=='running')fxContext.resume().catch(()=>{});
 }catch(_){fxSamples=null}
}
function fxPlay(sample,delay=0,volume=1,pitch=1){
 try{if(p.fx===false||!fxSamples||!fxBus||!sample)return;let source=fxContext.createBufferSource(),g=fxContext.createGain();source.buffer=sample;source.playbackRate.value=pitch;g.gain.value=volume;source.connect(g);g.connect(fxBus);source.start(fxContext.currentTime+Math.max(0,delay));source.onended=()=>{source.disconnect();g.disconnect()}}catch(_){}
}
function haptic(pattern){try{if(p.fx!==false&&typeof navigator.vibrate==='function')navigator.vibrate(pattern)}catch(_){}}
function clack(delay,strength=1){if(fxSamples)fxPlay(pick(fxSamples.taps),delay,.23*strength,.89+Math.random()*.24)}
function rollSound(delay,duration){const d=delay/1000,t=duration/1000;clack(d+t*.27,1);clack(d+t*.58,.63);clack(d+t*.82,.36)}
function collisionSound(kind,count){
 if(kind==='cache'){playEffect('relic',()=>{if(fxSamples)fxPlay(fxSamples.collect,.13,.57)});haptic([0,105,10,60,7]);return}
 playEffect('clear',()=>{if(fxSamples)fxPlay(fxSamples.hit,.11,.54+Math.min(3,count-1)*.05,kind==='rift'?.78:.98+Math.random()*.04)});haptic([0,105,18])
}
function recoverySound(){playEffect('recall',()=>{if(fxSamples)fxPlay(fxSamples.recover,0,.62)});haptic([8,54,6])}
function returnSound(){playEffect('return',()=>{if(fxSamples)fxPlay(fxSamples.home,0,.6)});haptic([9,65,7])}
function updateFX(){const b=$('fxBtn');b.setAttribute('aria-pressed',String(p.fx!==false));b.title=p.fx===false?'Enable effects':'Mute effects and haptics'}
function toggleFX(){p.fx=p.fx===false;save();updateFX();if(p.fx){if(fxBus)fxBus.gain.value=.56;playEffect('tap',()=>{if(fxSamples)fxPlay(fxSamples.taps[0],0,.28)})}else{stopEffects();try{if(fxBus)fxBus.gain.value=0;if(typeof navigator.vibrate==='function')navigator.vibrate(0)}catch(_){}}}
function scatterTrace(el,delay){
 const trace=p.trace;if(trace==='dissolve'||!residuals[trace]||!document.body)return;
 const rect=el.querySelector('.cube').getBoundingClientRect(),node=document.createElement('span');
 node.className='residual-burst trace-'+trace;node.setAttribute('aria-hidden','true');
 node.style.left=(rect.left+rect.width/2)+'px';node.style.top=(rect.top+rect.height/2)+'px';node.style.setProperty('--trace-colour',residuals[trace].colour);
 for(let i=0;i<12;i++){const dot=document.createElement('i'),a=(i/12)*Math.PI*2+(Math.random()-.5)*.6,dist=15+Math.random()*32;
  dot.style.setProperty('--tx',Math.cos(a)*dist+'px');dot.style.setProperty('--ty',Math.sin(a)*dist+'px');dot.style.setProperty('--spin',Math.round(Math.random()*230-115)+'deg');dot.style.setProperty('--sz',(trace==='spectral'?3+Math.random()*4:1.3+Math.random()*2.2)+'px');dot.style.setProperty('--wait',delay+Math.random()*100+'ms');node.append(dot)}
 document.body.append(node);setTimeout(()=>node.remove(),delay+1400);
}
async function impactDice(heroes,enemies,kind){
 collisionSound(kind,enemies.length);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 busy=true;renderSweepLinks();
 const party=[...$('partyDice').children],dungeon=[...$('dungeonDice').children];
 // Lock taps without replacing the nodes that are still in motion.
 for(const b of [...party,...dungeon,$('primary'),$('secondary')])b.disabled=true;
 const target=kind==='cache'?'opened':'struck';
 heroes.forEach((i,n)=>{let el=party[i];el.classList.remove('chosen');el.classList.add('attack');el.style.setProperty('--strike-delay',n*45+'ms')});
 enemies.forEach((i,n)=>{
  let el=dungeon[i];el.classList.remove('target','chosen');el.classList.add(target);el.style.setProperty('--strike-delay',(110+n*68)+'ms');el.style.setProperty('--tip',((i%2?1:-1)*(30+i*3))+'deg');
  const pulse=document.createElement('span');pulse.className='strike-ring';pulse.setAttribute('aria-hidden','true');el.append(pulse);if(kind!=='cache')scatterTrace(el,110+n*68);
 });
 try{await new Promise(resolve=>setTimeout(resolve,650+Math.max(0,enemies.length-1)*68))}finally{busy=false}
}
// One animation clock for all dice; motion is composited by the browser,
// while the little fixed-resolution canvas only paints the rotating solid.
const activeRolls=new Set();let rollFrame=0;
const rollSprites=new WeakMap(),rollFrameCount=32;
// Produce the little 3D frames while the new chamber is still settling.
// Playback then requires one small bitmap copy per die, not mesh drawing.
function prepareRollSprite(el,face,pool){
 const renderer=window.VaultRollPainter;if(!renderer)return;
 const box=el.querySelector('.cube'),sides=Number(box.className.match(/cube-d(\d+)/)?.[1])||6;
 const width=box.offsetWidth,height=box.offsetHeight;if(!width||!height)return;
 const scratch=document.createElement('canvas'),sheet=document.createElement('canvas');
 const paint=renderer.create(scratch,sides,box.dataset.finish,face,pool,width,height);if(!paint)return;
 const W=scratch.width,H=scratch.height,cols=8,initialYaw=Math.random()*2.4,initialPitch=.4+Math.random()*.8;
 sheet.width=W*cols;sheet.height=H*Math.ceil(rollFrameCount/cols);
 const c=sheet.getContext('2d');if(!c)return;
 for(let j=0;j<rollFrameCount;j++){
  const t=j/(rollFrameCount-1),spin=1-Math.pow(1-t,1.8);
  paint(initialYaw+(Math.PI*4+(.34-initialYaw))*spin,initialPitch+(Math.PI*2+(.48-initialPitch))*spin);
  c.drawImage(scratch,(j%cols)*W,Math.floor(j/cols)*H);
 }
 rollSprites.set(el,{sheet,W,H,cols});
}
function prepareChamberRolls(includeParty){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const r=p.run,pool=Object.values(threats).filter(x=>x.name!=='Feedback omen'),jobs=[];
 [...$('dungeonDice').children].forEach((el,i)=>jobs.push([el,threats[r.dungeon[i].kind],pool]));
 if(includeParty)[...$('partyDice').children].forEach((el,i)=>{const d=r.party[i];jobs.push([el,roles[d.role],mats[d.material].deck.map(k=>roles[k])])});
 // Yield between dice; no long synchronous preparation at the new depth.
 const started=performance.now();
 function next(){if(!jobs.length||performance.now()-started>1250)return;const job=jobs.shift();if(job[0].isConnected)try{prepareRollSprite(...job)}catch(_){}if(jobs.length)setTimeout(next,0)}
 setTimeout(next,0);
}

function rollTick(now){
 rollFrame=0;
 for(const roll of activeRolls)if(!roll(now))activeRolls.delete(roll);
 if(activeRolls.size)rollFrame=requestAnimationFrame(rollTick);
}
function rollLayer(el,face,pool,i){
 const renderer=window.VaultRollPainter;if(!renderer)return null;const box=el.querySelector('.cube'),canvas=document.createElement('canvas'),sides=Number(box.className.match(/cube-d(\d+)/)?.[1])||6;
 // Measure the untransformed slot once; the backing store never follows the moving die.
 const width=box.offsetWidth,height=box.offsetHeight;
 canvas.className='roll-canvas-layer';canvas.setAttribute('aria-hidden','true');box.append(canvas);
 const sprite=rollSprites.get(el);rollSprites.delete(el);let paint,blit;
 if(sprite){
  const {sheet,W,H,cols}=sprite,c=canvas.getContext('2d');
  if(c){canvas.width=W;canvas.height=H;canvas.dataset.prepared='true';let last=-1;
   blit=t=>{const j=Math.min(rollFrameCount-1,Math.floor(t*rollFrameCount));if(j===last)return;last=j;c.clearRect(0,0,W,H);c.drawImage(sheet,(j%cols)*W,Math.floor(j/cols)*H,W,H,0,0,W,H)}
  }
 }
 if(!blit){paint=renderer.create(canvas,sides,box.dataset.finish,face,pool,width,height);if(!paint){canvas.remove();return null}}
 const delay=Math.round(Math.random()*94+i*12),duration=Math.round(910+Math.random()*230),dir=Math.random()<.5?-1:1,dx=dir*(28+Math.random()*34),dy=35+Math.random()*36,initialYaw=Math.random()*2.4,initialPitch=.4+Math.random()*.8;
 const poses=[[0,-dx,-dy,-105,1.15],[.28,-dx*.57,0,-58,1],[.43,-dx*.25,-dy*.28,26,1.05],[.59,dx*.16,3,16,1],[.71,dx*.08,-6,-8,1.02],[.84,dx*.04,1,4,1],[1,0,0,0,1]];
 el.classList.add('rolling','single-layer-roll');box.classList.add('roll-canvas');canvas.style.opacity='0';
 const keys=poses.map(([offset,x,y,z,scale])=>({offset,transform:'translate3d('+x+'px,'+y+'px,0) rotate('+z*dir+'deg) scale('+scale+')',easing:'cubic-bezier(.42,0,.58,1)'}));
 let movement=canvas.animate(keys,{delay,duration,fill:'both'}),start=performance.now()+delay,shown=false;
 const step=now=>{
  if(!canvas.isConnected){movement.cancel();return false}
  if(now<start)return true;
  const t=Math.max(0,Math.min(1,(now-start)/duration));
  if(t>=1){movement.cancel();canvas.remove();box.classList.remove('roll-canvas');el.classList.remove('single-layer-roll','rolling');return false}
  const spin=1-Math.pow(1-t,1.8);
  if(blit)blit(t);else paint(initialYaw+(Math.PI*4+(.34-initialYaw))*spin,initialPitch+(Math.PI*2+(.48-initialPitch))*spin);
  if(!shown){canvas.style.opacity='1';shown=true}
  return true;
 };
 activeRolls.add(step);if(!rollFrame)rollFrame=requestAnimationFrame(rollTick);return delay+duration;
}
function rollSolid(el,face,pool,i){
 const box=el.querySelector('.cube'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)return 0;
 const layer=rollLayer(el,face,pool,i);if(layer!==null)return layer;
 const delay=Math.round(Math.random()*105+i*13), duration=Math.round(870+Math.random()*270);
 const dir=Math.random()<.5?-1:1, dx=(30+Math.random()*32)*dir, dy=35+Math.random()*35, rest=parseFloat(el.style.getPropertyValue('--rest'))||0;
 const pose=getComputedStyle(el),spread=parseFloat(pose.getPropertyValue('--spread'))||1;
 const vx=(parseFloat(el.style.getPropertyValue('--drift-x'))||0)*spread,vy=parseFloat(el.style.getPropertyValue('--drift-y'))||0,size=parseFloat(el.style.getPropertyValue('--size-offset'))||1;
 const rx=(Math.random()<.5?-1:1),ry=(Math.random()<.5?-1:1), z=dir*(180+Math.random()*110);
 el.classList.add('rolling');el.style.setProperty('--delay',delay+'ms');el.style.setProperty('--duration',duration+'ms');
 let roller=box;
 if(box.classList.contains('cube-d6')){
  box.classList.add('rolltrue');roller=document.createElement('span');roller.className='roller';let w=Math.max(26,Math.round(box.offsetWidth*.69));roller.style.setProperty('--size',w+'px');roller.style.setProperty('--half',w/2+'px');
  for(let j=0;j<6;j++){let f=document.createElement('span'),item=j===0?face:pick(pool);f.className='roll-face face-'+j;f.innerHTML=glyph(item.path);roller.append(f)}box.append(roller);
 }
 const solid=roller!==box,settled=solid?0:rest;
 const point=(x,y,ax,ay,az,scale=1)=>({transform:'translate('+x+'px,'+y+'px) rotateZ('+az+'deg) rotateX('+ax+'deg) rotateY('+ay+'deg) scale('+scale+')'});
 const baseX=solid?0:vx,baseY=solid?0:vy, finalX=solid?-14:0, finalY=solid?23:0;
 const keyframes=[
  {...point(baseX-dx,baseY-dy,rx*70,ry*105,-z*.7,1.18),offset:0,easing:'cubic-bezier(.47,.02,.83,.42)'},
  {...point(baseX-dx*.58,baseY-4,rx*205,ry*195,-z*.32,1),offset:.27,easing:'cubic-bezier(.12,.66,.39,1)'},
  {...point(baseX-dx*.23,baseY-dy*.32,rx*300,ry*280,z*.28,1.07),offset:.42,easing:'cubic-bezier(.47,.02,.85,.54)'},
  {...point(baseX+dx*.19,baseY+4,rx*350,ry*350,settled+dir*22,1),offset:.58,easing:'ease-out'},
  {...point(baseX+dx*.09,baseY-8,rx*360+finalX+8,ry*360+finalY-12,settled-dir*9,1.025),offset:.70,easing:'ease-in'},
  {...point(baseX+dx*.05,baseY+1,rx*360+finalX,ry*360+finalY,settled+dir*4,1),offset:.82,easing:'ease-out'},
  {...point(baseX,baseY,rx*360+finalX,ry*360+finalY,settled,solid?1:size),offset:1}
 ];
 roller.animate(keyframes,{duration,delay,fill:'both'});
 // The physical die lands, then cross-fades to the exact engraved face.
 if(solid){
  roller.animate([{opacity:1},{opacity:1,offset:.83},{opacity:0}],{duration,delay,fill:'both'});
  for(const layer of [box.querySelector('.die-form'),box.querySelector('.glyph')])layer.animate([{opacity:0},{opacity:0,offset:.82},{opacity:1}],{duration,delay,fill:'both'});
 }else{
  const glyphEl=box.querySelector('.glyph');let handles=[];
  for(let step=1;step<=5;step++)handles.push(setTimeout(()=>{glyphEl.innerHTML=glyph(pick(pool).path)},delay+duration*step*.12));
  setTimeout(()=>{glyphEl.innerHTML=glyph(face.path)},delay+duration*.74);
 }
 return duration+delay;
}
const chamberPause=1600;
async function animateDice(includeParty){
 // Start the audio from the actual user gesture (important on iOS). The room roll clips have an identical quiet bowl lead-in, so the threshold rings and the dice sound arrives with the roll.
 const game=$('game');busy=true;
 game.classList.add('chamber-arriving');
 if(includeParty)game.classList.add('first-arrival');
 render();
 playEffect(includeParty?'roll-large':'roll-small',()=>rollSound(chamberPause,1100));
 prepareChamberRolls(includeParty);
 try{
  await new Promise(r=>setTimeout(r,chamberPause));
  game.classList.remove('chamber-arriving','first-arrival');
  haptic([0,210,9,180,7,170,5]);
  let dungeon=[...$('dungeonDice').children],party=[...$('partyDice').children],pool=Object.values(threats).filter(x=>x.name!=='Feedback omen');
  let time=0;dungeon.forEach((el,i)=>time=Math.max(time,rollSolid(el,threats[p.run.dungeon[i].kind],pool,i)));
  if(includeParty)party.forEach((el,i)=>{let d=p.run.party[i];time=Math.max(time,rollSolid(el,roles[d.role],mats[d.material].deck.map(k=>roles[k]),i))});
  await new Promise(r=>setTimeout(r,time+55))
 }finally{game.classList.remove('chamber-arriving','first-arrival');busy=false;render()}
}
async function descend(){if(!entered||busy||p.run)return;p.run=newRun();withdrawArmed=false;p.last='';selected.clear();restoreTarget=null;focusedThreat=null;awardFloor();save();await animateDice(true)}
async function deeper(){let r=p.run;if(!r||!ready()||busy||!available())return;withdrawArmed=false;r.depth++;r.dungeon=rollDungeon(r);r.bonus=false;r.log='';if(r.depth>=5&&!p.holoUnlocked&&p.best<5){p.holoUnlocked=true;p.holoNotice=true;discover(r,'Holographic dice');r.log='Holographic set unlocked.'}selected.clear();restoreTarget=null;focusedThreat=null;awardFloor();save();await animateDice(false)}
function xpBreakdown(r,safe){return {chambers:(r.floors||0)*6,feedback:(r.feedback||0)*10,return:safe?6:0,echoes:safe?Math.floor(r.found*1.5):0}}
function runXP(r,safe){return Math.max(0,Object.values(xpBreakdown(r,safe)).reduce((a,b)=>a+b,0))}
function summariseRun(r,safe,before){
 const xp=xpBreakdown(r,safe),echoes={creatures:0,relics:0,feedback:0,chambers:0,...r.earnings};
 echoes.earlier=Math.max(0,r.found-Object.values(echoes).reduce((a,b)=>a+b,0));
 const earned=runXP(r,safe),after=levelAt(p.xp+earned);
 return {safe,depth:r.depth,floors:r.floors||0,feedback:r.feedback||0,found:r.found,banked:safe?r.found:0,lost:safe?0:r.found,echoes,xp,earned,before,after,totalXP:p.xp+earned,bank:p.bank+(safe?r.found:0),discoveries:[...new Set([...(r.discoveries||[]),...milestones.filter(m=>m.level>before&&m.level<=after).map(m=>m.name)])]};
}
function summaryRow(label,value,cls=''){
 const row=document.createElement('div');row.className='summary-row '+cls;
 const key=document.createElement('span'),val=document.createElement('b');key.textContent=label;val.textContent=value;row.append(key,val);return row;
}
function showRunSummary(result){
 if(!result||$('runSummary').open)return;
 $('summaryTitle').textContent=result.safe?'Returned safely':'Run ended';
 $('summaryDepth').textContent='Depth '+result.depth+' · '+result.floors+' '+(result.floors===1?'chamber':'chambers')+' cleared';
 const e=$('summaryEchoes'),x=$('summaryXP');e.replaceChildren();x.replaceChildren();
 for(const [key,label] of [['creatures','Creatures'],['relics','Relics'],['feedback','Feedback'],['chambers','Chamber rewards'],['earlier','Earlier finds']])if(result.echoes[key])e.append(summaryRow(label,'+'+result.echoes[key]));
 e.append(summaryRow('Found',result.found),summaryRow('Banked','+'+result.banked,'total'));
 if(!result.safe)e.append(summaryRow('Left behind',result.lost?'−'+result.lost:'0','lost'));
 for(const [key,label] of [['chambers','Chambers cleared'],['feedback','Feedback broken'],['return','Safe return'],['echoes','Echo bonus']])if(result.xp[key])x.append(summaryRow(label,'+'+result.xp[key]));
 x.append(summaryRow('Earned','+'+result.earned+' XP','total'));
 $('summaryLevel').textContent=result.after>result.before?'Level '+result.before+' → '+result.after:'Level '+result.after+' · '+result.totalXP+' XP';
 const unlock=$('summaryUnlocks');unlock.replaceChildren();if(result.discoveries.length){let h=document.createElement('h3');h.textContent='Discovered';unlock.append(h);for(const name of result.discoveries){let el=document.createElement('p');el.textContent=name;unlock.append(el)}}
 $('summaryBank').textContent='Rack balance · '+result.bank+' echoes';
 $('runSummary').showModal();
}
function dismissSummary(){if($('runSummary').open)$('runSummary').close();p.lastSummary=null;save()}
function returnCamp(){let r=p.run;if(!r||busy)return;let safe=ready();// Native confirmation dialogs suspend audio on some phones. Confirm in-place,
 // keeping the existing score and audio context untouched on the first tap.
 if(!safe&&r.found>0&&!withdrawArmed){withdrawArmed=true;renderActions();return}
 withdrawArmed=false;let summary=summariseRun(r,safe,level()),earnedBefore=p.earnedRewards||rewardIds(true);p.bank+=summary.banked;p.xp+=summary.earned;p.runs++;p.cleared+=r.floors||0;const allEarned=rewardIds(true);for(const id of allEarned.filter(k=>!earnedBefore.includes(k))){const [cat,k]=id.split(':');const item=rewardCategories[cat][k],name=cat==='dice'?item.name+' dice':cat==='fx'?item.name+' FX':cat==='traces'?item.name+' trace':item.name+' Rack';if(!summary.discoveries.includes(name))summary.discoveries.push(name)}p.earnedRewards=allEarned;p.lastSummary=summary;p.last='';p.run=null;selected.clear();restoreTarget=null;focusedThreat=null;save();returnSound();render();animate($('scene'),'arrive');showRunSummary(summary)}
function showForge(i){if(p.run||busy)return;forgeIndex=i;let cur=p.loadout[i];$('forgeIndex').textContent=i+1;$('forgeTitle').textContent=mats[cur].name+' · D'+mats[cur].sides;$('currentFaces').innerHTML=deckBar(mats[cur]);let host=$('materials');host.replaceChildren();
Object.entries(mats).forEach(([key,m])=>{if(cur===key)return;let b=document.createElement('button'),owned=p.owned[i].includes(key),locked=level()<(m.level||1)&&!owned,price=owned?0:m.cost;b.className='material';b.style.setProperty('--colour',m.c);b.disabled=cur===key||locked||p.bank<price;b.innerHTML='<span class="gem">D'+m.sides+'</span><span class="words"><strong>'+m.name+'</strong><small>'+m.desc+'</small>'+deckBar(m)+'</span><span class="price">'+(cur===key?'CURRENT':locked?'LV '+m.level:owned?'OWNED':price+' echoes')+'</span>';b.onclick=()=>{if(p.run||p.bank<price||p.loadout[i]===key||locked)return;p.bank-=price;if(!owned)p.owned[i].push(key);p.loadout[i]=key;p.last=m.name+' patched.';save();$('forge').close();render()};host.append(b)});$('forge').showModal()}
function updateProgress(){
 let l=level(),lo=threshold(l),hi=threshold(l+1),percent=Math.max(0,Math.min(100,100*(p.xp-lo)/(hi-lo)));
 $('progressText').textContent='Level '+l+' · '+(p.xp-lo)+' / '+(hi-lo)+' XP';$('progressFill').style.width=percent+'%';
 $('routeName').textContent=routes[p.route].name;
}
function showProgress(){
 if(p.run||busy)return;let l=level();$('progressTitle').textContent='Level '+l;$('xpTotal').textContent=p.xp+' XP · '+p.runs+' '+(p.runs===1?'run':'runs');
 let next=milestones.find(m=>m.level>l);$('nextMilestone').textContent=next?'Next: '+next.name+' · level '+next.level:'All modules and chambers discovered.';
 const host=$('routeChoices');host.replaceChildren();
 for(const [k,route] of Object.entries(routes)){let b=document.createElement('button');b.className='route-option';b.disabled=route.level>l;b.innerHTML='<span><strong>'+route.name+'</strong><small>'+route.desc+'</small></span><span>'+ (p.route===k?'ACTIVE':route.level>l?'LV '+route.level:'SELECT')+'</span>';b.onclick=()=>{if(p.run||route.level>level())return;p.route=k;p.last=route.name;save();render();showProgress()};host.append(b)}
 const list=$('milestoneList');list.replaceChildren();for(const m of milestones){let el=document.createElement('div');el.className='milestone'+(l>=m.level?' unlocked':'');el.innerHTML='<span>Lv '+m.level+'</span><span>'+m.name+'</span><span>'+ (l>=m.level?'✓':'·')+'</span>';list.append(el)}if(!$('progress').open)$('progress').showModal();
}
function rewardUnlocked(cat,k){
 const item=rewardCategories[cat]?.[k];if(!item)return false;
 if(cat==='dice'){if(k==='holo')return p.best>=5||!!p.holoUnlocked;if(k==='neon')return(p.dragons||0)>0;if(k==='copper')return level()>=6;if(k==='onyx')return level()>=7;}
 return (!item.level||level()>=item.level)&&(!item.depth||p.best>=item.depth)&&(!item.feedback||(p.dragons||0)>=item.feedback);
}
function rewardLocked(cat,k){const entry=rewardCategories[cat][k];return cat==='dice'&&['holo','neon','copper','onyx'].includes(k)||!!(entry.level||entry.depth||entry.feedback)}
function rewardIds(onlyUnlocked=false){return Object.entries(rewardCategories).flatMap(([c,items])=>Object.keys(items).filter(k=>!onlyUnlocked||rewardUnlocked(c,k)).map(k=>c+':'+k))}
function unlocked(k){return rewardUnlocked('dice',k)}
function inspectableFinishes(){return Object.keys(sets).filter(unlocked)}
function newFinishes(){return rewardIds(true).filter(id=>{const [cat,k]=id.split(':');return rewardLocked(cat,k)&&!p.seenRewards.includes(id)})}
let collectionTab='dice';
function showSets(){if(p.run||busy)return;const freshReward=newFinishes()[0];if(freshReward)collectionTab=freshReward.split(':')[0];renderSets(true);$('sets').showModal()}
function renderSets(visit=false){
 const host=$('setChoices'),tabs=$('collectionTabs'),category=collectionTab;
 const newer=newFinishes();host.replaceChildren();tabs.replaceChildren();
 for(const [cat,label] of Object.entries(rewardLabels)){
  const tab=document.createElement('button');tab.className='collection-tab'+(category===cat?' active':'')+(newer.some(id=>id.startsWith(cat+':'))?' unread':'');tab.textContent=label;tab.setAttribute('aria-pressed',String(category===cat));tab.onclick=()=>{collectionTab=cat;renderSets(true)};tabs.append(tab)
 }
 for(const [key,item] of Object.entries(rewardCategories[category])){
  const id=category+':'+key,chosen=p[rewardSelected[category]]===key,allowed=rewardUnlocked(category,key);
  let b=document.createElement('button');b.className='set-option'+(chosen?' selected':'');b.disabled=!allowed;
  if(newer.includes(id))b.classList.add('new-finish');
  if(category==='dice'){
   if(allowed){b.style.setProperty('--glyph','#c9ddd7');b.append(cubeEl(roles.blade,roles.blade.path,mats.quartz,key,null,10+Object.keys(sets).indexOf(key)))}
   else{const hiddenDie=document.createElement('span');hiddenDie.className='cosmetic-swatch';hiddenDie.style.setProperty('--sample','#a2a2a2');hiddenDie.textContent='◇';hiddenDie.setAttribute('aria-hidden','true');b.append(hiddenDie)}
  }
  else{const swatch=document.createElement('span');swatch.className='cosmetic-swatch swatch-'+category+' sample-'+key;swatch.style.setProperty('--sample',item.colour);swatch.setAttribute('aria-hidden','true');const inner=document.createElement('i');swatch.append(inner);b.append(swatch)}
  const strong=document.createElement('strong');strong.textContent=category==='dice'&&!allowed?'Undiscovered':item.name;b.append(strong);const sm=document.createElement('small');sm.textContent=chosen?'SELECTED':rewardUnlocked(category,key)?'':item.label;b.append(sm);
  b.onclick=()=>{if(!rewardUnlocked(category,key)||p.run)return;p[rewardSelected[category]]=key;save();if(category==='fx'){preloadEffects();playEffect('clear-cavern'+(key==='space'?'':'-'+key),()=>{if(fxSamples)fxPlay(fxSamples.hit,0,.35)})}renderSets();render()};host.append(b)
 }
 if(visit){p.seenRewards=[...new Set([...p.seenRewards,...newer.filter(id=>id.startsWith(category+':'))])];save();$('setsBtn').classList.toggle('new-finish',newFinishes().length>0)}
}
$('fxBtn').onclick=toggleFX;updateFX();$('progressBtn').onclick=showProgress;$('progressClose').onclick=()=>$('progress').close();$('setsBtn').onclick=showSets;$('setsClose').onclick=()=>$('sets').close();
const ruleTexts={blade:'Hush',ward:'Noise',rune:'Drone',lantern:'Any one creature',key:'Relics',echo:'Recall one module',res:'Hush or Drone',vca:'Noise or Drone',wait:'Recall two modules'};
$('rulesIcons').replaceChildren(...Object.entries(roles).map(([k,r])=>{let item=document.createElement('div');item.className='rule';item.style.setProperty('--colour',r.c);item.innerHTML=glyph(r.path)+'<span><b>'+r.name+'</b> · '+ruleTexts[k]+'</span>';return item}));
const rackPlaylist=['0369','0312'];p.track=Math.max(0,Math.floor(Number(p.track)||0))%rackPlaylist.length;
const rackTrackUrl=()=>'/audio/'+rackPlaylist[p.track]+'.mp3';
const scoreTracks=[
 {name:rackPlaylist[p.track],el:$('rackScore'),src:'https://yorkshiremodularsociety.com'+rackTrackUrl()},
 {name:'',el:$('vaultScore'),src:'ambience/bowl-air.mp3?v=24'},
 {name:'',el:$('beckScore'),src:'ambience/bowl-depth.mp3?v=24'}
];
scoreTracks[0].el.src=scoreTracks[0].src;scoreTracks[0].el.volume=0;scoreTracks[0].el.loop=true;
// Never seek or modify the rate of a streaming media element during a depth transition.
// On iOS this can interrupt the entire playback session. The two steady bowl-resonance loops
// live in the shared AudioContext, and continue uninterrupted across every floor.
const silence=()=>scoreTracks.map(()=>0);
// Each depth has its own acoustic character, spectral distance and room pressure.
// 0 is the Rack: the ONLY musical track. All other scenes use only the quiet, stretched resonance of YMS’s own bowl samples.
const fieldVolume=.085; // a barely-present acoustic floor, well below dice and actions.
const fieldProfiles=[
 {gains:[.5,0,0]},
 {gains:[0,.72,.18],lp:[1450,690],hp:[90,45],rate:[1,1]},
 {gains:[0,.58,.34],lp:[2800,860],hp:[100,50],rate:[.96,.94]},
 {gains:[0,.33,.62],lp:[1250,500],hp:[80,42],rate:[.92,.90]},
 {gains:[0,.59,.25],lp:[2600,730],hp:[110,48],rate:[.88,.85]},
 {gains:[0,.25,.54],lp:[540,320],hp:[95,45],rate:[.82,.80]},
 {gains:[0,.36,.72],lp:[1350,680],hp:[105,48],rate:[.78,.76]},
 {gains:[0,.28,.62],lp:[870,410],hp:[75,42],rate:[.72,.69]},
 {gains:[0,.57,.35],lp:[3000,700],hp:[95,55],rate:[.66,.64]},
 {gains:[0,.62,.19],lp:[3900,590],hp:[110,60],rate:[.61,.59]},
 {gains:[0,.13,.55],lp:[420,310],hp:[50,39],rate:[.54,.52]}
].map((profile,i)=>i?{...profile,gains:[0,profile.gains[1]*fieldVolume,profile.gains[2]*fieldVolume]}:profile);
let scoreNodes=null,scoreReady=false,scoreWanted=-1,scoreActive=-1,scoreEpoch=0,scoreTimer=null,scoreRAF=null;
let fieldLoading=null,fieldSources=null,rackAdvancePending=false;
let scoreFade={from:silence(),to:silence(),start:0,length:0};
const scoreScene=()=>!entered||$('title').hidden===false?0:p.run?Number(atmosphereTone(p.run.depth)):0;
function scenePlaying(scene){return scene===0?!scoreTracks[0].el.paused:!!fieldSources&&fxContext?.state==='running'}
function scoreTime(){return scoreNodes?fxContext.currentTime:performance.now()/1000}
function scoreLevels(at=scoreTime()){
 const f=scoreFade,u=f.length?Math.min(1,Math.max(0,(at-f.start)/f.length)):1;
 const w=Math.sin(u*Math.PI/2)**2;
 return f.from.map((v,i)=>Math.sqrt(v*v*(1-w)+f.to[i]*f.to[i]*w));
}
function prepareScore(){
 if(scoreReady){ensureAudio();return;}
 const ctx=ensureAudio();if(!ctx)return;
 try{
  scoreNodes=scoreTracks.map((t,i)=>{
   let g=ctx.createGain();g.gain.value=0;g.connect(ctx.destination);
   let lp=null,hp=null,source=null;
   if(i){
    hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=45;hp.Q.value=.4;
    lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=12000;lp.Q.value=.4;
    hp.connect(lp);lp.connect(g);
   }else{source=ctx.createMediaElementSource(t.el);source.connect(g);t.el.volume=1;}
   return {source,g,lp,hp};
  });
  scoreReady=true;loadFields();
 }catch(e){console.warn('Score preparation',e)}
}
// A short, sample-domain seam after decoding protects against MP3
// encoder padding on Safari. The boundary is continuous at the source frame itself.
function smoothFieldBuffer(ctx,buffer){
 if(!Number.isFinite(buffer.length)||!buffer.numberOfChannels||!ctx.createBuffer)return buffer;
 const sr=buffer.sampleRate,n=buffer.length,nch=buffer.numberOfChannels;
 const trim=Math.min(Math.floor(sr*.12),Math.floor(n/20)),fade=Math.min(Math.floor(sr*1.8),Math.floor(n/6));
 const length=n-trim*2-fade;
 if(length<fade*2||!ctx.createBuffer)return buffer;
 const result=ctx.createBuffer(nch,length,sr);
 for(let c=0;c<nch;c++){
  const x=buffer.getChannelData(c),y=result.getChannelData(c);
  y.set(x.subarray(trim,trim+length));
  for(let j=0;j<fade;j++){
   const angle=Math.PI*.5*j/(fade-1);
   y[j]=x[trim+length+j]*Math.cos(angle)+x[trim+j]*Math.sin(angle);
  }
 }
 return result;
}
function loadFields(){
 if(fieldSources)return Promise.resolve(fieldSources);
 if(fieldLoading)return fieldLoading;
 if(!scoreNodes)return Promise.reject(new Error('Audio unavailable'));
 const ctx=fxContext;
 fieldLoading=Promise.all(scoreTracks.slice(1).map(async t=>{
  const response=await fetch(t.src);if(!response.ok)throw Error('Field audio '+response.status);
  const bytes=await response.arrayBuffer();const decoded=await ctx.decodeAudioData(bytes);return smoothFieldBuffer(ctx,decoded);
 })).then(buffers=>{
  const sources=buffers.map((buffer,i)=>{
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
   source.connect(scoreNodes[i+1].hp);return source;
  });
  sources.forEach(source=>source.start());fieldSources=sources;return sources;
 }).catch(e=>{fieldLoading=null;throw e});
 // This is also preloaded on the title screen. Don't create an unhandled rejection.
 fieldLoading.catch(()=>{});return fieldLoading;
}
function updateMusic(){$('track').textContent=scoreScene()===0?rackPlaylist[p.track]:'';$('music').setAttribute('aria-pressed',String(musicOn));$('titleMusic').setAttribute('aria-pressed',String(musicOn))}
// Preload the next piece only after the Rack has faded completely out.
function advanceRackTrack(){
 if(!rackAdvancePending)return;
 const rack=scoreTracks[0];rack.el.pause();
 p.track=(p.track+1)%rackPlaylist.length;rack.name=rackPlaylist[p.track];rack.src='https://yorkshiremodularsociety.com'+rackTrackUrl();
 rack.el.src=rack.src;rackAdvancePending=false;save();updateMusic();
}
function pauseAfterFade(epoch,target){
 if(epoch!==scoreEpoch)return;
 if(scoreNodes&&scoreTime()<scoreFade.start+scoreFade.length-.03){scoreTimer=setTimeout(()=>pauseAfterFade(epoch,target),250);return;}
 if(!target[0]){scoreTracks[0].el.pause();if(target.slice(1).some(Boolean))advanceRackTrack();}
 if(!target.some(Boolean))scoreActive=-1;
}
function fadeScore(target,seconds,epoch){
 const now=scoreTime(),from=scoreLevels(now);scoreFade={from,to:target,start:now,length:seconds};
 clearTimeout(scoreTimer);if(scoreRAF!==null)cancelAnimationFrame(scoreRAF);
 if(scoreNodes){
  for(let i=0;i<scoreTracks.length;i++){
   const param=scoreNodes[i].g.gain;try{if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);else param.cancelScheduledValues(now)}catch(_){param.cancelScheduledValues(now)}
   param.setValueAtTime(from[i],now);
   for(let j=1;j<=48;j++){let fraction=j/48,w=Math.sin(fraction*Math.PI/2)**2,volume=Math.sqrt(from[i]**2*(1-w)+target[i]**2*w);param.linearRampToValueAtTime(volume,now+seconds*fraction)}
  }
 }else{
  const tick=()=>{if(epoch!==scoreEpoch)return;let t=scoreTime(),vals=scoreLevels(t);scoreTracks.forEach((d,i)=>{d.el.volume=vals[i]});if(t<now+seconds)scoreRAF=requestAnimationFrame(tick);else scoreRAF=null};tick();
 }
 scoreTimer=setTimeout(()=>pauseAfterFade(epoch,target),seconds*1000+100);
}
function fieldCharacter(scene,seconds){
 if(!scene||!fieldSources)return;
 const profile=fieldProfiles[scene],now=scoreTime();
 // Sample-accurate rate/filter ramps, no media-element seeks, no per-frame rate updates.
 const rates=(p.run?.depth||0)>10?[.5,.5]:profile.rate;
 const ramp=(param,value,exponential=false)=>{
  try{
   if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
   else {const current=param.value;param.cancelScheduledValues(now);param.setValueAtTime(current,now);}
   if(exponential)param.exponentialRampToValueAtTime(value,now+seconds);
   else param.linearRampToValueAtTime(value,now+seconds);
  }catch(_){param.value=value}
 };
 fieldSources.forEach((source,i)=>{
  ramp(source.playbackRate,rates[i]);
  ramp(scoreNodes[i+1].lp.frequency,profile.lp[i],true);
  ramp(scoreNodes[i+1].hp.frequency,profile.hp[i],true);
 });
}
async function startScore(room=scoreScene()){
 prepareScore();const epoch=++scoreEpoch;scoreWanted=room;clearTimeout(scoreTimer);updateMusic();
 try{
  if(!scoreNodes)throw Error('Audio unavailable');
  if(room===0){
   if(rackAdvancePending&&scoreLevels()[0]<.008)advanceRackTrack();
   if(scoreTracks[0].el.paused)await scoreTracks[0].el.play();
  }else{
   if(scoreActive<=0)rackAdvancePending=true;
   await loadFields();
  }
  if(epoch!==scoreEpoch||!musicOn)return;
  const target=[...fieldProfiles[room].gains],incoming=scoreActive===-1?2.4:6;
  scoreActive=room;fieldCharacter(room,incoming);fadeScore(target,incoming,epoch);
 }catch(e){
  if(epoch!==scoreEpoch)return;scoreWanted=-1;console.warn('Score transition',e);
  if(scoreActive===-1){musicOn=false;updateMusic()}
 }
}
function syncScore(){updateMusic();if(entered&&musicOn&&scoreWanted!==scoreScene())startScore(scoreScene())}
function toggleMusic(){
 musicTouched=true;if(musicOn){musicOn=false;scoreWanted=-1;const epoch=++scoreEpoch;fadeScore(silence(),1.2,epoch);updateMusic()}
 else{musicOn=true;startScore(scoreScene())}
}
// Re-arm an interrupted iOS audio session on the next genuine interaction.
// Never restart an already-running field loop or cut an in-progress crossfade.
function recoverScore(){
 if(!musicOn)return;ensureAudio();const room=scoreScene();
 if(scoreWanted===-1||(scoreActive===room&&room===0&&scoreTracks[0].el.paused)){startScore(room)}
}
document.addEventListener('pointerdown',recoverScore,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)recoverScore()});
window.addEventListener('pageshow',recoverScore);
$('music').onclick=toggleMusic;$('titleMusic').onclick=toggleMusic;
$('title').addEventListener('click',e=>{if(e.target.closest('button'))return;usePlaybackSession();ensureAudio();if(!musicOn||scoreWanted!==0||scoreTracks[0].el.paused){musicTouched=false;musicOn=true;startScore(0)}});
$('summaryClose').onclick=dismissSummary;$('runSummary').addEventListener('cancel',e=>{e.preventDefault();dismissSummary()});
$('enter').onclick=()=>{usePlaybackSession();prepareScore();preloadEffects();entered=true;$('title').hidden=true;if(!musicTouched)musicOn=true;render();if(musicOn&&scoreWanted!==scoreScene())startScore(scoreScene());if(p.lastSummary)showRunSummary(p.lastSummary)};
window.addEventListener('resize',()=>renderSweepLinks());
$('returnHome').onclick=()=>{if(busy)return;withdrawArmed=false;renderActions();$('title').hidden=false;$('enter').textContent='CONTINUE';syncScore();};$('rulesBtn').onclick=()=>$('rules').showModal();$('rulesClose').onclick=()=>$('rules').close();$('forgeClose').onclick=()=>$('forge').close();$('primary').onclick=()=>p.run?deeper():descend();$('secondary').onclick=returnCamp;if(p.run||p.bank>0)$('enter').textContent='CONTINUE';updateMusic();render();preloadEffects();musicOn=true;startScore(0)
