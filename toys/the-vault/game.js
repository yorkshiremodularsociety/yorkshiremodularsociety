'use strict';
const $=id=>document.getElementById(id),pick=a=>a[Math.floor(Math.random()*a.length)],N=6;
const roles={
 blade:{name:'Fighter',c:'#dfa89d',ink:'#663d35',path:'M7 25 24 8 28 4 27 10 10 27M6 20l7 7M5 29l4-4M21 7l5 5'},
 ward:{name:'Cleric',c:'#aabfcd',ink:'#344b5a',path:'M16 3v26M8 11h16M12 4h8M10 28h12M6 11l2-4 2 4-2 4ZM22 11l2-4 2 4-2 4Z'},
 rune:{name:'Wizard',c:'#c9b8e4',ink:'#554365',path:'M5 25h22L18 5l-5 11-4 2Zm3-4 15 2M20 13l3-2m-2 6 5-1'},
 lantern:{name:'Champion',c:'#e2d2a0',ink:'#635025',path:'M5 11 11 15 16 5 21 15 27 11l-3 14H8Z M8 21h16M12 25v3m8-3v3'},
 key:{name:'Thief',c:'#a7d9cf',ink:'#28584e',path:'M19 14a6.5 6.5 0 1 0-9-9 6.5 6.5 0 0 0 9 9Zm0 0L28 23m-4-4-4 4m1-7-3 3'},
 echo:{name:'Bard',c:'#b0d7ad',ink:'#365c38',path:'M10 10v14c-5-2-6 5-1 5l4-2V12l11-4v12c-5-2-6 5-1 5l4-2V4Z'},
};
const dragonPath='M6 25 11 17 5 10l8 4 4-9 2 8 8-6-3 10 3 5-7-3-5 5-2 5-3-7-4 3Zm10-10 4 1';
const threats={
 fang:{name:'Goblin',role:'blade',c:roles.blade.c,ink:roles.blade.ink,desc:'Fighter',path:'M4 8 12 12 16 7l4 5 8-4-4 15-8 6-8-6Z M9 17l4 1m6 0 4-1M11 23l5 2 5-2'},
 stone:{name:'Skeleton',role:'ward',c:roles.ward.c,ink:roles.ward.ink,desc:'Cleric',path:'M16 4C9 4 5 9 5 16v6l5 1v5h12v-5l5-1v-6C27 9 23 4 16 4ZM9 15h4v4H9Zm10 0h4v4h-4ZM14 22l2-3 2 3m-5 2v4m6-4v4'},
 veil:{name:'Ooze',role:'rune',c:roles.rune.c,ink:roles.rune.ink,desc:'Wizard',path:'M3 25 6 18 9 17 11 10 17 5 22 10 24 17 28 21l1 6H3ZM11 20h2m7 0h2M14 24l4-1'},
 rift:{name:'Dragon',role:'dragon',c:'#dfab88',ink:'#5e3824',desc:'3 different heroes',path:dragonPath},
 omen:{name:'Dragon omen',role:'dragon',c:'#b49b83',ink:'#5e3824',desc:'To the lair',path:dragonPath},
 cache:{name:'Treasure',role:'key',c:roles.key.c,ink:roles.key.ink,desc:'Thief',path:'M5 13h22v13H5Zm0 0 3-7h16l3 7M5 18h22M14 16h4v5h-4Z'},
 spring:{name:'Potion',role:'echo',c:roles.echo.c,ink:roles.echo.ink,desc:'Restore a hero',path:'M12 4h8v7l5 5c4 5 0 12-9 12S3 21 7 16l5-5ZM9 19h14M11 4h10'},
};
const mats={
 quartz:{name:'Quartz',cost:0,c:'#cfd4de',tier:1,sides:6,deck:['blade','ward','rune','lantern','key','echo'],desc:'One of each hero.'},
 moss:{name:'Moss',cost:4,c:'#a8ccad',tier:2,sides:8,deck:['blade','ward','ward','rune','echo','echo','key','lantern'],desc:'Two Clerics and two Bards. Recovery and defence.'},
 ember:{name:'Ember',cost:8,c:'#e7a48e',tier:2,sides:8,deck:['blade','blade','blade','ward','rune','key','lantern','lantern'],desc:'Three Fighters and two Champions.'},
 opal:{name:'Opal',cost:10,c:'#b8ccff',tier:3,sides:10,deck:['rune','rune','rune','rune','ward','key','key','lantern','lantern','echo'],desc:'Four Wizards, two Thieves, two Champions.'},
 obsidian:{name:'Obsidian',cost:15,c:'#c0afd9',tier:4,sides:12,deck:['ward','ward','ward','ward','blade','blade','rune','rune','lantern','lantern','key','echo'],desc:'Four Clerics, two Fighters, two Wizards.'},
 aether:{name:'Aether',cost:24,c:'#e1d8af',tier:5,sides:20,deck:['lantern','lantern','lantern','lantern','lantern','lantern','lantern','lantern','key','key','key','key','echo','echo','echo','blade','blade','ward','ward','rune'],desc:'Eight Champions. A rare, versatile die.'}
};
const sets={
 metallic:{name:'Metallic',light:'#b3b9c1',mid:'#7b818b',dark:'#414650',edge:'#282f39',shine:'#d9dde0',ink:'#181d26',label:'Brushed titanium'},
 stone:{name:'Stone',light:'#e3ded0',mid:'#ccc5b4',dark:'#9d968a',edge:'#777166',shine:'#fffae9',ink:'#322f2a',label:'Weathered ivory'},
 glass:{name:'Glass',light:'#c3e9ee',mid:'#689aa9',dark:'#27454f',edge:'#15303a',shine:'#e4ffff',ink:'#e9f9f6',label:'Smoky sea glass'},
 amethyst:{name:'Amethyst',light:'#cfb3e0',mid:'#977da9',dark:'#4c355d',edge:'#30223d',shine:'#e8d2f9',ink:'#efe4f6',label:'Polished violet crystal'},
 holo:{name:'Holographic',light:'#ccf6ed',mid:'#c8b0e8',dark:'#8caad7',edge:'#6459a0',shine:'#fff0c3',ink:'#302a55',label:'Reach depth 5'},
 neon:{name:'Neon',light:'#344743',mid:'#142b29',dark:'#071c19',edge:'#03100e',shine:'#4dfcac',ink:'#9dffb6',label:'Defeat a dragon'}
};
const dungeonSet={light:'#5c555f',mid:'#352f38',dark:'#17141c',edge:'#0b0910',shine:'#938593',ink:'#dfe0e4'};
const realmNames=['THE OUTER VAULT','THE SUNKEN HALL','THE VEIL','THE QUIET BELOW','THE DEEP'];
const fresh=()=>({bank:0,best:0,loadout:Array(N).fill('quartz'),run:null,last:'',track:0,set:'metallic',dragons:0});
let p=fresh(),selected=new Set(),restoreTarget=null,busy=false,entered=false,forgeIndex=0,musicOn=false;
function load(){try{const raw=localStorage.getItem('yms-vault-party-v1');let d=JSON.parse(raw);if(d&&d.loadout?.length===N&&d.loadout.every(t=>mats[t])&&Number.isFinite(d.bank)){p={...fresh(),...d};return}
const old=JSON.parse(localStorage.getItem('yms-vault-depth-v1'));if(old&&Array.isArray(old.loadout)){p.bank=Math.max(0,Number(old.bank)||0)+(old.run?.phase==='cleared'?Math.max(0,Number(old.run.found)||0):0);p.best=Math.max(0,Number(old.best)||0);p.track=Number(old.track)||0;p.loadout=Array.from({length:N},(_,i)=>mats[old.loadout[i]]?old.loadout[i]:'quartz');}}catch(_){}}
function save(){try{localStorage.setItem('yms-vault-party-v1',JSON.stringify(p))}catch(_){}}
load();if(!sets[p.set])p.set='metallic';if(p.run){p.run.omen=p.run.omen||0;}save();
function rollParty(material){return {material,role:pick(mats[material].deck),spent:false}}
function rollDungeon(r){let n=Math.min(7,3+Math.floor((r.depth-1)/2)),pool=['fang','stone','veil','cache','spring','rift'];let ds=[];for(let i=0;i<n;i++){let kind=pick(pool);if(kind==='rift'){r.omen++;if(r.omen===3){r.omen=0;ds.push({kind:'rift',resolved:false})}else ds.push({kind:'omen',resolved:true})}else ds.push({kind,resolved:false})}return ds}
function newRun(){let r={depth:1,found:0,party:p.loadout.map(rollParty),dungeon:[],omen:0,bonus:false,log:''};r.dungeon=rollDungeon(r);return r}
function isThreat(d){return !['cache','spring','omen'].includes(d.kind)}
function normalThreats(){return p.run?.dungeon.filter(x=>isThreat(x)&&x.kind!=='rift'&&!x.resolved).length||0}
function unresolved(){return p.run?.dungeon.filter(x=>isThreat(x)&&!x.resolved).length||0}
function ready(){return !!p.run&&unresolved()===0}
function available(){return p.run?.party.filter(x=>!x.spent).length||0}
function spentCount(){return p.run?.party.filter(x=>x.spent).length||0}
function awardFloor(){if(p.run&&ready()&&!p.run.bonus){let r=p.run;r.bonus=true;r.found+=1+Math.floor(r.depth/2);p.best=Math.max(p.best,r.depth);r.log=r.log?r.log+' · clear':'Clear';if(r.depth===5&&p.best===5&&!p.holoNotice){p.holoNotice=true;r.log+=' · Holographic set unlocked'}}}
const selectedParty=()=>[...selected].filter(i=>!p.run.party[i].spent);
function spendFor(kind){if(!p.run)return null;let ids=selectedParty();if(!ids.length)return null;if(kind==='rift'){if(normalThreats()||ids.length!==3||new Set(ids.map(i=>p.run.party[i].role)).size!==3)return null;return ids}const req=threats[kind].role;let matched=ids.find(i=>p.run.party[i].role===req||(isThreat({kind})&&p.run.party[i].role==='lantern'));if(matched!==undefined)return[matched];return ids.length>=2?ids.slice(0,2):null}
function glyph(path){return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'"/></svg>'}
let serial=0;
function rngFor(seed){let a=(seed+1)*2654435761>>>0;return ()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)/4294967296}}
function placeDie(b,i,camp,dungeon=false){
 const rnd=rngFor((dungeon?91+(p.run?.depth||1)*29:camp?43:17)+i*13);
 b.style.setProperty('--rest',((rnd()-.5)*49).toFixed(1)+'deg');
 b.style.setProperty('--drift-x',((rnd()-.5)*28).toFixed(1)+'px');
 b.style.setProperty('--drift-y',((rnd()-.5)*28).toFixed(1)+'px');
 b.style.setProperty('--size-offset',(0.94+rnd()*.12).toFixed(3));
}
const forms={
 6:{outline:'M16 17 29 7H80Q86 7 89 12L89 67Q89 73 84 78L75 88H18Q12 88 12 82V23Q12 19 16 17Z',top:'M16 17 29 7H80Q86 7 89 12L76 22H19Z',side:'M77 22 89 12V67Q89 73 84 78L75 88V27Z',front:'M18 17H72Q78 17 78 23V80Q78 86 72 86H18Q12 86 12 80V23Q12 17 18 17Z',bevel:'M18 20H72Q75 20 75 24V79Q75 83 71 83H19Q15 83 15 79V24Q15 20 18 20Z',mark:'M20 23H67'},
 8:{outline:'M50 4 92 43 50 96 8 43Z',top:'M50 4 92 43 50 46 8 43Z',side:'M92 43 50 96 50 46Z',front:'M8 43 50 46 50 96Z',bevel:'M50 9 86 43 50 90 14 43Z',mark:'M50 8 83 39'},
 10:{outline:'M50 4 91 34 83 70 50 96 17 70 9 34Z',top:'M50 4 91 34 50 25 9 34Z',side:'M91 34 83 70 50 96 67 65 67 43Z',front:'M50 25 67 43 67 65 50 81 33 65 33 43Z',bevel:'M50 9 85 35 78 68 50 90 22 68 15 35Z',mark:'M50 9 80 32'},
 12:{outline:'M50 4 80 13 94 39 91 68 70 90 36 96 10 74 5 42 18 16Z',top:'M50 4 80 13 94 39 72 39 50 25 28 40 5 42 18 16Z',side:'M94 39 91 68 70 90 62 71 72 39Z',front:'M50 25 72 40 63 70 36 70 28 40Z',bevel:'M50 9 77 17 89 40 86 66 68 85 37 90 15 72 10 43 22 20Z',mark:'M50 9 77 17'},
 20:{outline:'M50 3 89 24 97 66 50 97 3 66 11 24Z',top:'M50 3 89 24 50 29 11 24Z',side:'M89 24 97 66 50 97 72 68 50 29Z',front:'M50 29 72 68 28 68Z',bevel:'M50 8 85 28 91 64 50 91 9 64 15 28Z',mark:'M50 8 85 28'}
};
function cubeEl(role,path,mat,skinName=null,side=null,seed=1){let box=document.createElement('span'),sides=side||mat?.sides||6,form=forms[sides]||forms[6],skin=skinName?sets[skinName]:mat?sets[p.set]:dungeonSet,id='die'+(++serial);
 box.className='cube cube-d'+sides;const rng=rngFor(seed*23+sides);box.style.setProperty('--ink',mat?skin.ink:role.c);box.style.setProperty('--roll-light',skin.light);box.style.setProperty('--roll-mid',skin.mid);box.style.setProperty('--roll-dark',skin.dark);box.style.setProperty('--roll-shine',skin.shine);
 if(skinName==='neon'||(!skinName&&mat&&p.set==='neon'))box.classList.add('neon');
 if(skinName==='holo'||(!skinName&&mat&&p.set==='holo'))box.classList.add('holo');
 let art=document.createElement('span');art.className='die-form';
 const finish=skinName||(mat?p.set:'dungeon');const spectral=finish==='holo'?'<stop stop-color="#c6f6eb"/><stop offset=".24" stop-color="#e7d2ef"/><stop offset=".48" stop-color="#c3b2e8"/><stop offset=".7" stop-color="#d9e9bc"/><stop offset="1" stop-color="#748fb9"/>':null;const grad=['<linearGradient id="'+id+'a" x1="0" y1="0" x2=".9" y2="1">'+(spectral||'<stop stop-color="'+skin.light+'"/><stop offset=".42" stop-color="'+skin.mid+'"/><stop offset="1" stop-color="'+skin.dark+'"/>')+'</linearGradient>','<linearGradient id="'+id+'b" x1="0" y1="0" x2="1" y2=".7"><stop stop-color="'+skin.shine+'"/><stop offset="1" stop-color="'+skin.mid+'"/></linearGradient>','<linearGradient id="'+id+'c" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+skin.dark+'"/><stop offset="1" stop-color="'+skin.edge+'"/></linearGradient>'].join('');
 let pattern=finish==='metallic'?'<path d="M0 1H8M0 4H8M0 7H8" stroke="#ffffff" stroke-opacity=".13" stroke-width=".35"/>':finish==='stone'?'<circle cx="1" cy="2" r=".4" fill="#342c26" opacity=".14"/><circle cx="5" cy="6" r=".7" fill="#241e19" opacity=".08"/><circle cx="7" cy="1" r=".4" fill="#fff" opacity=".45"/>':finish==='glass'||finish==='amethyst'?'<path d="M1 8 7 1M0 3 3 0" stroke="#fff" stroke-opacity=".12" stroke-width=".45"/>':'';
 const offX=Math.floor(rng()*60),offY=Math.floor(rng()*60);
 // Uneven natural edge wear, with tiny chips along exposed corners.
 const n1=(1.2+rng()*1.8).toFixed(1),n2=(1.1+rng()*2.1).toFixed(1);
 const chip=sides===6?'<path d="M13 27l'+n1+' -3 2 -3-4 1z M75 77l-2 '+n2+'-3 2 5 -1z" fill="'+skin.edge+'" opacity=".56"/><path d="M16 22l2 -1m52 61 3 -1" stroke="'+skin.shine+'" opacity=".55" stroke-width=".7"/>':'';

 const surface='<image href="wear.webp" x="-'+offX+'" y="-'+offY+'" width="176" height="176" opacity="'+(finish==='stone'?.68:finish==='glass'?.30:finish==='dungeon'?.46:.48)+'" style="mix-blend-mode:soft-light"/>';
 let flecks='',scrapes='';
 for(let j=0;j<30;j++){let x=9+rng()*83,y=11+rng()*78,r=.12+rng()*.68;flecks+='<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+r.toFixed(2)+'" fill="'+(rng()<.6?skin.edge:skin.shine)+'" opacity="'+(.08+rng()*.26).toFixed(2)+'"/>';}
 for(let j=0;j<7;j++){let x=13+rng()*65,y=16+rng()*65;let dx=2+rng()*11,dy=(rng()-.5)*6;scrapes+='<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+dx.toFixed(1)+' '+dy.toFixed(1)+'" stroke="'+(j%2?skin.shine:skin.edge)+'" opacity="'+(.12+rng()*.22).toFixed(2)+'" stroke-width="'+(.2+rng()*.37).toFixed(2)+'" stroke-linecap="round"/>'}
 const reflective=['glass','amethyst','holo'].includes(finish);
 const spec=reflective?'<path d="M17 29Q32 17 67 22L49 37 18 53Z" fill="'+skin.shine+'" opacity=".12"/><path d="M30 78 71 48 77 62 65 86Z" fill="'+skin.light+'" opacity=".16"/>':'';
 const veins=finish==='amethyst'||finish==='stone'?'<path d="M5 34Q26 41 37 29T66 31 93 19M8 72Q24 61 45 64T83 47" stroke="'+skin.shine+'" stroke-width="1.4" fill="none" opacity=".19"/><path d="M9 35Q27 35 42 30T68 35 93 20M8 75Q28 61 44 67T83 50" stroke="'+skin.edge+'" stroke-width="2.2" fill="none" opacity=".18"/>':finish==='glass'?'<path d="M14 22Q30 8 78 18L68 26 24 27Z" fill="'+skin.shine+'" opacity=".19"/><path d="M58 72Q80 50 77 30L82 40 74 80 52 86Z" fill="'+skin.shine+'" opacity=".26"/><circle cx="31" cy="52" r="1.4" fill="none" stroke="'+skin.shine+'" opacity=".4"/><circle cx="64" cy="66" r=".8" fill="none" stroke="'+skin.shine+'" opacity=".45"/>':'';

 art.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><defs>'+grad+
 '<clipPath id="'+id+'clip"><path d="'+form.outline+'"/></clipPath><linearGradient id="'+id+'rim" x1=".12" y1="0" x2=".85" y2="1"><stop stop-color="'+skin.shine+'" stop-opacity=".83"/><stop offset=".45" stop-color="'+skin.light+'" stop-opacity=".22"/><stop offset="1" stop-color="'+skin.edge+'" stop-opacity=".78"/></linearGradient><radialGradient id="'+id+'spec" cx=".33" cy=".20" r=".85"><stop stop-color="'+skin.shine+'" stop-opacity=".24"/><stop offset=".5" stop-color="'+skin.shine+'" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs><path d="'+form.outline+'" fill="'+skin.edge+'" stroke="'+skin.edge+'" stroke-width="1.6" stroke-linejoin="round"/><path d="'+form.top+'" fill="url(#'+id+'b)" stroke="'+skin.light+'" stroke-width=".55"/><path d="'+form.side+'" fill="url(#'+id+'c)" stroke="'+skin.edge+'" stroke-width=".7"/><path d="'+form.front+'" fill="url(#'+id+'a)" stroke="'+skin.dark+'" stroke-width=".65"/><g clip-path="url(#'+id+'clip)">'+surface+veins+spec+flecks+scrapes+chip+'<path d="'+form.front+'" fill="url(#'+id+'spec)"/></g><path d="'+form.bevel+'" fill="none" stroke="url(#'+id+'rim)" stroke-width="1.5"/><path d="'+form.mark+'" stroke="'+skin.shine+'" stroke-width=".9" stroke-linecap="round" stroke-opacity=".6"/></svg>';
 box.append(art);let g=document.createElement('span');g.className='glyph';g.innerHTML=glyph(path);box.append(g);return box}
function style(el,role,mat){el.style.setProperty('--glyph',role.c);el.style.setProperty('--rim',mat?.c||role.c)}
function partyDie(d,i,camp){let mat=mats[d.material],role=camp?{name:mat.name,c:mat.c,path:'M16 4 27 10v12l-11 6-11-6V10Z M16 4v24M5 10l11 6 11-6'}:roles[d.role];let b=document.createElement('button');b.className='die tier'+mat.tier+(selected.has(i)?' chosen':'')+(d.spent?' spent':'');if(d.spent&&restoreTarget!==null)b.classList.add('recover');style(b,role,mat);placeDie(b,i,camp);b.append(cubeEl(role,role.path,mat,null,null,1+i));let name=document.createElement('span');name.className='name';name.textContent=camp?'D'+mat.sides:role.name;b.append(name);if(camp||mat.name!=='Quartz'){let s=document.createElement('span');s.className='material-name';s.textContent=mat.name;b.append(s)}
b.setAttribute('aria-label',camp?'Attune '+mat.name+' die '+(i+1):role.name+' companion '+(i+1)+(d.spent?', exhausted':''));if(!camp)b.setAttribute('aria-pressed',String(selected.has(i)));
b.disabled=busy||(!camp&&d.spent&&restoreTarget===null&&!canRecallSelected());
b.onclick=()=>camp?showForge(i):partyTap(i);return b}
function canRecallSelected(){return !!p.run&&selectedParty().length===1&&p.run.party[selectedParty()[0]].role==='echo'}
function dungeonDie(d,i){let role=threats[d.kind],b=document.createElement('button');b.className='die dungeon'+(d.resolved?' resolved':'');style(b,role,null);placeDie(b,i,false,true);b.append(cubeEl(role,role.path,null,null,null,20+i+(p.run?.depth||1)*7));let name=document.createElement('span');name.className='name';name.textContent=role.name;b.append(name);let small=document.createElement('span');small.className='material-name';small.textContent=d.kind==='omen'?'to lair':d.resolved?'resolved':role.desc;b.append(small);b.disabled=busy||d.resolved;
let can=!d.resolved&&((isThreat(d)&&spendFor(d.kind))||(!isThreat(d)&&ready()&&(d.kind==='spring'&&spentCount()||d.kind==='cache'&&spendFor('cache'))));if(can)b.classList.add('target');if(restoreTarget===i)b.classList.add('chosen');
b.setAttribute('aria-label',role.name+' dungeon die '+(i+1)+(d.resolved?', resolved':', '+role.desc));b.onclick=()=>dungeonTap(i);return b}
function renderDice(){const camp=!p.run,party=camp?p.loadout.map(material=>({material,spent:false})):p.run.party;$('partyDice').replaceChildren(...party.map((d,i)=>partyDie(d,i,camp)));if(p.run)$('dungeonDice').replaceChildren(...p.run.dungeon.map(dungeonDie));else $('dungeonDice').replaceChildren()}
function btn(id,label,sub='',disabled=false,hide=false){let b=$(id);b.hidden=hide;b.disabled=disabled;b.replaceChildren(document.createTextNode(label));if(sub){let s=document.createElement('small');s.textContent=sub;b.append(s)}}
function renderActions(){let r=p.run,camp=!r;$('bank').textContent=p.bank;$('foundStat').hidden=camp;$('found').textContent=r?.found||0;$('depth').textContent=camp?(p.best?String(p.best).padStart(2,'0'):'—'):String(r.depth).padStart(2,'0');$('depthLabel').textContent='';$('lairStat').hidden=camp||(!(r.omen||0)&&!r.dungeon.some(x=>x.kind==='rift'&&!x.resolved));$('lair').textContent=r?.dungeon.some(x=>x.kind==='rift'&&!x.resolved)?'AWAKE':(r?.omen||0)+'/3';$('setsBtn').hidden=!camp;$('setsBtn').textContent=sets[p.set].name.toUpperCase()+' SET';
$('safeRoom').hidden=!camp;$('dungeon').hidden=camp;
$('deckLabel').textContent=camp?'Party':'Heroes';$('deckDetail').textContent='';$('note').textContent=camp?(p.last||''):r.log;
if(camp){$('hint').textContent='';btn('primary','DESCEND','',busy);btn('secondary','','',true,true);return}
let remaining=unresolved(),done=remaining===0;$('realm').textContent=realmNames[Math.min(4,Math.floor((r.depth-1)/3))];$('roomTitle').textContent=done?'Clear':'The deep';$('roomHint').hidden=true;
if(restoreTarget!==null)$('hint').textContent='Restore a hero';
else if(canRecallSelected()&&spentCount())$('hint').textContent='Recall a hero';
else if(selectedParty().length)$('hint').textContent=selectedParty().map(i=>roles[r.party[i].role].name).join(' + ');
else if(done)$('hint').textContent='';
else $('hint').textContent='';
btn('primary','DEEPER','',busy||!done||available()===0);
btn('secondary',done?'RETURN':'WITHDRAW','',busy);
}
function render(){renderDice();renderActions()}
function animate(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function partyTap(i){let r=p.run,d=r?.party[i];if(!r||busy||!d)return;
if(d.spent&&(restoreTarget!==null||canRecallSelected())){
 if(restoreTarget!==null){r.dungeon[restoreTarget].resolved=true;r.log='Hero restored';restoreTarget=null;}else{let e=selectedParty()[0];r.party[e].spent=true;r.log='Hero recalled';}
 r.party[i]=rollParty(d.material);selected.clear();save();render();return;}
if(d.spent)return;restoreTarget=null;if(selected.has(i))selected.delete(i);else{if(selected.size>=3)selected.delete([...selected][0]);selected.add(i)}render()}
async function dungeonTap(i){let r=p.run,d=r?.dungeon[i];if(!r||busy||!d||d.resolved)return;if(d.kind==='rift'&&normalThreats()){r.log='Ordinary monsters first';renderActions();return}if(!isThreat(d)&&!ready()){r.log='Monsters first';renderActions();return}
if(d.kind==='spring'){if(!spentCount()){r.log='No spent heroes';renderActions();return}selected.clear();restoreTarget=i;render();return}
let cost=spendFor(d.kind);if(!cost){r.log=d.kind==='rift'?'3 different heroes':d.kind==='cache'?'Thief or two heroes':threats[d.kind].desc+', Champion or two heroes';renderActions();return}
let sweep=cost.length===1&&r.party[cost[0]].role===threats[d.kind].role&&['fang','stone','veil','cache'].includes(d.kind);
let cleared=sweep?r.dungeon.filter(x=>x.kind===d.kind&&!x.resolved):[d];await impactDice(cost,cleared.map(x=>r.dungeon.indexOf(x)),d.kind);cost.forEach(j=>r.party[j].spent=true);cleared.forEach(x=>x.resolved=true);selected.clear();restoreTarget=null;
let points=(d.kind==='cache'?3:d.kind==='rift'?5:1)*cleared.length;r.found+=points;if(d.kind==='rift'){p.dragons=(p.dragons||0)+1;r.log='Dragon defeated · +'+points+' echoes'+(p.dragons===1?' · Neon set unlocked':'');}else r.log='+'+points+' '+(points===1?'echo':'echoes')+(cleared.length>1?' · '+cleared.length+' cleared':d.kind==='cache'?' · treasure opened':'');awardFloor();save();render()
}
async function impactDice(heroes,enemies,kind){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 busy=true;
 const party=[...$('partyDice').children],dungeon=[...$('dungeonDice').children];
 // Lock taps without replacing the nodes that are still in motion.
 for(const b of [...party,...dungeon,$('primary'),$('secondary')])b.disabled=true;
 const target=kind==='cache'?'opened':'struck';
 heroes.forEach((i,n)=>{let el=party[i];el.classList.remove('chosen');el.classList.add('attack');el.style.setProperty('--strike-delay',n*45+'ms')});
 enemies.forEach((i,n)=>{
  let el=dungeon[i];el.classList.remove('target','chosen');el.classList.add(target);el.style.setProperty('--strike-delay',(110+n*68)+'ms');el.style.setProperty('--tip',((i%2?1:-1)*(30+i*3))+'deg');
  const pulse=document.createElement('span');pulse.className='strike-ring';pulse.setAttribute('aria-hidden','true');el.append(pulse);
 });
 try{await new Promise(resolve=>setTimeout(resolve,650+Math.max(0,enemies.length-1)*68))}finally{busy=false}
}
function rollSolid(el,face,pool,i){
 const box=el.querySelector('.cube'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)return 0;
 const delay=Math.round(Math.random()*105+i*13), duration=Math.round(870+Math.random()*270);
 const dir=Math.random()<.5?-1:1, dx=(30+Math.random()*32)*dir, dy=35+Math.random()*35, rest=parseFloat(el.style.getPropertyValue('--rest'))||0;
 const vx=parseFloat(el.style.getPropertyValue('--drift-x'))||0,vy=parseFloat(el.style.getPropertyValue('--drift-y'))||0;
 const rx=(Math.random()<.5?-1:1),ry=(Math.random()<.5?-1:1), z=dir*(180+Math.random()*110);
 el.classList.add('rolling');el.style.setProperty('--delay',delay+'ms');el.style.setProperty('--duration',duration+'ms');
 let roller=box;
 if(box.classList.contains('cube-d6')){
  box.classList.add('rolltrue');roller=document.createElement('span');roller.className='roller';let w=Math.max(26,Math.round(box.getBoundingClientRect().width*.69));roller.style.setProperty('--size',w+'px');roller.style.setProperty('--half',w/2+'px');
  for(let j=0;j<6;j++){let f=document.createElement('span'),item=j===0?face:pick(pool);f.className='roll-face face-'+j;f.innerHTML=glyph(item.path);roller.append(f)}box.append(roller);
 }
 const solid=roller!==box;
 const point=(x,y,ax,ay,az,scale=1)=>({transform:'translate('+x+'px,'+y+'px) rotateZ('+az+'deg) rotateX('+ax+'deg) rotateY('+ay+'deg) scale('+scale+')'});
 const baseX=solid?0:vx,baseY=solid?0:vy, finalX=solid?-14:0, finalY=solid?23:0;
 const keyframes=[
  {...point(baseX-dx,baseY-dy,rx*70,ry*105,-z*.7,1.18),offset:0,easing:'cubic-bezier(.47,.02,.83,.42)'},
  {...point(baseX-dx*.58,baseY-4,rx*205,ry*195,-z*.32,1),offset:.27,easing:'cubic-bezier(.12,.66,.39,1)'},
  {...point(baseX-dx*.23,baseY-dy*.32,rx*300,ry*280,z*.28,1.07),offset:.42,easing:'cubic-bezier(.47,.02,.85,.54)'},
  {...point(baseX+dx*.19,baseY+4,rx*350,ry*350,rest+dir*22,1),offset:.58,easing:'ease-out'},
  {...point(baseX+dx*.09,baseY-8,rx*360+finalX+8,ry*360+finalY-12,rest-dir*9,1.025),offset:.70,easing:'ease-in'},
  {...point(baseX+dx*.05,baseY+1,rx*360+finalX,ry*360+finalY,rest+dir*4,1),offset:.82,easing:'ease-out'},
  {...point(baseX,baseY,rx*360+finalX,ry*360+finalY,rest,1),offset:1}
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
async function animateDice(includeParty){
 busy=true;render();let dungeon=[...$('dungeonDice').children],party=[...$('partyDice').children],pool=Object.values(threats).filter(x=>x.name!=='Dragon omen');
 let time=0;dungeon.forEach((el,i)=>time=Math.max(time,rollSolid(el,threats[p.run.dungeon[i].kind],pool,i)));
 if(includeParty)party.forEach((el,i)=>{let d=p.run.party[i];time=Math.max(time,rollSolid(el,roles[d.role],mats[d.material].deck.map(k=>roles[k]),i))});
 try{await new Promise(r=>setTimeout(r,time+55))}finally{busy=false;render()}
}
async function descend(){if(!entered||busy||p.run)return;p.run=newRun();p.last='';selected.clear();restoreTarget=null;awardFloor();save();await animateDice(true)}
async function deeper(){let r=p.run;if(!r||!ready()||busy||!available())return;r.depth++;r.dungeon=rollDungeon(r);r.bonus=false;r.log='';if(r.depth>=5&&!p.holoUnlocked&&p.best<5){p.holoUnlocked=true;p.holoNotice=true;r.log='Holographic set unlocked.'}selected.clear();restoreTarget=null;awardFloor();save();await animateDice(false)}
function returnCamp(){let r=p.run;if(!r||busy)return;if(!ready()&&r.found>0&&!confirm('Leave '+r.found+' echoes behind?'))return;let gained=ready()?r.found:0;p.bank+=gained;p.last=gained?'+'+gained+' echoes':'';p.run=null;selected.clear();restoreTarget=null;save();render();animate($('scene'),'arrive')}
function showForge(i){if(p.run||busy)return;forgeIndex=i;let cur=p.loadout[i];$('forgeIndex').textContent=i+1;$('forgeTitle').textContent=mats[cur].name+' · D'+mats[cur].sides;let host=$('materials');host.replaceChildren();Object.entries(mats).filter(([k])=>k!=='quartz').forEach(([key,m])=>{let b=document.createElement('button');b.className='material';b.style.setProperty('--colour',m.c);b.disabled=cur===key||p.bank<m.cost;b.innerHTML='<span class="gem">D'+m.sides+'</span><span class="words"><strong>'+m.name+' · D'+m.sides+'</strong><small>'+m.desc+'</small></span><span class="price">'+(cur===key?'CURRENT':m.cost+' ◇')+'</span>';b.onclick=()=>{if(p.run||p.bank<m.cost||p.loadout[i]===key)return;p.bank-=m.cost;p.loadout[i]=key;p.last=m.name+' attuned.';save();$('forge').close();render()};host.append(b)});$('forge').showModal()}
function unlocked(k){return k==='holo'?(p.best>=5||!!p.holoUnlocked):k==='neon'?(p.dragons||0)>0:true}
function showSets(){if(p.run||busy)return;renderSets();$('sets').showModal()}
function renderSets(){const host=$('setChoices');host.replaceChildren();for(const [key,skin] of Object.entries(sets)){let b=document.createElement('button');b.className='set-option'+(p.set===key?' selected':'');b.disabled=!unlocked(key);b.style.setProperty('--glyph','#c9ddd7');b.append(cubeEl(roles.blade,roles.blade.path,mats.quartz,key,null,10+Object.keys(sets).indexOf(key)));let strong=document.createElement('strong');strong.textContent=skin.name;b.append(strong);let sm=document.createElement('small');sm.textContent=p.set===key?'SELECTED':unlocked(key)?'':skin.label;b.append(sm);b.onclick=()=>{if(!unlocked(key))return;p.set=key;save();renderSets();render()};host.append(b)}}
$('setsBtn').onclick=showSets;$('setsClose').onclick=()=>$('sets').close();
const ruleTexts={blade:'Goblins',ward:'Skeletons',rune:'Oozes',lantern:'Any ordinary monster',key:'Treasure',echo:'Recall a hero'};
$('rulesIcons').replaceChildren(...Object.entries(roles).map(([k,r])=>{let item=document.createElement('div');item.className='rule';item.style.setProperty('--colour',r.c);item.innerHTML=glyph(r.path)+'<span><b>'+r.name+'</b> · '+ruleTexts[k]+'</span>';return item}));
const playlist=[{name:'0369',src:'https://yorkshiremodularsociety.com/audio/0369.mp3'},{name:'0312',src:'https://yorkshiremodularsociety.com/audio/0312.mp3'}], audio=$('soundtrack');audio.volume=.5;let track=Math.abs(Number(p.track)||0)%playlist.length;audio.src=playlist[track].src;
function updateMusic(){$('track').textContent=playlist[track].name;$('music').setAttribute('aria-pressed',String(musicOn))}async function playMusic(){try{await audio.play();musicOn=true}catch(_){musicOn=false}updateMusic()}function switchTrack(auto=false){track=(track+1)%playlist.length;p.track=track;let play=musicOn||auto;audio.src=playlist[track].src;save();updateMusic();if(play)playMusic()}
audio.addEventListener('ended',()=>switchTrack(true));$('music').onclick=()=>{if(musicOn){audio.pause();musicOn=false;updateMusic()}else playMusic()};$('nextTrack').onclick=()=>switchTrack();$('enter').onclick=()=>{entered=true;$('title').hidden=true;render();playMusic()};$('returnHome').onclick=()=>{if(busy)return;$('title').hidden=false;$('enter').textContent='CONTINUE';};$('rulesBtn').onclick=()=>$('rules').showModal();$('rulesClose').onclick=()=>$('rules').close();$('forgeClose').onclick=()=>$('forge').close();$('primary').onclick=()=>p.run?deeper():descend();$('secondary').onclick=returnCamp;if(p.run||p.bank>0)$('enter').textContent='CONTINUE';updateMusic();render()
