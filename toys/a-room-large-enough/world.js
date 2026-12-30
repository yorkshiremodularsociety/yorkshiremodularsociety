'use strict';
(()=>{
 const C=document.getElementById('view'),ctx=C.getContext('2d',{alpha:false}),fade=document.getElementById('fade'),hint=document.getElementById('hint'),stick=document.getElementById('stick'),knob=document.getElementById('knob'),status=document.getElementById('status');
 const M=64,TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
 const touch=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let W,H,image,pix,projection,aspect,sector=0,seed=83221,grid=new Uint8Array(M*M),illum=new Float32Array(M*M),portalX=32.5,portalY=4.3,ceiling=3.5;
 let px=32.5,py=56.5,angle=-Math.PI/2,pitch=0,walk=0,vx=0,vy=0,changing=false;
 let theme,clock=0,last=0,dirty=true,lastDraw=0;const keys=new Set(),lights=[];
 const themes=[
  {wall:[79,91,101],floor:[47,60,65],ceil:[42,51,57],fog:[18,36,42],glow:[107,231,213],accent:[186,133,99]},
  {wall:[95,79,99],floor:[59,48,65],ceil:[48,38,55],fog:[36,23,44],glow:[205,146,245],accent:[112,173,187]},
  {wall:[103,90,78],floor:[60,53,47],ceil:[49,42,37],fog:[43,29,23],glow:[247,190,124],accent:[111,185,190]},
  {wall:[72,90,87],floor:[42,57,53],ceil:[38,49,45],fog:[18,35,30],glow:[148,238,156],accent:[180,133,220]}
 ];
 function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296}
 function hash(x,y){let v=Math.imul(x+47,374761393)+Math.imul(y+71,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295}
 function at(x,y){return x<0||y<0||x>=M||y>=M?1:grid[y*M+x]}
 function rect(x1,y1,x2,y2,v=0){for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)grid[y*M+x]=v}
 function light(x,y,strength=1){lights.push({x,y,strength})}
 function build(n){
  seed=(83221+Math.imul(n+1,93871))|0;grid.fill(1);lights.length=0;theme=themes[n%themes.length];ceiling=n%3===1?4.7:n%3===2?3.1:3.6;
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
  for(let x=30;x<=34;x++)grid[3*M+x]=4;
  portalX=32.5;portalY=4.3;light(32.5,4.6,2.6);light(32.5,9,1.0);
  // Baked diffuse light field. Smooth interpolation avoids visible tile boundaries.
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){let sum=0;for(const l of lights){const dx=x+.5-l.x,dy=y+.5-l.y;sum+=l.strength*Math.exp(-(dx*dx+dy*dy)/15)}illum[y*M+x]=Math.min(1.65,sum)}
  px=32.5;py=56.5;angle=-Math.PI/2;pitch=0;vx=vy=0;dirty=true;
 }
 function lightAt(x,y){
  x=clamp(x-.5,0,M-1.001);y=clamp(y-.5,0,M-1.001);const a=x|0,b=y|0,f=x-a,g=y-b,i=b*M+a;
  return lerp(lerp(illum[i],illum[i+1],f),lerp(illum[i+M],illum[i+M+1],f),g)
 }
 const SIZE=64,MASK=63,tex=new Uint8Array(SIZE*SIZE),tile=new Uint8Array(SIZE*SIZE);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){let n=hash(x,y)*.45+hash(x>>2,y>>2)*.30+hash(x>>4,y>>4)*.25;const seam=x===0||y===0,stain=Math.sin(x*.14+y*.025)*6+Math.sin(y*.1)*3;tex[y*SIZE+x]=clamp(101+85*n+stain-(seam?35:0),0,255);tile[y*SIZE+x]=clamp(106+76*n-(x<2||y<2?48:0)+(x===2||y===2?15:0),0,255)}
 function resize(){const a=innerWidth/Math.max(1,innerHeight);W=Math.max(180,Math.min(touch?360:520,Math.round((touch?260:300)*a)));H=Math.round(W/a);if(H>520){H=520;W=Math.round(H*a)}C.width=W;C.height=H;image=ctx.createImageData(W,H);pix=new Uint32Array(image.data.buffer);projection=Math.max(W,H*.75)/(2*Math.tan(.59));aspect=W/H;dirty=true}
 addEventListener('resize',resize,{passive:true});resize();build(0);
 function pack(r,g,b){return (255<<24)|(clamp(b,0,255)|0)<<16|(clamp(g,0,255)|0)<<8|(clamp(r,0,255)|0)}
 function shade(base,f,l,brightness,em=0,alt=false){const fog=theme.fog,glow=alt?theme.accent:theme.glow;const k=brightness*(.47+l*.75);const a=1-f;return pack((base[0]*k+glow[0]*(l*.11+em))*a+fog[0]*f,(base[1]*k+glow[1]*(l*.11+em))*a+fog[1]*f,(base[2]*k+glow[2]*(l*.11+em))*a+fog[2]*f)}
 function draw(){
  const dx=Math.cos(angle),dy=Math.sin(angle),sideX=-dy,sideY=dx,eye=1.04+(reduced?0:Math.sin(walk*8)*.018*Math.min(1,Math.hypot(vx,vy))),horizon=H*.5+pitch*H*.27;
  const span=W/(2*projection),leftX=dx-sideX*span,leftY=dy-sideY*span,stepX=sideX/projection,stepY=sideY/projection;
  // Perspective-correct floor and ceiling, including concrete joints and
  // the diffuse glow from architectural lighting recessed into the ceiling.
  for(let y=0;y<H;y++){
   const floor=y>horizon,plane=floor?eye:ceiling-eye,d=plane*projection/Math.max(.5,Math.abs(y-horizon));
   const f=1-Math.exp(-d*.047),base=floor?theme.floor:theme.ceil;
   let wx=px+d*leftX,wy=py+d*leftY;
   const ix=d*stepX,iy=d*stepY;
   for(let x=0;x<W;x++,wx+=ix,wy+=iy){
    if(d>42){pix[y*W+x]=pack(...theme.fog);continue}
    const a=wx|0,b=wy|0,fx=wx-a,fy=wy-b,light=lightAt(wx,wy);
    let val=tile[((fy*64)&MASK)*64+((fx*64)&MASK)]/139,emit=0;
    if(!floor){
     // Long, broken, recessed light slots. No signage, sprites or game assets.
     const slot=(Math.abs(wx-32.5)<.055&&(b%5!==0)&&b>=5&&b<=58)||(Math.abs((wx-21.5)%21)<.055&&fy>.12&&fy<.90&&b>14&&b<42);
     if(slot&&at(a,b)===0){emit=.52;val=1.1}
     else if(fx<.035||fy<.035)val*=.68;
    } else {
     // Damp concrete catches a thin ghost of the overhead strip.
     const stripe=Math.abs(wx-32.5)<.08&&b>=5&&b<=58;
     if(stripe)emit=.065*light;
     val*=.82+.14*hash(a,b);
    }
    pix[y*W+x]=shade(base,f,light,val,emit);
   }
  }
  // One DDA ray per pixel column. Wall textures are anchored in world space.
  for(let x=0;x<W;x++){
   const rayX=leftX+x*stepX,rayY=leftY+x*stepY;
   let mx=px|0,my=py|0,deltaX=Math.abs(1/(rayX||1e-9)),deltaY=Math.abs(1/(rayY||1e-9)),sx=rayX<0?-1:1,sy=rayY<0?-1:1;
   let ax=(rayX<0?px-mx:mx+1-px)*deltaX,ay=(rayY<0?py-my:my+1-py)*deltaY,side=0,kind=0,d;
   for(let i=0;i<100;i++){if(ax<ay){d=ax;ax+=deltaX;mx+=sx;side=0}else{d=ay;ay+=deltaY;my+=sy;side=1}kind=at(mx,my);if(kind)break}
   if(!kind||!Number.isFinite(d))continue;d=Math.max(.04,d);
   const wx=px+rayX*d,wy=py+rayY*d,light=lightAt(wx-rayX*.30,wy-rayY*.30),f=1-Math.exp(-d*.047);
   let u=side===0?wy:wx;u-=Math.floor(u);if(side===0&&rayX>0||side===1&&rayY<0)u=1-u;
   const top=horizon-(ceiling-eye)*projection/d,bottom=horizon+eye*projection/d,cs=side?.89:1;
   const y0=Math.max(0,Math.ceil(top)),y1=Math.min(H-1,Math.floor(bottom)),tx=(u*64)&MASK;
   const tone=.92+.16*hash(mx,my),base=theme.wall;
   for(let y=y0;y<=y1;y++){
    const z=(bottom-y)*d/projection,v=z-Math.floor(z),ty=((1-v)*64)&MASK;
    let val=tex[ty*64+tx]/145*cs*tone,emit=0,alt=false;
    if(kind===3){val*=.57;if(u<.05||u>.95)val*=.65;if(z%1<.055)val*=.76}
    if(kind===1){if(z%1<.025)val*=.59;if(u<.018||u>.978)val*=.75}
    if(kind===5){val*=.70;if((u*5)%1<.12)val*=.54;if(z%1<.03)val*=.73;}
    if(kind===2){
     val*=.64;
     const strip=u>.43&&u<.57&&z>.18&&z<ceiling-.22;
     if(strip){emit=.94;val=.7;alt=mx===28||mx===3}
     else if(Math.abs(u-.5)<.16&&z>.15&&z<ceiling-.18){emit=.11;val*=.62}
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
  walk+=Math.hypot(vx,vy)*dt;clock+=dt;if(Math.hypot(vx,vy)>.008)dirty=true;
  if(!changing&&Math.hypot(px-portalX,py-portalY)<1.2){changing=true;fade.classList.add('on');setTimeout(()=>{sector++;build(sector);window.roomSound?.(sector,.3,0,0);fade.classList.remove('on');changing=false;status.textContent='Entered a new chamber'},690)}
  const openness=(py<43&&py>12&&px>14&&px<51)?1:.3;
  // Acoustics belong to the actual spaces, not just the portal number.
  // Entry, hall, west/east annexes, gateway and rear galleries have their own character.
  const area=py>43?(px<29||px>36?5:0):py<12?4:px<14.5?2:px>50.5?3:1;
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
