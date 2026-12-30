'use strict';
(()=>{
 const C=document.getElementById('view'),ctx=C.getContext('2d',{alpha:false}),fade=document.getElementById('fade'),hint=document.getElementById('hint'),stick=document.getElementById('stick'),knob=document.getElementById('knob'),status=document.getElementById('status');
 const M=64,TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
 const touch=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let W,H,image,pix,projection,aspect,sector=0,seed=83221,grid=new Uint8Array(M*M),illum=new Float32Array(M*M),portalX=32.5,portalY=4.3,ceiling=3.5;
 let px=32.5,py=56.5,angle=-Math.PI/2,pitch=0,walk=0,vx=0,vy=0,changing=false;
 let theme,material=0,ambient=.14,fogDensity=.047,clock=0,last=0,dirty=true,lastDraw=0;const keys=new Set(),lights=[];
 const staticIllum=new Float32Array(M*M),dust=[],rand=(a,b)=>a+(b-a)*Math.random();
 let wallDepth,flicker=null,nextFlicker=0,flickerGain=1;
 const themes=[
  {wall:[79,91,101],floor:[47,60,65],ceil:[42,51,57],fog:[18,36,42],glow:[107,231,213],accent:[186,133,99]},
  {wall:[95,79,99],floor:[59,48,65],ceil:[48,38,55],fog:[36,23,44],glow:[205,146,245],accent:[112,173,187]},
  {wall:[103,90,78],floor:[60,53,47],ceil:[49,42,37],fog:[43,29,23],glow:[247,190,124],accent:[111,185,190]},
  {wall:[72,90,87],floor:[42,57,53],ceil:[38,49,45],fog:[18,35,30],glow:[148,238,156],accent:[180,133,220]}
 ];
 const deeperThemes=[
  // pale wallpaper / faded carpet, glazed ceramic, varnished timber, oxidised steel,
  // green-glass corridors, pitch-black stone, and an overlit unreal tiled void
  {wall:[133,127,87],floor:[72,70,46],ceil:[102,99,77],fog:[43,42,28],glow:[231,226,168],accent:[133,184,141]},
  {wall:[75,109,118],floor:[42,81,91],ceil:[44,67,77],fog:[16,36,44],glow:[164,229,244],accent:[227,149,199]},
  {wall:[115,82,65],floor:[84,49,55],ceil:[62,45,40],fog:[41,23,28],glow:[239,165,111],accent:[214,100,142]},
  {wall:[84,81,78],floor:[49,53,57],ceil:[45,52,57],fog:[25,29,34],glow:[196,131,101],accent:[102,210,221]},
  {wall:[70,110,95],floor:[31,63,53],ceil:[50,79,67],fog:[14,37,30],glow:[142,253,190],accent:[202,125,229]},
  {wall:[56,51,72],floor:[39,31,52],ceil:[29,30,48],fog:[18,11,34],glow:[177,144,248],accent:[242,110,180]},
  {wall:[134,119,132],floor:[69,80,99],ceil:[118,120,137],fog:[46,38,59],glow:[216,217,255],accent:[248,144,196]}
 ];
 function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296}
 function hash(x,y){let v=Math.imul(x+47,374761393)+Math.imul(y+71,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295}
 function at(x,y){return x<0||y<0||x>=M||y>=M?1:grid[y*M+x]}
 function rect(x1,y1,x2,y2,v=0){for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)grid[y*M+x]=v}
 function light(x,y,strength=1){lights.push({x,y,strength})}
 // Beyond the third portal the plan ceases to be the recognisable entrance.
 // A connected spine of offset galleries guarantees an exit while annexes,
 // repeated piers, constrictions and vacant halls make the layout uncanny.
 function deeper(n){
  const mode=n%5,oddity=Math.min(1,(n-3)/9),spine=new Uint8Array(M*M),nodes=[{x:32,y:56}];
  for(let y=46;y>=6;y-=10){
   const prev=nodes[nodes.length-1],direction=prev.x<23?1:prev.x>41?-1:rnd()<.5?-1:1;
   nodes.push({x:clamp(prev.x+direction*(7+Math.floor(rnd()*14)),10,53),y});
  }
  nodes.push({x:32,y:5});
  function carve(x1,y1,x2,y2,safe=false){
   x1=clamp(Math.round(x1),3,60);x2=clamp(Math.round(x2),3,60);y1=clamp(Math.round(y1),4,59);y2=clamp(Math.round(y2),4,59);
   rect(x1,y1,x2,y2);if(safe)for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)spine[y*M+x]=1;
  }
  const passage=mode===1||n>8&&mode===3?1:mode===4?3:2;
  for(let i=0;i<nodes.length;i++){
   const a=nodes[i];if(i>0){const b=nodes[i-1],mid=Math.round((a.y+b.y)/2);
    carve(b.x-passage,mid,b.x+passage,b.y,true);
    carve(Math.min(a.x,b.x)-passage,mid-passage,Math.max(a.x,b.x)+passage,mid+passage,true);
    carve(a.x-passage,a.y,a.x+passage,mid,true);
   }
   if(i===0){carve(28,53,36,59,true);light(32.5,55.5,.94);continue}
   if(i===nodes.length-1){carve(29,4,35,8,true);continue}
   const rx=mode===2?12+Math.floor(oddity*5):mode===1?4:5+Math.floor(rnd()*8),ry=mode===3?5:3+Math.floor(rnd()*3);
   carve(a.x-rx,a.y-ry,a.x+rx,a.y+ry);
   light(a.x+.5,a.y+.5,(mode===3?.6:1.15)*(1-oddity*.25));
   // Blind annexes extend in alternating directions, sometimes forming a loop.
   const ax=clamp(a.x+(a.x<32?1:-1)*(rx+6),5,58),ay=clamp(a.y+Math.floor(rnd()*5)-2,9,51);
   carve(Math.min(a.x,ax),ay-1,Math.max(a.x,ax),ay+1);
   carve(ax-4,ay-3,ax+4,ay+3);
   light(ax+.5,ay+.5,mode===3?.42:.62);
   if(mode===2||mode===4){
    for(let xx=Math.max(4,a.x-rx+2);xx<a.x+rx-1&&xx<60;xx+=4){
     for(let yy=a.y-2;yy<=a.y+2;yy+=4){
      if(!at(xx,yy)&&!spine[yy*M+xx]&&!spine[yy*M+xx+1])grid[yy*M+xx]=3;
     }
    }
   }
  }
  // Lights and ominously repeated recesses are inset into existing walls;
  // never create a solid cell in the walking route.
  for(let y=5;y<59;y++)for(let x=4;x<59;x++)if(at(x,y)===1&&(at(x+1,y)===0||at(x-1,y)===0||at(x,y+1)===0||at(x,y-1)===0)){
   const h=hash(x+n*13,y+n*3);
   if(h<.045){grid[y*M+x]=2;light(x+.5,y+.5,.7)}
   else if(h<.11)grid[y*M+x]=5;
  }
 }
 function build(n){
  seed=(83221+Math.imul(n+1,93871))|0;grid.fill(1);lights.length=0;
  material=n===0?0:1+((n-1)%7);
  const palette=n===0?themes[0]:deeperThemes[material-1];
  ambient=Math.max(.055,.14-n*.012);
  const haze=Math.max(.13,.26-n*.018);
  theme={...palette,fog:palette.fog.map(c=>c*haze)};
  ceiling=n===0?3.6:n===1?2.6:n===2?4.3:n>=7?[1.8,8.8,2.65,7.3,2.1][n%5]:[2.2,7.2,3.1,5.8,2.5][n%5];
  fogDensity=n===0?.047:Math.min(.092,.043+n*.003);
  if(n>=3)deeper(n);else{
  // The entrance and central axis provide orientation; each chamber branches
  // into different silent side rooms and uses its own colonnade arrangement.
  rect(29,42,35,59);rect(13,11,51,43);rect(29,4,35,13);
  rect(8,19,14,33);rect(50,17,56,34);
  rect(4,23,10,30);rect(54,22,60,29);
  if(n%2===1){rect(19,7,27,15);rect(37,7,45,15);rect(20,4,26,8);rect(38,4,44,8)}
  else {rect(16,35,21,48);rect(43,35,48,48);rect(20,46,29,48);rect(35,46,44,48)}
  // Massive piers and luminous recesses. Their faces are original concrete textures.
  for(let y=17;y<=39;y+=7){for(let x of [21,42]){rect(x,y,x+1,y+1,3);grid[y*M+x]=2;light(x+.5,y-.4,.75);light(x+1.5,y+2.4,.5)}}
  if(n%3===2){for(let y=20;y<37;y+=8){rect(27,y,28,y+1,3);rect(35,y,36,y+1,3);light(29.4,y+.5,.65);light(34.4,y+.5,.65)}}
  if(n%3===1){rect(17,25,18,28,3);rect(46,25,47,28,3);light(19.5,26,.85);light(45.5,26,.85)}
  for(let y=46;y<=58;y+=4){grid[y*M+28]=2;grid[y*M+36]=2;light(29.2,y+.5,.8);light(35.8,y+.5,.8)}
  for(let y of [13,24,36,42]){light(32.5,y+.5,.8);light(14.5,y+.5,.55);light(50.5,y+.5,.55)}
  for(let y of [23,28]){grid[y*M+3]=2;grid[y*M+61]=2;light(4.8,y+.5,.8);light(59.5,y+.5,.8)}
  // Deeper sectors alter their floor plan: offset doorways, divided galleries,
  // and free-standing walls. The route remains connected, but never identical.
  if(n>0){
   const count=1+Math.floor(rnd()*3),ys=[19,26,33,39];
   for(let k=0;k<count;k++){
    const yy=ys[(k+Math.floor(n%2))%ys.length],gap=18+Math.floor(rnd()*28);
    rect(13,yy,51,yy,5);rect(gap-2,yy,gap+2,yy,0);
    grid[yy*M+gap-3]=2;grid[yy*M+gap+3]=2;
    light(gap-.5,yy+.5,1.3);
   }
   for(let k=0;k<2;k++){
    const yy=15+Math.floor(rnd()*24),xx=k===0?15+Math.floor(rnd()*6):44+Math.floor(rnd()*6);
    if(at(xx,yy)===0){rect(xx,yy,xx+1,yy+1,3);light(xx+2.2,yy+.5,.65)}
   }
  }
  }
  for(let x=30;x<=34;x++)grid[3*M+x]=4;
  portalX=32.5;portalY=4.3;light(32.5,4.6,2.6);light(32.5,9,1.0);
  // Baked diffuse light field. Smooth interpolation avoids visible tile boundaries.
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){let sum=0;for(const l of lights){const dx=x+.5-l.x,dy=y+.5-l.y;sum+=l.strength*Math.exp(-(dx*dx+dy*dy)/15)}illum[y*M+x]=Math.min(1.65,sum)}
  staticIllum.set(illum);
  px=32.5;py=56.5;angle=-Math.PI/2;pitch=0;vx=vy=0;makeMaterials(n);resetAtmosphere();dirty=true;
 }
 function lightAt(x,y){
  x=clamp(x-.5,0,M-1.001);y=clamp(y-.5,0,M-1.001);const a=Math.min(M-2,x|0),b=Math.min(M-2,y|0),f=x-a,g=y-b,i=b*M+a;
  return lerp(lerp(illum[i],illum[i+1],f),lerp(illum[i+M],illum[i+M+1],f),g)
 }
 // Local light failure: an occasional slow irregular dropout, not a strobe.
 function resetAtmosphere(){
  flicker=null;flickerGain=1;nextFlicker=clock+rand(9,19);dust.length=0;
  if(!reduced)for(let i=0;i<(touch?92:135);i++)dust.push(spawnDust(true));
 }
 function spawnDust(initial=false){
  for(let tries=0;tries<18;tries++){
   const a=rand(0,TAU),r=Math.sqrt(Math.random())*10,x=px+Math.cos(a)*r,y=py+Math.sin(a)*r;
   if(at(Math.floor(x),Math.floor(y))!==0)continue;
   const life=rand(9,23);
   return {x,y,z:rand(.18,ceiling-.16),vx:rand(-.048,.048),vy:rand(-.048,.048),vz:rand(-.035,.012),phase:rand(0,TAU),life,age:initial?rand(0,life):0};
  }
  return {x:px,y:py,z:rand(.18,ceiling-.16),vx:0,vy:0,vz:-.02,phase:0,life:10,age:0};
 }
 const smooth=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)};
 function updateAtmosphere(dt){
  if(reduced)return;
  for(let i=0;i<dust.length;i++){
   const p=dust[i];p.age+=dt;
   p.x+=(p.vx+Math.cos(clock*.38+p.phase)*.026)*dt;p.y+=(p.vy+Math.sin(clock*.29+p.phase)*.026)*dt;p.z+=p.vz*dt;
   if(p.age>=p.life||p.z<.12||p.z>ceiling-.10||Math.hypot(p.x-px,p.y-py)>12||at(Math.floor(p.x),Math.floor(p.y))!==0)dust[i]=spawnDust();
  }
  if(!flicker&&clock>=nextFlicker){
   const candidates=[],dx=Math.cos(angle),dy=Math.sin(angle);
   for(let y=Math.max(6,Math.floor(py)-13);y<Math.min(M-1,py+13);y++)for(let x=Math.max(1,Math.floor(px)-13);x<Math.min(M-1,px+13);x++){
    const kind=at(x,y),ceilingSlot=kind===0&&(material===0?x===32&&y%5!==0:material===1||material===7?x%4===0&&y%5===0:material===2||material===5?x%5===0&&y%3===0:x%4===0&&y%6===0);
    if(kind!==2&&!ceilingSlot||y<11&&Math.abs(x-32)<5)continue;
    const ax=x+.5-px,ay=y+.5-py,d=Math.hypot(ax,ay);
    if(d<11&&d>1&&ax*dx+ay*dy>d*.20){
     let visible=true;for(let k=.4;k<d-.55;k+=.4){const a=Math.floor(px+ax*k/d),b=Math.floor(py+ay*k/d);if(a===x&&b===y)break;if(at(a,b)!==0){visible=false;break}}
     if(visible)candidates.push({x,y,ceilingSlot});
    }
   }
   if(candidates.length){
    const p=candidates[Math.floor(Math.random()*candidates.length)];
    flicker={...p,start:clock,hold:rand(.55,1.2),strength:rand(.60,.84),echo:Math.random()<.4};
   }else nextFlicker=clock+rand(3,6);
  }
  if(flicker){
   const f=flicker,t=clock-f.start;
   const dip=smooth(0,.30,t)*(1-smooth(f.hold+.30,f.hold+.85,t));
   const echo=f.echo?.28*smooth(f.hold+1.15,f.hold+1.45,t)*(1-smooth(f.hold+1.70,f.hold+2.1,t)):0;
   const gain=1-f.strength*Math.max(dip,echo);
   if(Math.abs(gain-flickerGain)>.012||t>f.hold+2.15){
    flickerGain=gain;illum.set(staticIllum);
    for(let y=Math.max(0,f.y-7);y<=Math.min(M-1,f.y+7);y++)for(let x=Math.max(0,f.x-7);x<=Math.min(M-1,f.x+7);x++){
     const d=(x-f.x)*(x-f.x)+(y-f.y)*(y-f.y),i=y*M+x;
     illum[i]*=1-(1-gain)*.84*Math.exp(-d/11);
    }
    dirty=true;
   }
   if(t>f.hold+2.15){flicker=null;flickerGain=1;illum.set(staticIllum);nextFlicker=clock+rand(sector>2?12:20,sector>2?29:42);dirty=true}
  }
 }
 function drawDust(dx,dy,sideX,sideY,eye,horizon){
  for(const p of dust){
   const ax=p.x-px,ay=p.y-py,d=ax*dx+ay*dy;
   if(d<.65||d>10)continue;
   const x=Math.round(W*.5+projection*(ax*sideX+ay*sideY)/d),y=Math.round(horizon-(p.z-eye)*projection/d);
   if(x<0||x>=W||y<0||y>=H||d>=wallDepth[x]-.06)continue;
   const light=lightAt(p.x,p.y),fade=smooth(0,1.3,p.age)*(1-smooth(p.life-2,p.life,p.age));
   const opacity=clamp((light-.10)*.27,0,.29)*fade*(1-smooth(6,10,d))*smooth(.65,1.4,d);
   if(opacity<.035)continue;
   const i=y*W+x,v=pix[i],g=theme.glow;
   pix[i]=pack(lerp(v&255,g[0],opacity),lerp((v>>>8)&255,g[1],opacity),lerp((v>>>16)&255,g[2],opacity));
  }
 }
 const SIZE=64,MASK=63,tex=new Uint8Array(SIZE*SIZE),tile=new Uint8Array(SIZE*SIZE),ceilTex=new Uint8Array(SIZE*SIZE);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){let n=hash(x,y)*.45+hash(x>>2,y>>2)*.30+hash(x>>4,y>>4)*.25;const seam=x===0||y===0,stain=Math.sin(x*.14+y*.025)*6+Math.sin(y*.1)*3;tex[y*SIZE+x]=clamp(101+85*n+stain-(seam?35:0),0,255);tile[y*SIZE+x]=clamp(106+76*n-(x<2||y<2?48:0)+(x===2||y===2?15:0),0,255)}
 // Each depth has genuinely different pixel material maps. The original
 // concrete is retained at the entrance; further rooms use original patterns.
 function makeMaterials(n){
  if(!n){ceilTex.set(tile);return}
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const i=y*64+x,h=hash(x+n*19,y+n*7),coarse=hash((x>>3)+n*7,(y>>3)+n*3),noise=(h-.5)*28+(coarse-.5)*36;
   let wall=145+noise,fl=138+noise,ce=147+noise;
   if(material===1){ // wallpaper, damp carpet, perforated office ceiling
    const motif=Math.sin(x*.39+Math.sin(y*.2)*.9)*Math.cos(y*.29);
    wall=155+noise-23*Math.max(0,motif)-28*Math.max(0,Math.sin(x*.12+y*.052+2));
    fl=118+noise*1.7+((x+y)%2)*8;ce=152+noise*.3-((x%8===2&&y%8===2)?35:0);
   }else if(material===2){ // glazed small ceramic squares and dark wet floor
    wall=170+noise*.43-((x%16<2||y%16<2)?78:0)+((x%16===2||y%16===2)?24:0);
    fl=132+noise*.45-((x%32<2||y%32<2)?56:0)+Math.sin(x*.19+y*.065)*15;ce=132+noise*.45-(x<2||y<2?42:0);
   }else if(material===3){ // veneer, velvet and panel joints
    wall=145+Math.sin(x*.37+Math.sin(y*.09)*1.2)*21+noise*.6-(x%16<2?56:0);
    fl=131+noise*1.3+Math.sin(x*.78)*10+Math.sin(y*.78)*10;ce=112+noise*.7-(x%32<2?48:0);
   }else if(material===4){ // corroded metal / industrial panels
    wall=144+Math.sin(x*.79)*29+noise+Math.max(0,Math.sin(x*.13+y*.16))*18;
    fl=116+noise-((x%16===1&&y%16===1)?57:0)+(x<2||y<2?-40:0);ce=112+noise-((x%8<2)?35:0);
   }else if(material===5){ // green glass blocks
    wall=151+noise*.5-((x%16<2||y%32<2)?67:0)+Math.sin(x*.2-y*.08)*14;
    fl=132+Math.sin(x*.16+y*.1)*13+noise*.6;ce=136+noise*.6-((x%32<2||y%32<2)?42:0);
   }else if(material===6){ // polished veined obsidian
    wall=112+noise*.45+Math.pow(Math.abs(Math.sin(x*.11+y*.27+Math.sin(y*.12)*2)),14)*66;
    fl=122+noise*.4+Math.sin(x*.14+y*.17)*18;ce=101+noise*.6;
   }else{ // an impossible checker of enamel, fibrous walls and ceiling squares
    const check=((x>>4)^(y>>4))&1;
    wall=158+noise-38*Math.max(0,Math.cos(x*.29+Math.sin(y*.21)*3));
    fl=(check?185:67)+noise*.4;ce=(check?155:110)+noise*.45;
   }
   tex[i]=clamp(wall,0,255);tile[i]=clamp(fl,0,255);ceilTex[i]=clamp(ce,0,255);
  }
 }
 function resize(){const a=innerWidth/Math.max(1,innerHeight);W=Math.max(180,Math.min(touch?360:520,Math.round((touch?260:300)*a)));H=Math.round(W/a);if(H>520){H=520;W=Math.round(H*a)}C.width=W;C.height=H;image=ctx.createImageData(W,H);pix=new Uint32Array(image.data.buffer);wallDepth=new Float32Array(W);projection=Math.max(W,H*.75)/(2*Math.tan(.59));aspect=W/H;dirty=true}
 addEventListener('resize',resize,{passive:true});resize();build(0);
 function pack(r,g,b){return (255<<24)|(clamp(b,0,255)|0)<<16|(clamp(g,0,255)|0)<<8|(clamp(r,0,255)|0)}
 function shade(base,f,l,brightness,em=0,alt=false){const fog=theme.fog,glow=alt?theme.accent:theme.glow;const k=brightness*(ambient+l*(.52+.35*l));const a=1-f;return pack((base[0]*k+glow[0]*(l*.055+em))*a+fog[0]*f,(base[1]*k+glow[1]*(l*.055+em))*a+fog[1]*f,(base[2]*k+glow[2]*(l*.055+em))*a+fog[2]*f)}
 function draw(){
  const dx=Math.cos(angle),dy=Math.sin(angle),sideX=-dy,sideY=dx,eye=1.04+(reduced?0:Math.sin(walk*8)*.018*Math.min(1,Math.hypot(vx,vy))),horizon=H*.5+pitch*H*.27;
  const span=W/(2*projection),leftX=dx-sideX*span,leftY=dy-sideY*span,stepX=sideX/projection,stepY=sideY/projection;
  // Perspective-correct floor and ceiling, including concrete joints and
  // the diffuse glow from architectural lighting recessed into the ceiling.
  for(let y=0;y<H;y++){
   const floor=y>horizon,plane=floor?eye:ceiling-eye,d=plane*projection/Math.max(.5,Math.abs(y-horizon));
   const f=1-Math.exp(-d*fogDensity),base=floor?theme.floor:theme.ceil;
   let wx=px+d*leftX,wy=py+d*leftY;
   const ix=d*stepX,iy=d*stepY;
   for(let x=0;x<W;x++,wx+=ix,wy+=iy){
    if(d>42){pix[y*W+x]=pack(...theme.fog);continue}
    const a=wx|0,b=wy|0,fx=wx-a,fy=wy-b,light=lightAt(wx,wy);
    let val=(floor?tile:ceilTex)[((fy*64)&MASK)*64+((fx*64)&MASK)]/139,emit=0;
    if(!floor){
     // Long, broken, recessed light slots. No signage, sprites or game assets.
     const slot=material===0?((Math.abs(wx-32.5)<.055&&(b%5!==0)&&b>=5&&b<=58)||(Math.abs((wx-21.5)%21)<.055&&fy>.12&&fy<.90&&b>14&&b<42)):
       material===1||material===7?(a%4===0&&b%5===0&&fx>.18&&fx<.82&&fy>.15&&fy<.85):
       material===2||material===5?(a%5===0&&b%3===0&&fx>.40&&fx<.60&&fy>.12&&fy<.88):
       (a%4===0&&b%6===0&&fx>.28&&fx<.72&&fy>.22&&fy<.78);
     if(slot&&at(a,b)===0){emit=material===6?.34:.60;val=1.1;if(flicker&&(flicker.ceilingSlot?a===flicker.x&&b===flicker.y:Math.abs(a-flicker.x)+Math.abs(b-flicker.y)<=1))emit*=flickerGain}
     else if(material===0&&(fx<.035||fy<.035))val*=.68;
    } else {
     // Damp concrete catches a thin ghost of the overhead strip.
     const stripe=Math.abs(wx-32.5)<.08&&b>=5&&b<=58;
     if(stripe&&material===0)emit=.065*light;
     if(material===2||material===5||material===6)emit+=.10*light*Math.max(0,1-Math.abs(fx-.5)*5);
     val*=.82+.14*hash(a,b);
    }
    pix[y*W+x]=shade(base,f,light,val,emit);
   }
  }
  // One DDA ray per pixel column. Wall textures are anchored in world space.
  wallDepth.fill(Infinity);
  for(let x=0;x<W;x++){
   const rayX=leftX+x*stepX,rayY=leftY+x*stepY;
   let mx=px|0,my=py|0,deltaX=Math.abs(1/(rayX||1e-9)),deltaY=Math.abs(1/(rayY||1e-9)),sx=rayX<0?-1:1,sy=rayY<0?-1:1;
   let ax=(rayX<0?px-mx:mx+1-px)*deltaX,ay=(rayY<0?py-my:my+1-py)*deltaY,side=0,kind=0,d;
   for(let i=0;i<100;i++){if(ax<ay){d=ax;ax+=deltaX;mx+=sx;side=0}else{d=ay;ay+=deltaY;my+=sy;side=1}kind=at(mx,my);if(kind)break}
   if(!kind||!Number.isFinite(d))continue;d=Math.max(.04,d);wallDepth[x]=d;
   const wx=px+rayX*d,wy=py+rayY*d,light=lightAt(wx-rayX*.30,wy-rayY*.30),f=1-Math.exp(-d*fogDensity);
   let u=side===0?wy:wx;u-=Math.floor(u);if(side===0&&rayX>0||side===1&&rayY<0)u=1-u;
   const top=horizon-(ceiling-eye)*projection/d,bottom=horizon+eye*projection/d,cs=side?.89:1;
   const y0=Math.max(0,Math.ceil(top)),y1=Math.min(H-1,Math.floor(bottom)),tx=(u*64)&MASK;
   const tone=.92+.16*hash(mx,my),base=theme.wall;
   for(let y=y0;y<=y1;y++){
    const z=(bottom-y)*d/projection,v=z-Math.floor(z),ty=((1-v)*64)&MASK;
    let val=tex[ty*64+tx]/145*cs*tone,emit=0,alt=false;
    if(kind===3){val*=.57;if(u<.05||u>.95)val*=.65;if(z%1<.055)val*=.76}
    if(kind===1){if(material===0){if(z%1<.025)val*=.59;if(u<.018||u>.978)val*=.75}else if(material===1||material===3){if(z<.16)val*=.47;if(z>.16&&z<.19)val*=.68}if(material===6&&z>.18&&z<ceiling-.15)emit=.045;}
    if(kind===5){val*=.70;if((u*5)%1<.12)val*=.54;if(z%1<.03)val*=.73;}
    if(kind===2){
     val*=.64;
     const strip=u>.43&&u<.57&&z>.18&&z<ceiling-.22;
     if(strip){emit=.94;val=.7;alt=mx===28||mx===3}
     else if(Math.abs(u-.5)<.16&&z>.15&&z<ceiling-.18){emit=.11;val*=.62}
     if(flicker&&!flicker.ceilingSlot&&mx===flicker.x&&my===flicker.y)emit*=flickerGain;
    }
    if(kind===4){
     const central=mx>=31&&mx<=33,inner=central&&z>.07&&z<ceiling-.10,frame=z<.12||z>ceiling-.16||!central;
     val*=frame?.4:.13;alt=false;
     if(inner){emit=.25+.07*Math.sin((u+mx)*5+z*2.1+clock*.22);if(u<.035||u>.965)emit*=.40}
     else if((mx===30&&u>.85)||(mx===34&&u<.15)||z>ceiling-.16)emit=.9;
    }
    pix[y*W+x]=shade(base,f,light,val,emit,alt);
   }
  }
  if(!reduced)drawDust(dx,dy,sideX,sideY,eye,horizon);
  ctx.putImageData(image,0,0);
 }
 function free(x,y){const r=.19;return !at(Math.floor(x-r),Math.floor(y-r))&&!at(Math.floor(x+r),Math.floor(y-r))&&!at(Math.floor(x-r),Math.floor(y+r))&&!at(Math.floor(x+r),Math.floor(y+r))}
 let joystick=null,look=null,mouse=null,joyX=0,joyY=0;
 const dismiss=()=>hint.classList.add('gone');
 function advance(dt){
  const fw=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-joyY;
  const str=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joyX;
  const rot=(keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0);
  angle+=rot*dt*1.3;if(rot)dirty=true;
  const mag=Math.max(1,Math.hypot(fw,str)),speed=keys.has('shift')?2.65:1.9;
  const targetX=(Math.cos(angle)*fw-Math.sin(angle)*str)*speed/mag,targetY=(Math.sin(angle)*fw+Math.cos(angle)*str)*speed/mag;
  const k=1-Math.exp(-dt*12);vx=lerp(vx,targetX,k);vy=lerp(vy,targetY,k);
  if(!changing){if(free(px+vx*dt,py))px+=vx*dt;if(free(px,py+vy*dt))py+=vy*dt}
  walk+=Math.hypot(vx,vy)*dt;clock+=dt;updateAtmosphere(dt);if(Math.hypot(vx,vy)>.008)dirty=true;
  if(!changing&&Math.hypot(px-portalX,py-portalY)<1.2){changing=true;fade.classList.add('on');setTimeout(()=>{sector++;build(sector);window.roomSound?.(sector,.3,0,0);fade.classList.remove('on');changing=false;status.textContent='Entered a new chamber'},690)}
  const openness=(py<43&&py>12&&px>14&&px<51)?1:.3;
  // Acoustics belong to the actual spaces, not just the portal number.
  // Entry, hall, west/east annexes, gateway and rear galleries have their own character.
  const area=sector<3?(py>43?(px<29||px>36?5:0):py<12?4:px<14.5?2:px>50.5?3:1):Math.max(0,Math.min(5,Math.floor((59-py)/10)));
  window.roomSound?.(sector,openness,Math.min(1,Math.hypot(vx,vy)/2.1),area);
 }
 function loop(now){requestAnimationFrame(loop);if(document.hidden){last=now;return}const dt=Math.min(.065,last?(now-last)/1000:0);last=now;advance(dt);if((dirty&&now-lastDraw>=(touch?24:14))||now-lastDraw>100){draw();dirty=false;lastDraw=now}}
 requestAnimationFrame(loop);
 addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){keys.add(k);dismiss();e.preventDefault()}});
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();joyX=joyY=0;joystick=look=mouse=null;stick.style.display='none'});
 function turn(x,y){angle+=x*.0037;pitch=clamp(pitch+y*.004,-.75,.75);dirty=true;dismiss()}
 C.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')dismiss();C.focus({preventScroll:true});
  if(e.pointerType==='touch'){C.setPointerCapture(e.pointerId);if(e.clientX<innerWidth*.5&&!joystick){joystick={id:e.pointerId,x:e.clientX,y:e.clientY};stick.style.display='block';stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px';knob.style.transform='translate(-50%,-50%)'}else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY};return}
  if(document.pointerLockElement!==C){mouse={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};C.setPointerCapture(e.pointerId)}
 });
 C.addEventListener('pointermove',e=>{
  if(joystick?.id===e.pointerId){const dx=e.clientX-joystick.x,dy=e.clientY-joystick.y,m=Math.max(38,Math.hypot(dx,dy));joyX=dx/m;joyY=dy/m;if(Math.hypot(dx,dy)>6)dismiss();knob.style.transform='translate(calc(-50% + '+(joyX*26)+'px),calc(-50% + '+(joyY*26)+'px))';return}
  if(look?.id===e.pointerId){turn(e.clientX-look.x,e.clientY-look.y);look.x=e.clientX;look.y=e.clientY;return}
  if(mouse?.id===e.pointerId&&document.pointerLockElement!==C){const dx=e.clientX-mouse.x,dy=e.clientY-mouse.y;if(Math.hypot(dx,dy)>1)mouse.drag=true;turn(dx,dy);mouse.x=e.clientX;mouse.y=e.clientY}
 });
 function release(e){if(joystick?.id===e.pointerId){joystick=null;joyX=joyY=0;stick.style.display='none'}if(look?.id===e.pointerId)look=null;if(mouse?.id===e.pointerId){const click=!mouse.drag;mouse=null;if(click&&e.type==='pointerup'&&C.requestPointerLock){try{const result=C.requestPointerLock();result?.catch?.(()=>{})}catch{}}}}
 C.addEventListener('pointerup',release);C.addEventListener('pointercancel',release);C.addEventListener('lostpointercapture',release);
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===C)turn(e.movementX,e.movementY)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();joyX=joyY=0;joystick=look=mouse=null;stick.style.display='none'}});
})();
