'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('sky'), g=canvas.getContext('2d',{alpha:true}), status=$('status');
const small=matchMedia('(pointer:coarse)').matches, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const N=small?1450:2350, dt=1/30, cell=47, R2=cell*cell, sep2=22*22, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), lerp=(a,b,t)=>a+(b-a)*t;
const x=new Float32Array(N),y=new Float32Array(N),z=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),vz=new Float32Array(N),ax=new Float32Array(N),ay=new Float32Array(N),az=new Float32Array(N),phase=new Float32Array(N),next=new Int32Array(N);
// Multi-scale flock: each local boid carries a small, independently animated
// neighborhood. The members follow its turn and have their own depth and drift.
// This gives the scale of a real mass flock without multiplying neighbor queries.
const companions=small?5:6, extraN=N*companions;
const ox=new Float32Array(extraN),oy=new Float32Array(extraN),oz=new Float32Array(extraN),os=new Float32Array(extraN),oc=new Float32Array(extraN),ow=new Float32Array(extraN);
for(let j=0;j<extraN;j++){
 const angle=Math.random()*Math.PI*2,alt=Math.random()*2-1,r=27*Math.cbrt(Math.random()),k=Math.sqrt(1-alt*alt),phase=Math.random()*Math.PI*2;
 ox[j]=Math.cos(angle)*k*r;oy[j]=Math.sin(angle)*k*r;oz[j]=alt*r;
 os[j]=Math.sin(phase);oc[j]=Math.cos(phase);ow[j]=.68+Math.random()*.57;
}
const grid=new Map();const key=(a,b,c)=>(a+512)*1048576+(b+512)*1024+c+512;
let W=0,H=0,scale=1,dpr=1,hw=500,hh=400,hue=175,t=0,centX=0,centY=0,centZ=0,last=0,acc=0,renderTime=0,tiltX=0,tiltY=0,hasMotion=false,interaction=0,wasHidden=false;
let heading=0,fromHeading=0,toHeading=0,turnAt=-5,turnDelay=1.4,nextTurn=3.0,turnX=0,turnY=0,axisX=1,axisY=0,turnSign=1,spreadRadius=185;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function beginTurn(mx,my,angle){
 fromHeading=heading;toHeading=heading+wrap(angle-heading);turnAt=t;turnX=mx;turnY=my;axisX=Math.cos(heading);axisY=Math.sin(heading);turnSign=Math.sign(toHeading-fromHeading)||1;
 turnDelay=.85+Math.random()*.65;nextTurn=t+3.8+Math.random()*3.5;
}
let pointer={active:false,x:0,y:0,dx:0,dy:0,at:0,id:null};let colors=[];
const rand=()=>Math.random();
function resize(){W=innerWidth;H=innerHeight;scale=Math.min(W,H)/750;hw=W/scale/2;hh=H/scale/2;dpr=Math.min(devicePixelRatio||1,small?1.65:1.8);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0)}
resize();addEventListener('resize',resize,{passive:true});
function colour(h){hue=(Number(h)+360)%360;document.documentElement.style.setProperty('--hue',hue);$('colour').value=hue;colors=[0,1,2,3].map(i=>['hsla('+((hue+10+i*6)%360)+', '+(47+i*9)+'%, '+(57+i*12)+'%, '+(.52+i*.15)+')']);try{localStorage.setItem('murmuration-hue',hue)}catch{}}
try{colour(localStorage.getItem('murmuration-hue')??175)}catch{colour(175)}
$('colour').addEventListener('input',e=>colour(e.target.value));
for(let i=0;i<N;i++){
 const a=rand()*Math.PI*2,b=rand()*2-1,r=Math.cbrt(rand()),k=Math.sqrt(1-b*b);
 x[i]=Math.cos(a)*k*r*Math.min(hw*.76,315); y[i]=Math.sin(a)*k*r*Math.min(hh*.46,145);z[i]=b*r*155;
 const v=86+rand()*32;vx[i]=v+rand()*10;vy[i]=(rand()-.5)*24;vz[i]=(rand()-.5)*24;phase[i]=rand()*6.283;
}
function simulate(step){
 t+=step;
 grid.clear();
 let mx=0,my=0,mz=0,ux=0,uy=0,uz=0;
 for(let i=0;i<N;i++){mx+=x[i];my+=y[i];mz+=z[i];ux+=vx[i];uy+=vy[i];uz+=vz[i];const k=key(Math.floor(x[i]/cell),Math.floor(y[i]/cell),Math.floor(z[i]/cell));next[i]=grid.get(k)??-1;grid.set(k,i)}
 mx/=N;my/=N;mz/=N;ux/=N;uy/=N;uz/=N;
 centX=mx;centY=my;centZ=mz;
 // A directional turn begins with the leading edge and travels through
 // the flock. Individual neighbors transmit and soften it rather than following a path.
 heading=fromHeading+(toHeading-fromHeading)*smooth((t-turnAt-turnDelay*.48)/1.10);
 const edge=Math.max(Math.abs(mx)/(hw*.50),Math.abs(my)/(hh*.48));
 const outward=mx*Math.cos(heading)/(hw*hw)+my*Math.sin(heading)/(hh*hh);
 if(t>=nextTurn||(t-turnAt>2.05&&edge>.56&&outward>.00015)){
   const edgeAngle=Math.atan2(-my+tiltY*hh*.17,-mx+tiltX*hw*.17);
   const change=(.95+Math.random()*1.5)*(Math.random()<.5?-1:1);
   const angle=edge>.48&&outward>0?edgeAngle+(Math.random()-.5)*.85:heading+change;
   beginTurn(mx,my,angle);
 }
 const wave=Math.sin(t*.36),turn=Math.sin(t*.14+1.5);
 const bank=Math.sin(Math.PI*clamp((t-turnAt)/(turnDelay+1.1),0,1));
 const targetSpread=Math.min(hw*.54,hh*.55,220)*(1+.15*Math.sin(t*.52+1.8));
 const spacePressure=clamp((targetSpread-spreadRadius)/targetSpread,-.18,.90)*1.0;
 const targetZ=90*Math.sin(t*.21+.6);
 const pointerDecay=pointer.active?1:Math.exp(-(performance.now()-pointer.at)/420);
 let dispersion=0,turning=0,meanSpeed=0,contact=0;
 for(let i=0;i<N;i++){
  const xi=x[i],yi=y[i],zi=z[i],vxi=vx[i],vyi=vy[i],vzi=vz[i],gx=Math.floor(xi/cell),gy=Math.floor(yi/cell),gz=Math.floor(zi/cell);
  let n=0,sx=0,sy=0,sz=0,cx=0,cy=0,cz=0,alx=0,aly=0,alz=0,checked=0;
  // Local alignment, attraction, and collision avoidance in all three dimensions.
  // Grid limits neighbor work; stride across crowded buckets to preserve mobile frame rate.
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
    let j=grid.get(key(gx+a,gy+b,gz+c))??-1, bucket=0;
    while(j>=0&&bucket<24){
     const k=j;j=next[j];bucket++;
     if(k===i)continue;
     const dx=x[k]-xi,dy=y[k]-yi,dz=z[k]-zi,d2=dx*dx+dy*dy+dz*dz;if(d2>R2||d2<.001)continue;
     const w=1-d2/R2;n+=w;cx+=dx*w;cy+=dy*w;cz+=dz*w;alx+=vx[k]*w;aly+=vy[k]*w;alz+=vz[k]*w;
     if(d2<sep2){const f=(1-d2/sep2)*65/(Math.sqrt(d2)+.8);sx-=dx*f;sy-=dy*f;sz-=dz*f}
     checked++;
    }
  }
  let fx=0,fy=0,fz=0;
  if(n>.05){fx=(alx/n-vxi)*1.20+(cx/n)*.35+sx*.68;fy=(aly/n-vyi)*1.20+(cy/n)*.35+sy*.68;fz=(alz/n-vzi)*1.20+(cz/n)*.35+sz*.68}
  const dx=xi-mx,dy=yi-my,dz=zi-mz;
  // Weak long-range cohesion keeps isolated birds connected, while shear waves stretch
  // and fold the flock rather than forcing it into a single solid ball.
  const spanX=Math.min(hw*.69,330)*(1+.21*wave),spanY=Math.min(hh*.57,240)*(1-.25*wave),spanZ=190;
  const shell=Math.sqrt((dx/spanX)**2+(dy/spanY)**2+(dz/spanZ)**2);
  const tether=.032+Math.max(0,shell-.85)*.33-spacePressure;
  const ahead=((xi-turnX)*axisX+(yi-turnY)*axisY),lag=turnDelay*clamp(.55-ahead/620,0,1);
  const progress=smooth((t-turnAt-lag)/.83),localHeading=fromHeading+(toHeading-fromHeading)*progress;
  const localBank=Math.sin(Math.PI*progress)*turnSign;
  const coherence=99+19*bank+15*Math.sin(t*.43+dz*.008+ahead*.006);
  const forwardX=Math.cos(localHeading),forwardY=Math.sin(localHeading);
  const cross=-dx*forwardY+dy*forwardX;
  const curl=.0052*cross*localBank+.28*Math.sin(t*.38+ahead*.009+dz*.011);
  const desiredX=Math.cos(localHeading+curl)*coherence,desiredY=Math.sin(localHeading+curl)*coherence;
  fx+=-dx*tether+(desiredX-vxi)*1.33+tiltX*30;
  fy+=-dy*tether+(desiredY-vyi)*1.33+tiltY*30;
  fz+=-dz*tether+(targetZ-mz)*.10-uz*.16+(localBank*cross*.27)+24*Math.sin(t*.39+dx*.007);
  // A banking flock ripples, compresses, and stretches rather than orbiting its center.
  fx+=-forwardY*localBank*dz*.16+10*Math.sin(t*.39+yi*.008+zi*.005);
  fy+=forwardX*localBank*dz*.16+10*Math.cos(t*.37+xi*.009+zi*.006);
  if(pointerDecay>.025){
   const persp=720/(720+zi*.68),px=xi*persp,py=yi*persp;
   const pdx=px-pointer.x,pdy=py-pointer.y,dist=Math.sqrt(pdx*pdx+pdy*pdy),radius=small?153:180;
   if(dist<radius){
    const strength=(1-dist/radius)**1.25*pointerDecay;
    fx+=(pdx/(dist+4)*320+pointer.dx*.7)*strength;fy+=(pdy/(dist+4)*320+pointer.dy*.7)*strength;
    fz+=Math.sin(phase[i]+t)*88*strength;contact+=strength;
   }
  }
  const perspective=720/(720+zi*.68),bx=hw*.87/perspective,by=hh*.80/perspective;
  if(Math.abs(xi)>bx)fx-=(Math.abs(xi)-bx)*Math.sign(xi)*5.5;
  if(Math.abs(yi)>by)fy-=(Math.abs(yi)-by)*Math.sign(yi)*5.5;
  if(Math.abs(zi)>285)fz-=(Math.abs(zi)-285)*Math.sign(zi)*2.1;
  const fmag=Math.hypot(fx,fy,fz),limit=235;
  if(fmag>limit){const f=limit/fmag;fx*=f;fy*=f;fz*=f}
  ax[i]=fx;ay[i]=fy;az[i]=fz;
  dispersion+=Math.sqrt(dx*dx+dy*dy+dz*dz);turning+=Math.hypot(fx,fy,fz);
 }
 for(let i=0;i<N;i++){
   let u=vx[i]+ax[i]*step,v=vy[i]+ay[i]*step,w=vz[i]+az[i]*step,sp=Math.hypot(u,v,w);
   const wanted=clamp(sp,34,150);if(sp>.01&&wanted!==sp){const f=wanted/sp;u*=f;v*=f;w*=f}
   vx[i]=u;vy[i]=v;vz[i]=w;x[i]+=u*step;y[i]+=v*step;z[i]+=w*step;meanSpeed+=wanted;
 }
 spreadRadius=lerp(spreadRadius,dispersion/N,.16);
 interaction=lerp(interaction,clamp(contact/(N*.12),0,1),.15);
 window.murmurationSoundFeed?.({density:clamp(1-dispersion/N/270,0,1),turn:clamp(turning/N/155,0,1),speed:clamp(meanSpeed/N/150,0,1),bank,pan:clamp(mx/hw,-1,1),touch:interaction});
}
function draw(){
 g.clearRect(0,0,W,H);
 // Four depth passes make near wings slightly brighter and larger than distant ones.
 const paths=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
 const cx=W/2,cy=H/2,sw=Math.sin(t*2.15),cw=Math.cos(t*2.15);
 const smallPaths=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
 const renderScale=Math.max(.77,Math.min(1.27,scale));
 for(let i=0;i<N;i++){
  const p=720/(720+z[i]*.68),px=cx+x[i]*scale*p,py=cy+y[i]*scale*p;
  if(px<-6||py<-6||px>W+6||py>H+6)continue;
  const depth=clamp(Math.floor((245-z[i])/125),0,3),path=paths[depth];
  const len=clamp((small?1.35:1.65)*p*(.82+.23*Math.sin(phase[i]+t*8)),.60,2.3)*renderScale;
  const mag=Math.hypot(vx[i],vy[i])||1,ux=vx[i]/mag,uy=vy[i]/mag;
  const flap=.5+.42*Math.sin(phase[i]+t*(7.3+(i%5)*.53));
  const wing=len*(.50+.35*flap),tail=len*.66;
  path.moveTo(px-ux*tail-uy*wing,py-uy*tail+ux*wing);
  path.lineTo(px+ux*len*.40,py+uy*len*.40);
  path.lineTo(px-ux*tail+uy*wing,py-uy*tail-ux*wing);
  // Small birds occupy three-dimensional positions around each flock agent.
  // Individual phase, depth, and wing orientation keep the texture granular.
  for(let j=i*companions,end=j+companions;j<end;j++){
    const drift=os[j]*cw+oc[j]*sw,side=oc[j]*cw-os[j]*sw;
    const zz=z[i]+oz[j]+drift*3,pp=720/(720+zz*.68);
    const bx=cx+(x[i]+ox[j]+drift*5+ux*side*3)*scale*pp;
    const by=cy+(y[i]+oy[j]+side*5+uy*drift*3)*scale*pp;
    const bDepth=clamp(Math.floor((245-zz)/125),0,3);
    const bPath=smallPaths[bDepth],l=clamp(pp*ow[j]*(.72+.19*drift),.42,1.5)*renderScale;
    const du=ux*.9-uy*.3*side,dv=uy*.9+ux*.3*side;
    bPath.moveTo(bx-du*l,by-dv*l);bPath.lineTo(bx+du*l,by+dv*l);
  }
 }
 g.lineCap='round';g.lineJoin='round';
 for(let j=0;j<4;j++){g.strokeStyle=colors[j][0];g.lineWidth=.49+j*.15;g.stroke(smallPaths[j])}
 g.strokeStyle='hsla('+hue+',75%,68%,.09)';g.lineWidth=2.8;g.stroke(paths[3]);
 for(let j=0;j<4;j++){g.strokeStyle=colors[j][0];g.lineWidth=.63+j*.21;g.stroke(paths[j])}
}
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden){wasHidden=true;last=now;return}
 if(wasHidden){wasHidden=false;acc=0;last=now}
 const delta=last?Math.min(.067,(now-last)/1000):0;last=now;acc=Math.min(acc+delta,dt*2);
 let n=0;const speed=reduced?.48:1;
 while(acc>=dt&&n<2){simulate(dt*speed);acc-=dt;n++}
 if(n||!renderTime){draw();renderTime=now}
}
requestAnimationFrame(loop);
function position(e){const rect=canvas.getBoundingClientRect();return {x:(e.clientX-rect.left-W/2)/scale,y:(e.clientY-rect.top-H/2)/scale}}
canvas.addEventListener('pointerdown',e=>{if(pointer.active)return;const p=position(e);pointer={active:true,x:p.x,y:p.y,dx:0,dy:0,at:performance.now(),id:e.pointerId};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!pointer.active||pointer.id!==e.pointerId)return;const p=position(e),now=performance.now(),dt=Math.max(.015,(now-pointer.at)/1000);pointer.dx=clamp((p.x-pointer.x)/dt,-220,220);pointer.dy=clamp((p.y-pointer.y)/dt,-220,220);pointer.x=p.x;pointer.y=p.y;pointer.at=now});
function release(e){if(e.pointerId!==pointer.id)return;pointer.active=false;pointer.at=performance.now();pointer.dx=pointer.dy=0;pointer.id=null}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pointer={active:false,x:centX,y:centY,dx:0,dy:0,at:performance.now(),id:null}}});
const motion=$('motion');
let baseBeta=null,baseGamma=null,lastAngle=null;
function orient(e){if(!hasMotion||e.beta===null||e.gamma===null)return;const angle=screen.orientation?.angle??window.orientation??0;if(angle!==lastAngle){lastAngle=angle;baseBeta=e.beta;baseGamma=e.gamma;}const a=angle*Math.PI/180;let u=clamp((e.gamma-baseGamma)/26,-1,1),v=clamp((e.beta-baseBeta)/26,-1,1);tiltX=lerp(tiltX,u*Math.cos(a)+v*Math.sin(a),.10);tiltY=lerp(tiltY,v*Math.cos(a)-u*Math.sin(a),.10)}
if('DeviceOrientationEvent' in window&&small){
 motion.classList.add('available');
 motion.addEventListener('click',async()=>{
  if(hasMotion){hasMotion=false;tiltX=tiltY=0;removeEventListener('deviceorientation',orient);motion.setAttribute('aria-pressed','false');motion.setAttribute('aria-label','Enable device motion');return}
  try{if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error('Permission declined');hasMotion=true;baseBeta=baseGamma=lastAngle=null;addEventListener('deviceorientation',orient,{passive:true});motion.setAttribute('aria-pressed','true');motion.setAttribute('aria-label','Disable device motion');status.textContent='Device motion enabled'}catch{status.textContent='Device motion unavailable'}
 })
}
$('save').addEventListener('click',()=>{const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;const ctx=c.getContext('2d'),r=ctx.createRadialGradient(c.width*.5,c.height*.43,0,c.width*.5,c.height*.5,Math.max(c.width,c.height)*.66);r.addColorStop(0,'hsl('+hue+' 36% 10%)');r.addColorStop(.55,'hsl('+hue+' 36% 5%)');r.addColorStop(1,'#040609');ctx.fillStyle=r;ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(canvas,0,0);const a=document.createElement('a');a.download='murmuration.png';a.href=c.toDataURL('image/png');a.click()});
})();
