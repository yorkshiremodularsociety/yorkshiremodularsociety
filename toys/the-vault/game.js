'use strict';
const $=id=>document.getElementById(id),pick=a=>a[Math.floor(Math.random()*a.length)],N=6;
const roles={
 blade:{name:'Blade',c:'#dfa89d',path:'M7 25 24 8 28 4 27 10 10 27M6 20l7 7M5 29l4-4M21 7l5 5'},
 ward:{name:'Ward',c:'#aabfcd',path:'M16 4 26 8v9c0 7-6 11-10 13C12 28 6 24 6 17V8Z M16 9v15M11 14h10'},
 rune:{name:'Rune',c:'#c9b8e4',path:'M16 3 27 16 16 29 5 16Z M16 9l5 7-5 7-5-7Z M16 3v6m0 14v6'},
 lantern:{name:'Lantern',c:'#e2d2a0',path:'M12 8V5h8v3M10 10h12l4 16H6Z M16 12v11M12 17h8M8 26h16'},
 key:{name:'Key',c:'#a7d9cf',path:'M19 14a6.5 6.5 0 1 0-9-9 6.5 6.5 0 0 0 9 9Zm0 0L28 23m-4-4-4 4m1-7-3 3'},
 echo:{name:'Echo',c:'#b0d7ad',path:'M17 7a9 9 0 0 0 0 18M17 11a5 5 0 0 0 0 10M22 4a13 13 0 0 1 0 24 M22 9a8 8 0 0 1 0 14'},
};
const threats={
 fang:{name:'Fang',role:'blade',c:roles.blade.c,desc:'Blade',path:'M5 6 12 13 16 5l4 8 7-7-2 15-9 7-9-7Z M8 19l8 4 8-4'},
 stone:{name:'Sentinel',role:'ward',c:roles.ward.c,desc:'Ward',path:'M16 4 27 10 27 23 16 29 5 23V10Z M16 4v25M5 10l11 7 11-7M5 23l11-6 11 6'},
 veil:{name:'Wraith',role:'rune',c:roles.rune.c,desc:'Rune',path:'M16 4c-6 0-10 5-10 11v12l5-4 5 5 5-5 5 4V15c0-6-4-11-10-11Zm-5 11h2m6 0h2 M16 17v4'},
 rift:{name:'Rift',role:'lantern',c:roles.lantern.c,desc:'Lantern',path:'M16 3 26 9v14l-10 6-10-6V9Z M16 7l5 9-5 9-5-9Z M16 7v18'},
 cache:{name:'Cache',role:'key',c:roles.key.c,desc:'Key · treasure',path:'M5 13h22v13H5Zm0 0 3-7h16l3 7M5 18h22M14 16h4v5h-4Z'},
 spring:{name:'Spring',role:'echo',c:roles.echo.c,desc:'Restore a die',path:'M16 4C14 10 9 14 9 20a7 7 0 0 0 14 0c0-6-5-10-7-16Zm-4 16a4 4 0 0 0 4 4 M5 29h22'},
};
const mats={
 quartz:{name:'Quartz',cost:0,c:'#cfd4de',tier:1,deck:['blade','ward','rune','lantern','key','echo'],desc:'One of each adventurer.'},
 moss:{name:'Moss',cost:4,c:'#a8ccad',tier:1,deck:['blade','ward','ward','rune','echo','echo'],desc:'Two Wards and two Echoes. Recovery and defence.'},
 ember:{name:'Ember',cost:8,c:'#e7a48e',tier:2,deck:['blade','blade','blade','ward','lantern','lantern'],desc:'Three Blades and two Lanterns. Strong against Fangs.'},
 opal:{name:'Opal',cost:8,c:'#b8ccff',tier:2,deck:['rune','rune','rune','ward','key','lantern'],desc:'Three Runes. Strong against Wraiths.'},
 obsidian:{name:'Obsidian',cost:15,c:'#c0afd9',tier:3,deck:['ward','ward','ward','blade','rune','lantern'],desc:'Three Wards. Strong against Sentinels.'},
 aether:{name:'Aether',cost:24,c:'#e1d8af',tier:4,deck:['lantern','lantern','lantern','key','key','echo'],desc:'Three Lanterns, two Keys, one Echo.'}
};
const realmNames=['THE OUTER VAULT','THE SUNKEN HALL','THE VEIL','THE QUIET BELOW','THE DEEP'];
const fresh=()=>({bank:0,best:0,loadout:Array(N).fill('quartz'),run:null,last:'',track:0});
let p=fresh(),selected=new Set(),restoreTarget=null,busy=false,entered=false,forgeIndex=0,musicOn=false;
function load(){try{const raw=localStorage.getItem('yms-vault-party-v1');let d=JSON.parse(raw);if(d&&d.loadout?.length===N&&d.loadout.every(t=>mats[t])&&Number.isFinite(d.bank)){p={...fresh(),...d};return}
const old=JSON.parse(localStorage.getItem('yms-vault-depth-v1'));if(old&&Array.isArray(old.loadout)){p.bank=Math.max(0,Number(old.bank)||0)+(old.run?.phase==='cleared'?Math.max(0,Number(old.run.found)||0):0);p.best=Math.max(0,Number(old.best)||0);p.track=Number(old.track)||0;p.loadout=Array.from({length:N},(_,i)=>mats[old.loadout[i]]?old.loadout[i]:'quartz');}}catch(_){}}
function save(){try{localStorage.setItem('yms-vault-party-v1',JSON.stringify(p))}catch(_){}}
load();save();
function rollParty(material){return {material,role:pick(mats[material].deck),spent:false}}
function rollDungeon(depth){let n=Math.min(7,3+Math.floor((depth-1)/2)),pool=depth<3?['fang','stone','veil','cache','spring','cache']:['fang','stone','veil','cache','spring','rift'];return Array.from({length:n},()=>({kind:pick(pool),resolved:false}))}
function newRun(){return{depth:1,found:0,party:p.loadout.map(rollParty),dungeon:rollDungeon(1),bonus:false,log:''}}
function isThreat(d){return !['cache','spring'].includes(d.kind)}
function unresolved(){return p.run?.dungeon.filter(x=>isThreat(x)&&!x.resolved).length||0}
function ready(){return !!p.run&&unresolved()===0}
function available(){return p.run?.party.filter(x=>!x.spent).length||0}
function spentCount(){return p.run?.party.filter(x=>x.spent).length||0}
function awardFloor(){if(p.run&&ready()&&!p.run.bonus){let r=p.run;r.bonus=true;r.found+=1+Math.floor(r.depth/2);p.best=Math.max(p.best,r.depth);r.log=r.log?r.log+' · chamber cleared.':'Chamber cleared.'}}
const selectedParty=()=>[...selected].filter(i=>!p.run.party[i].spent);
function spendFor(kind){if(!p.run)return null;let ids=selectedParty();if(!ids.length)return null;const req=threats[kind].role;let matched=ids.find(i=>p.run.party[i].role===req||(isThreat({kind})&&p.run.party[i].role==='lantern'));if(matched!==undefined)return[matched];return ids.length>=2?ids.slice(0,2):null}
function glyph(path){return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'"/></svg>'}
function cubeEl(role,path,mat){let box=document.createElement('span');box.className='cube';let g=document.createElement('span');g.className='glyph';g.innerHTML=glyph(path);box.append(g);return box}
function style(el,role,mat){el.style.setProperty('--glyph',role.c);el.style.setProperty('--rim',mat?.c||role.c)}
function partyDie(d,i,camp){let mat=mats[d.material],role=camp?{name:mat.name,c:mat.c,path:'M16 4 27 10v12l-11 6-11-6V10Z M16 4v24M5 10l11 6 11-6'}:roles[d.role];let b=document.createElement('button');b.className='die tier'+mat.tier+(selected.has(i)?' chosen':'')+(d.spent?' spent':'');if(d.spent&&restoreTarget!==null)b.classList.add('recover');style(b,role,mat);b.append(cubeEl(role,role.path,mat));let name=document.createElement('span');name.className='name';name.textContent=camp?mat.name:role.name;b.append(name);if(!camp&&mat.name!=='Quartz'){let s=document.createElement('span');s.className='material-name';s.textContent=mat.name;b.append(s)}
b.setAttribute('aria-label',camp?'Attune '+mat.name+' die '+(i+1):role.name+' companion '+(i+1)+(d.spent?', exhausted':''));if(!camp)b.setAttribute('aria-pressed',String(selected.has(i)));
b.disabled=busy||(!camp&&d.spent&&restoreTarget===null&&!canRecallSelected());
b.onclick=()=>camp?showForge(i):partyTap(i);return b}
function canRecallSelected(){return !!p.run&&selectedParty().length===1&&p.run.party[selectedParty()[0]].role==='echo'}
function dungeonDie(d,i){let role=threats[d.kind],b=document.createElement('button');b.className='die dungeon'+(d.resolved?' resolved':'');style(b,role,null);b.append(cubeEl(role,role.path));let name=document.createElement('span');name.className='name';name.textContent=role.name;b.append(name);let small=document.createElement('span');small.className='material-name';small.textContent=d.resolved?'resolved':role.desc;b.append(small);b.disabled=busy||d.resolved;
let can=!d.resolved&&((isThreat(d)&&spendFor(d.kind))||(!isThreat(d)&&ready()&&(d.kind==='spring'&&spentCount()||d.kind==='cache'&&spendFor('cache'))));if(can)b.classList.add('target');if(restoreTarget===i)b.classList.add('chosen');
b.setAttribute('aria-label',role.name+' dungeon die '+(i+1)+(d.resolved?', resolved':', '+role.desc));b.onclick=()=>dungeonTap(i);return b}
function renderDice(){const camp=!p.run,party=camp?p.loadout.map(material=>({material,spent:false})):p.run.party;$('partyDice').replaceChildren(...party.map((d,i)=>partyDie(d,i,camp)));if(p.run)$('dungeonDice').replaceChildren(...p.run.dungeon.map(dungeonDie));else $('dungeonDice').replaceChildren()}
function btn(id,label,sub='',disabled=false,hide=false){let b=$(id);b.hidden=hide;b.disabled=disabled;b.replaceChildren(document.createTextNode(label));if(sub){let s=document.createElement('small');s.textContent=sub;b.append(s)}}
function renderActions(){let r=p.run,camp=!r;$('bank').textContent=p.bank;$('foundStat').hidden=camp;$('found').textContent=r?.found||0;$('depth').textContent=camp?(p.best?String(p.best).padStart(2,'0'):'—'):String(r.depth).padStart(2,'0');$('depthLabel').textContent=camp?' / SAFE ROOM':'';
$('safeRoom').hidden=!camp;$('dungeon').hidden=camp;
$('deckLabel').textContent=camp?'YOUR PARTY':'ADVENTURERS';$('deckDetail').textContent=camp?'':available()+' remaining';$('note').textContent=camp?(p.last||'Take your time.'):r.log;
if(camp){$('hint').textContent='Tap a die to change its material.';btn('primary','DESCEND','Roll your party',busy);btn('secondary','','',true,true);return}
let remaining=unresolved(),done=remaining===0;$('realm').textContent=realmNames[Math.min(4,Math.floor((r.depth-1)/3))];$('roomTitle').textContent=done?'The chamber is quiet.':remaining===1?'1 threat remains.':remaining+' threats remain.';$('roomHint').textContent=done?'Claim caches and springs, or move on.':'Match a companion to its threat.';
if(restoreTarget!==null)$('hint').textContent='Choose an exhausted companion to restore.';
else if(canRecallSelected()&&spentCount())$('hint').textContent='Tap an exhausted companion to recall it, or use Echo as an offering.';
else if(selectedParty().length)$('hint').textContent='Tap a dungeon die · '+selectedParty().map(i=>roles[r.party[i].role].name).join(' + ')+' selected';
else if(done)$('hint').textContent='Spend a Key on a cache, or tap a spring to restore a die.';
else $('hint').textContent='Tap a companion, then a matching threat.';
btn('primary','DEEPER',done?'Roll next chamber':'Clear threats first',busy||!done||available()===0);
btn('secondary',done?'RETURN':'WITHDRAW',done?'Keep '+r.found+' echoes':'Lose '+r.found+' found echoes',busy);
}
function render(){renderDice();renderActions()}
function animate(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function partyTap(i){let r=p.run,d=r?.party[i];if(!r||busy||!d)return;
if(d.spent&&(restoreTarget!==null||canRecallSelected())){
 if(restoreTarget!==null){r.dungeon[restoreTarget].resolved=true;r.log='The spring restores a companion.';restoreTarget=null;}else{let e=selectedParty()[0];r.party[e].spent=true;r.log='Echo calls a companion back.';}
 r.party[i]=rollParty(d.material);selected.clear();save();render();return;}
if(d.spent)return;restoreTarget=null;if(selected.has(i))selected.delete(i);else{if(selected.size>=2)selected.delete([...selected][0]);selected.add(i)}render()}
function dungeonTap(i){let r=p.run,d=r?.dungeon[i];if(!r||busy||!d||d.resolved)return;if(!isThreat(d)&&!ready()){r.log='Resolve the threats first.';renderActions();return}
if(d.kind==='spring'){if(!spentCount()){r.log='No exhausted companions to restore yet.';renderActions();return}selected.clear();restoreTarget=i;render();return}
let cost=spendFor(d.kind);if(!cost){r.log=d.kind==='cache'?'Choose a Key, or any two companions.':'Choose '+threats[d.kind].desc+', a Lantern, or any two companions.';renderActions();return}
cost.forEach(j=>r.party[j].spent=true);d.resolved=true;selected.clear();restoreTarget=null;let points=d.kind==='cache'?3:d.kind==='rift'?2:1;r.found+=points;r.log='+'+points+' '+(points===1?'echo':'echoes')+(d.kind==='cache'?' · cache opened':'');awardFloor();save();render()
}
async function animateDice(includeParty){busy=true;render();let targets=[...$('dungeonDice').children,...(includeParty?[...$('partyDice').children]:[])];targets.forEach(n=>n.classList.add('rolling'));try{let dungeon=[...$('dungeonDice').children],party=[...$('partyDice').children];for(let j=0;j<5;j++){dungeon.forEach((el,i)=>{let t=pick(Object.values(threats));el.querySelector('.glyph').innerHTML=glyph(t.path)});if(includeParty)party.forEach(el=>{let t=pick(Object.values(roles));el.querySelector('.glyph').innerHTML=glyph(t.path)});await new Promise(r=>setTimeout(r,90))}}finally{busy=false;render()}}
async function descend(){if(!entered||busy||p.run)return;p.run=newRun();p.last='';selected.clear();restoreTarget=null;awardFloor();save();animate($('scene'),'arrive');await animateDice(true)}
async function deeper(){let r=p.run;if(!r||!ready()||busy||!available())return;r.depth++;r.dungeon=rollDungeon(r.depth);r.bonus=false;r.log='';selected.clear();restoreTarget=null;awardFloor();save();animate($('scene'),'arrive');await animateDice(false)}
function returnCamp(){let r=p.run;if(!r||busy)return;let gained=ready()?r.found:0;p.bank+=gained;p.last=gained?gained+' echoes carried home.':'You are safe here.';p.run=null;selected.clear();restoreTarget=null;save();render();animate($('scene'),'arrive')}
function showForge(i){if(p.run||busy)return;forgeIndex=i;let cur=p.loadout[i];$('forgeIndex').textContent=i+1;$('forgeTitle').textContent=mats[cur].name;let host=$('materials');host.replaceChildren();Object.entries(mats).filter(([k])=>k!=='quartz').forEach(([key,m])=>{let b=document.createElement('button');b.className='material';b.style.setProperty('--colour',m.c);b.disabled=cur===key||p.bank<m.cost;b.innerHTML='<span class="gem">'+glyph(roles[m.deck[0]].path)+'</span><span class="words"><strong>'+m.name+'</strong><small>'+m.desc+'</small></span><span class="price">'+(cur===key?'CURRENT':m.cost+' ◇')+'</span>';b.onclick=()=>{if(p.run||p.bank<m.cost||p.loadout[i]===key)return;p.bank-=m.cost;p.loadout[i]=key;p.last=m.name+' attuned.';save();$('forge').close();render()};host.append(b)});$('forge').showModal()}
const ruleTexts={blade:'Fang',ward:'Sentinel',rune:'Wraith',lantern:'Any threat',key:'Cache',echo:'Recall'};
$('rulesIcons').replaceChildren(...Object.entries(roles).map(([k,r])=>{let item=document.createElement('div');item.className='rule';item.style.setProperty('--colour',r.c);item.innerHTML=glyph(r.path)+'<span><b>'+r.name+'</b> · '+ruleTexts[k]+'</span>';return item}));
const playlist=[{name:'0369',src:'https://yorkshiremodularsociety.com/audio/0369.mp3'},{name:'0312',src:'https://yorkshiremodularsociety.com/audio/0312.mp3'}], audio=$('soundtrack');audio.volume=.5;let track=Math.abs(Number(p.track)||0)%playlist.length;audio.src=playlist[track].src;
function updateMusic(){$('track').textContent=playlist[track].name;$('music').setAttribute('aria-pressed',String(musicOn))}async function playMusic(){try{await audio.play();musicOn=true}catch(_){musicOn=false}updateMusic()}function switchTrack(auto=false){track=(track+1)%playlist.length;p.track=track;let play=musicOn||auto;audio.src=playlist[track].src;save();updateMusic();if(play)playMusic()}
audio.addEventListener('ended',()=>switchTrack(true));$('music').onclick=()=>{if(musicOn){audio.pause();musicOn=false;updateMusic()}else playMusic()};$('nextTrack').onclick=()=>switchTrack();$('enter').onclick=()=>{entered=true;$('title').hidden=true;render();playMusic()};$('returnHome').onclick=()=>{if(busy)return;$('title').hidden=false;$('enter').textContent='CONTINUE';};$('rulesBtn').onclick=()=>$('rules').showModal();$('rulesClose').onclick=()=>$('rules').close();$('forgeClose').onclick=()=>$('forge').close();$('primary').onclick=()=>p.run?deeper():descend();$('secondary').onclick=returnCamp;if(p.run||p.bank>0)$('enter').textContent='CONTINUE';updateMusic();render()
