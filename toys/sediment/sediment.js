'use strict';
(()=>{
 const portraitQuery=window.matchMedia('(max-width: 600px) and (orientation: portrait)');
 let W=portraitQuery.matches?184:300,H=portraitQuery.matches?300:184;
 const N=W*H,$=id=>document.getElementById(id);
 document.documentElement.classList.toggle('portrait-frame',portraitQuery.matches);
 const canvas=$('sand'),frame=$('frame'),status=$('status'),colour=$('colour'),bloom=$('bloom'),save=$('save'),motion=$('motion');
 canvas.width=bloom.width=W;canvas.height=bloom.height=H;
 const ctx=canvas.getContext('2d',{alpha:false});let image=ctx.createImageData(W,H),pix=new Uint32Array(image.data.buffer);
 const glowCtx=bloom.getContext('2d');let glowImage=glowCtx.createImageData(W,H),glowPix=new Uint32Array(glowImage.data.buffer);
 const grain=new Uint8Array(N),tone=new Uint8Array(N),bg=new Uint32Array(N),mobility=new Uint8Array(N),vacated=new Uint32Array(N),movedAt=new Uint32Array(N);
 const flow=new Float32Array(300), drift=new Float32Array(300), vertical=new Float32Array(300);
 let seed=(Date.now()>>>0)||9841;
 function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;}
 const int=n=>Math.floor(rnd()*n),clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
 const pack=(r,g,b)=>(255<<24)|(b<<16)|(g<<8)|r;
 // Dark mineral grains, tarnished jade, and luminous phosphor-green flecks.
 const colors=[[0,0,0],[31,48,43],[39,75,62],[50,106,78],[71,144,76],[104,192,63],[160,242,75],[208,255,131]];
 let palette,iridescent,halo1,halo2,hue=100,tilt=0,dragging=false;
 let motionEnabled=false,motionGravity=0,motionFlat=false,sensorPolarity=0,filtered=null,motionSampleSeen=false,motionTimeout=null;
 function shiftRGB(rgb,offset){
   const [r,g,b]=rgb.map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
   if(!d)return rgb;
   let h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;
   h=((h*60+offset)%360+360)%360;
   const sat=d/(1-Math.abs(2*l-1)),c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
   const a=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
   return a.map(v=>Math.round((v+m)*255));
 }
 function setColour(value){
   hue=clamp(Number(value)||0,0,359);
   const offset=hue-100,shift=rgb=>shiftRGB(rgb,offset);
   palette=colors.map((c,k)=>Array.from({length:9},(_,j)=>pack(...shiftRGB(c.map(v=>clamp(v+(j-4)*4,0,255)),offset+(k===4?135:k===3?20:0)))));
   iridescent=Array.from({length:9},(_,j)=>pack(...shiftRGB([clamp(177+j*4,0,255),clamp(224+j*3,0,255),clamp(153+j*6,0,255)],offset+75)));
   halo1=pack(...shift([33,55,29]));halo2=pack(...shift([32,51,28]));
   const shades=Array.from({length:8},(_,glow)=>pack(...shift([13+glow,22+glow,19+glow])));
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)bg[y*W+x]=shades[Math.round(3*Math.sin(x/W*Math.PI)+3*Math.sin(y/H*Math.PI))];
   document.documentElement.style.setProperty('--hue',hue);
   colour.value=String(hue);
   try{localStorage.setItem('sediment-hue',String(hue));}catch{}
   render();
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x;
   const sx=x*300/W,ridge=(p,w,h)=>h*Math.max(0,1-Math.abs(sx-p)/w);
   const hills=ridge(58,76,40)+ridge(196,105,56)+ridge(279,45,20);
   const top=(W===300?148:214)-hills*(W===300?1:.65)+Math.round(5*Math.sin(sx*.05));
   if(y>=top){
     const phase=Math.floor((y-top+5*Math.sin(x*.047)+3*Math.sin(x*.105+y*.04))/5);
     const layers=[2,3,1,4,5,6,4,2,1,3,6,7,3,2,4,5,1,2,3,5];
     grain[i]=layers[(phase%layers.length+layers.length)%layers.length];
     if(rnd()<.06)grain[i]=clamp(grain[i]+(rnd()<.5?-1:1),1,7);
     tone[i]=int(9);mobility[i]=int(256);
   }
 }
 let elapsed=0,last=0,acc=0,tick=0,still=0,active=false,turning=false,raf=0,backgroundTimer=0,wasBackground=false,phaseA=rnd()*6.28,phaseB=rnd()*6.28;
 const density=[0,.115,.155,.20,.245,.275,.34,.38];
 function render(){
   pix.set(bg);glowPix.fill(0);
   for(let i=0;i<N;i++)if(grain[i]){
     const g=grain[i],t=tone[i],exposed=(i>=W&&!grain[i-W])||(i+W<N&&!grain[i+W]);
     const glint=active&&exposed&&g>=5&&mobility[i]%19===0&&((tick+mobility[i]*3+i)%97)<5;
     pix[i]=glint?iridescent[t]:palette[g][t];
     if(g>=6||glint)glowPix[i]=(pix[i]&0xffffff)|((glint?170:g===7?107:62)<<24);
     // Tiny phosphorescent pixels beside exposed bright grains; no blurred texture.
     if(grain[i]===7){
       if(i>=W&&!grain[i-W])pix[i-W]=halo1;
       if(i%W>0&&!grain[i-1])pix[i-1]=halo2;
     }
   }
   ctx.putImageData(image,0,0);glowCtx.putImageData(glowImage,0,0);
 }
 function move(i,j){grain[j]=grain[i];tone[j]=tone[i];mobility[j]=mobility[i];grain[i]=0;vacated[i]=tick+1;movedAt[j]=tick+1;}
 const empty=i=>i>=0&&i<N&&grain[i]===0;
 // Map the grid into gravity-aligned coordinates for all four quadrants.
 // The original grain arrays never rotate during a drag; gravity rotates through them.
 function gravity(){
   const physicalAngle=tilt+(motionEnabled?motionGravity:0),n=Math.round(physicalAngle/90),q=((n%4)+4)%4,lean=Math.sin((physicalAngle-n*90)*Math.PI/180);
   if(q===0)return {gw:W,gh:H,base:0,cross:1,down:W,lean};
   if(q===1)return {gw:H,gh:W,base:(H-1)*W,cross:-W,down:1,lean};
   if(q===2)return {gw:W,gh:H,base:N-1,cross:-1,down:-W,lean};
   return {gw:H,gh:W,base:W-1,cross:W,down:-1,lean};
 }
 // Optical and acoustic motion share the same grain events; the sound is not a
 // pre-recorded loop or music track. Aggregate by type to keep iPhone CPU use low.
 let soundFall=0,soundSlide=0,soundContact=0,soundPan=0,soundCount=0;
 function quietSound(){window.sedimentSoundFeed?.(0,0,0,0);}
 function step(rate){
   const {gw,gh,base,cross,down,lean}=gravity(),side=lean>0?1:-1,leaning=Math.abs(lean)>.035;
   let moved=0;
   const sonic=typeof window.sedimentSoundFeed==='function';
   const theta=tilt*Math.PI/180,cs=Math.cos(theta),sn=Math.sin(theta),panDen=(Math.abs(cs)*W+Math.abs(sn)*H)/2;
   function acoustic(j,sliding,contact){
     if(!sonic)return;
     if(sliding)soundSlide++;else soundFall++;
     if(contact)soundContact++;
     soundPan+=((j%W-(W-1)/2)*cs-(Math.floor(j/W)-(H-1)/2)*sn)/panDen;
     soundCount++;
   }
   for(let x=0;x<gw;x++){
     const f=Math.sin(x*.107+elapsed*.22+phaseA)+.55*Math.sin(x*.213-elapsed*.36+phaseB)+.43*Math.sin(x*.048+elapsed*.13+phaseB);
     const early=Math.max(0,1-elapsed/18),channels=clamp((f+1.8)/3.6,0,1);
     flow[x]=(1-early)*(.83+.25*f)+early*(.15+2.2*channels*channels);
     drift[x]=Math.sin(x*.067-elapsed*.19+phaseB);
   }
   for(let y=0;y<gh;y++)vertical[y]=.8+.22*Math.sin(y*.108+elapsed*.44+phaseA);
   for(let y=gh-1;y>=0;y--){
     let dir=(y+tick)%2?1:-1;
     for(let x=dir===1?0:gw-1;dir===1?x<gw:x>=0;x+=dir){
       const i=base+y*down+x*cross,g=grain[i];if(!g||movedAt[i]===tick+1)continue;
       const exposed=y===0||(y>0&&empty(i-down))||(y<gh-1&&empty(i+down));
       if(leaning&&x+side>=0&&x+side<gw&&empty(i+side*cross)&&exposed&&rnd()<Math.abs(lean)*.65){const j=i+side*cross;move(i,j);if(sonic)acoustic(j,true,y===gh-1||!empty(j+down));moved++;continue;}
       if(y===gh-1)continue;
       const d=i+down;
       if(empty(d)){
         if(vacated[d]===tick+1&&elapsed<15&&rnd()<.78)continue;
         const freeGrain=y>0&&empty(i-down);
         const individual=(.48+mobility[i]/255*1.13)*(mobility[i]<4?.55:1);
         const chance=Math.min(.83,density[g]*flow[x]*vertical[y]*individual*(freeGrain?1.25:1)*rate);
         if(rnd()<chance){
           let j=d,sign=drift[x]+lean*2+.6*Math.sin(y*.11+elapsed*.32+phaseA)+(rnd()-.5)*1.1>0?1:-1;
           if(x+sign>=0&&x+sign<gw&&rnd()<(freeGrain?.31:.10)&&empty(d+sign*cross))j=d+sign*cross;
           move(i,j);if(sonic)acoustic(j,false,y+1===gh-1||!empty(j+down));moved++;
         }
       }else{
         let sign=rnd()<.5?-1:1;
         const recent=y>0&&movedAt[i-down]>0&&tick+1-movedAt[i-down]<7;
         if(rnd()<(recent?.5:.25)*rate||leaning&&rnd()<Math.abs(lean)*.35){
           if(leaning&&rnd()<Math.abs(lean))sign=side;
           for(let k=0;k<2;k++,sign=-sign){
             if(x+sign<0||x+sign>=gw)continue;
             const j=d+sign*cross;
             if(empty(j)&&!(elapsed<15&&vacated[j]===tick+1&&rnd()<.7)){move(i,j);if(sonic)acoustic(j,true,y+1===gh-1||!empty(j+down));moved++;break;}
           }
         }
       }
     }
   }
   tick++;return moved;
 }
 function mobilityRemains(){
   const {gw,gh,base,cross,down,lean}=gravity(),side=lean>0?1:-1,leaning=Math.abs(lean)>.035;
   for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
     const i=base+y*down+x*cross;if(!grain[i])continue;
     if(y<gh-1&&(empty(i+down)||(x>0&&empty(i+down-cross))||(x<gw-1&&empty(i+down+cross))))return true;
     if(leaning&&x+side>=0&&x+side<gw&&empty(i+side*cross)&&(y===0||(y>0&&empty(i-down))||(y<gh-1&&empty(i+down))))return true;
   }
   return false;
 }
 // Scale only when needed to keep the rotated rectangle inside the viewport.
 function updateTransform(flipAngle=0){
   const w=frame.offsetWidth||W,h=frame.offsetHeight||H,theta=tilt*Math.PI/180;
   const bw=Math.abs(Math.cos(theta))*w+Math.abs(Math.sin(theta))*h,bh=Math.abs(Math.sin(theta))*w+Math.abs(Math.cos(theta))*h;
   let scale=1;
   if(frame.parentElement&&window.innerWidth&&window.innerHeight){
     const rect=frame.parentElement.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
     const header=document.querySelector('header'),controls=document.querySelector('.controls');
     const hr=header?.getBoundingClientRect(),cr=controls?.getBoundingClientRect();
     const top=hr&&hr.height>0?hr.bottom:0,bottom=cr&&cr.height>0?cr.top:window.innerHeight;
     const aw=Math.min(cx,window.innerWidth-cx)*2-8;
     const ah=Math.min(cy-top,bottom-cy)*2-4;
     scale=clamp(Math.min(1,aw/bw,ah/bh),.2,1);
   }
   frame.style.transform='scale('+scale+') rotateZ('+tilt+'deg) rotateX('+flipAngle+'deg)';
 }
 // requestAnimationFrame stops when the browser tab is hidden. Continue the
 // same simulation using a timer, without wasting work on invisible pixels.
 function stopClock(){if(raf){cancelAnimationFrame(raf);raf=0;}if(backgroundTimer){clearTimeout(backgroundTimer);backgroundTimer=0;}}
 function schedule(){
   if(!active)return;
   if(document.hidden){
     backgroundTimer=setTimeout(()=>{backgroundTimer=0;loop(performance.now());},acc>=1/32?0:25);
   }else raf=requestAnimationFrame(now=>{raf=0;loop(now);});
 }
 function wake(){if(active)return;active=true;still=0;last=performance.now();wasBackground=document.hidden;schedule();}
 function loop(now){
   if(!active)return;
   const hidden=document.hidden,catchingUp=hidden||wasBackground||acc>.12;
   if(motionEnabled&&motionFlat&&!dragging){active=false;quietSound();if(!hidden)render();return;}
   const dt=Math.max(0,(now-last)/1000);last=now;wasBackground=hidden;
   // Background timers may be delayed, especially on iOS. Retain elapsed
   // time as simulation debt and work through it in bounded batches.
   acc+=catchingUp?Math.min(dt,600):Math.min(.10,dt||.016);
   let moved=0,steps=0,interval=1/32;
   const deadline=performance.now()+(hidden?75:12),limit=catchingUp?64:3;
   soundFall=soundSlide=soundContact=soundPan=soundCount=0;
   while(active&&acc>=interval&&steps<limit){
     elapsed+=interval;
     const changes=step(1);moved+=changes;acc-=interval;steps++;
     still=changes?0:still+1;
     if(!dragging&&still>=64){
       if(!mobilityRemains()){active=false;acc=0;status.textContent='Tap to flip';break;}
       still=0;
     }
     if(catchingUp&&performance.now()>=deadline)break;
   }
   if(steps){
     if(!hidden)render();
     if(active)window.sedimentSoundFeed?.(soundFall/steps,soundSlide/steps,soundContact/steps,soundCount?soundPan/soundCount:0);
     else quietSound();
   }
   schedule();
 }
 document.addEventListener('visibilitychange',()=>{
   stopClock();
   if(document.hidden){wasBackground=true;if(active)loop(performance.now());}
   else {if(active)loop(performance.now());render();}
 });
 function flip(){
   if(turning||dragging)return;
   turning=true;active=false;quietSound();stopClock();status.textContent='Turning';
   // The top edge tilts toward the viewer around the horizontal axis.
   updateTransform(-180);
   const finish=()=>{
     // Rotate about horizontal axis: reverse rows only, preserving left/right.
     for(let y=0;y<Math.floor(H/2);y++)for(let x=0;x<W;x++){
       const i=y*W+x,j=(H-1-y)*W+x;
       let t=grain[i];grain[i]=grain[j];grain[j]=t;t=tone[i];tone[i]=tone[j];tone[j]=t;t=mobility[i];mobility[i]=mobility[j];mobility[j]=t;
     }
     frame.style.transition='none';updateTransform();render();void frame.offsetWidth;frame.style.transition='';
     elapsed=0;acc=0;still=0;phaseA=rnd()*6.28;phaseB=rnd()*6.28;vacated.fill(0);movedAt.fill(0);last=performance.now();turning=false;active=true;status.textContent='Settling';
     wasBackground=document.hidden;schedule();applyOrientation();
   };
   setTimeout(finish,window.matchMedia('(prefers-reduced-motion: reduce)').matches?30:1270);
 }
 function applyOrientation(){
   const portrait=portraitQuery.matches;
   if(turning||portrait===(W===184))return;
   if(dragging)settleTilt();
   pointer=null;clearTimeout(tapTimer);tapTimer=null;lastTap=0;
   const oldW=W,oldH=H;
   const a=grain.slice(),b=tone.slice(),m=mobility.slice();
   W=oldH;H=oldW;
   for(let y=0;y<oldH;y++)for(let x=0;x<oldW;x++){
     const i=y*oldW+x;
     const nx=portrait?oldH-1-y:y,ny=portrait?x:oldW-1-x,j=ny*W+nx;
     grain[j]=a[i];tone[j]=b[i];mobility[j]=m[i];
   }
   canvas.width=bloom.width=W;canvas.height=bloom.height=H;
   image=ctx.createImageData(W,H);pix=new Uint32Array(image.data.buffer);
   glowImage=glowCtx.createImageData(W,H);glowPix=new Uint32Array(glowImage.data.buffer);
   document.documentElement.classList.toggle('portrait-frame',portrait);
   tilt=0;vacated.fill(0);movedAt.fill(0);elapsed=0;still=0;acc=0;
   frame.style.transition='none';updateTransform();void frame.offsetWidth;frame.style.transition='';
   setColour(hue);wake();
 }
 if(portraitQuery.addEventListener)portraitQuery.addEventListener('change',applyOrientation);
 else if(portraitQuery.addListener)portraitQuery.addListener(applyOrientation);
 window.addEventListener('resize',()=>{applyOrientation();if(!turning)updateTransform();});
 // Two taps within a short window toggle an uninterrupted gallery view.
 function toggleFullscreen(){
   if(document.fullscreenElement){document.exitFullscreen?.();return;}
   if(document.body.classList.contains('immersive')){document.body.classList.remove('immersive');requestAnimationFrame(()=>updateTransform());return;}
   document.body.classList.add('immersive');requestAnimationFrame(()=>updateTransform());
   if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 }
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('immersive');requestAnimationFrame(()=>updateTransform());});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape')document.body.classList.remove('immersive');
   if(e.target===frame&&e.key.toLowerCase()==='f'){e.preventDefault();toggleFullscreen();}
 });
 let pointer=null,downX=0,downY=0,tapTimer=null,lastTap=0,centerX=0,centerY=0,lastPointerAngle=0,lastX=0,linearDrag=false;
 function settleTilt(){
   if(dragging){dragging=false;frame.classList.remove('dragging');still=0;updateTransform();}
 }
 frame.addEventListener('pointerdown',e=>{
   if(turning||pointer!==null||e.button!==0)return;
   pointer=e.pointerId;downX=e.clientX;downY=e.clientY;lastX=downX;
   const rect=frame.parentElement.getBoundingClientRect();centerX=rect.left+rect.width/2;centerY=rect.top+rect.height/2;
   lastPointerAngle=Math.atan2(downY-centerY,downX-centerX)*180/Math.PI;
   linearDrag=Math.hypot(downX-centerX,downY-centerY)<Math.min(rect.width,rect.height)*.16;
   frame.setPointerCapture(e.pointerId);
 });
 frame.addEventListener('pointermove',e=>{
   if(pointer!==e.pointerId)return;
   const dx=e.clientX-downX,dy=e.clientY-downY;
   if(!dragging&&Math.hypot(dx,dy)>7){dragging=true;clearTimeout(tapTimer);tapTimer=null;lastTap=0;frame.classList.add('dragging');wake();}
   if(dragging){
     if(linearDrag){tilt+=(e.clientX-lastX)/Math.max(1,frame.offsetWidth)*240;lastX=e.clientX;}
     else{
       const angle=Math.atan2(e.clientY-centerY,e.clientX-centerX)*180/Math.PI;
       if(Math.hypot(e.clientX-centerX,e.clientY-centerY)>12){let delta=angle-lastPointerAngle;delta=((delta+540)%360)-180;tilt+=delta;lastPointerAngle=angle;}
     }
     updateTransform();still=0;
   }
 });
 frame.addEventListener('pointerup',e=>{
   if(pointer!==e.pointerId)return;
   pointer=null;
   if(dragging){settleTilt();return;}
   const now=performance.now();
   if(tapTimer!==null&&now-lastTap<350){clearTimeout(tapTimer);tapTimer=null;lastTap=0;toggleFullscreen();}
   else{lastTap=now;tapTimer=setTimeout(()=>{tapTimer=null;flip()},340);}
 });
 frame.addEventListener('pointercancel',()=>{pointer=null;settleTilt();});
 frame.addEventListener('lostpointercapture',()=>{if(pointer!==null){pointer=null;settleTilt();}});
 frame.addEventListener('click',e=>{if(e.detail===0)flip();});
 // Motion is opt-in. On iOS the permission request must be inside a tap.
 // No sensor data is stored, transmitted, or read until the user enables it.
 const motionAvailable=typeof window.DeviceMotionEvent!=='undefined'&&
   ((navigator.maxTouchPoints||0)>0||window.matchMedia('(pointer: coarse)').matches);
 motion.hidden=!motionAvailable;
 function sensorState(enabled){
   motionEnabled=enabled;motion.setAttribute('aria-pressed',String(enabled));
   motion.setAttribute('aria-label',enabled?'Disable motion control':'Enable motion control');
   motion.title=enabled?'Disable motion control':'Enable motion control';
 }
 function stopMotion(){
   window.removeEventListener('devicemotion',onMotion);
   clearTimeout(motionTimeout);motionTimeout=null;sensorState(false);
   motionGravity=0;motionFlat=false;filtered=null;sensorPolarity=0;motionSampleSeen=false;
   if(!turning){still=0;wake();}
 }
 function screenGravity(x,y){
   // Device axes are relative to natural portrait. Project onto the currently
   // displayed screen axes, including landscape orientations.
   const rawAngle=Number.isFinite(window.orientation)?window.orientation:
     Number.isFinite(window.screen?.orientation?.angle)?window.screen.orientation.angle:0;
   const r=rawAngle*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
   return {x:-x*c-y*s,y:-x*s+y*c};
 }
 function onMotion(event){
   if(!motionEnabled)return;
   const a=event.accelerationIncludingGravity;
   if(!a||![a.x,a.y,a.z].every(Number.isFinite))return;
   motionSampleSeen=true;
   if(!filtered)filtered={x:a.x,y:a.y,z:a.z};
   else{const k=.16;filtered.x+=(a.x-filtered.x)*k;filtered.y+=(a.y-filtered.y)*k;filtered.z+=(a.z-filtered.z)*k;}
   const g=screenGravity(filtered.x,filtered.y),magnitude=Math.hypot(g.x,g.y);
   // Safari and other engines have historically differed in accelerometer
   // polarity. Calibrate from the first upright or face-up reading.
   if(!sensorPolarity){
     if(Math.abs(g.y)>2.5&&Math.abs(g.y)>.55*Math.abs(g.x))sensorPolarity=g.y>=0?1:-1;
     else if(Math.abs(filtered.z)>4)sensorPolarity=filtered.z>=0?1:-1;
     else return;
   }
   const prevFlat=motionFlat;
   motionFlat=motionFlat?magnitude<1.8:magnitude<1.1;
   if(motionFlat){if(!prevFlat)status.textContent='Motion paused while flat';return;}
   const next=Math.atan2(g.x*sensorPolarity,g.y*sensorPolarity)*180/Math.PI;
   const delta=((next-motionGravity+540)%360)-180;
   // A small dead band and low-pass filtering keep tiny sensor fluctuations
   // from shaking the sand or restarting a completely settled scene.
   if(Math.abs(delta)>=2.5||prevFlat){
     motionGravity+=delta;still=0;status.textContent='Motion control active';
     if(!turning)wake();
   }
 }
 motion.addEventListener('click',async()=>{
   if(motionEnabled){stopMotion();return;}
   if(!motionAvailable)return;
   try{
     if(typeof window.DeviceMotionEvent.requestPermission==='function'){
       const granted=await window.DeviceMotionEvent.requestPermission();
       if(granted!=='granted'){status.textContent='Motion permission was not granted';return;}
     }
     filtered=null;sensorPolarity=0;motionSampleSeen=false;motionFlat=false;motionGravity=0;sensorState(true);
     window.addEventListener('devicemotion',onMotion,{passive:true});
     motionTimeout=setTimeout(()=>{if(!motionSampleSeen){stopMotion();status.textContent='Motion sensor unavailable on this device';motion.title='Motion sensor unavailable';}},3000);
   }catch{status.textContent='Motion unavailable; drag to rotate instead';sensorState(false);}
 });
 // Save the exact current landscape as crisp, high-resolution pixel artwork.
 save.addEventListener('click',()=>{
   const out=document.createElement('canvas');out.width=W*4;out.height=H*4;
   const c=out.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(canvas,0,0,out.width,out.height);
   c.save();c.globalAlpha=.34;c.globalCompositeOperation='screen';c.imageSmoothingEnabled=true;if('filter' in c)c.filter='blur(7px)';c.drawImage(bloom,0,0,out.width,out.height);c.restore();
   out.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sediment-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);},'image/png');
 });
 let saved=null;
 try{saved=localStorage.getItem('sediment-hue');}catch{}
 colour.addEventListener('input',()=>setColour(colour.value));
 setColour(saved===null?100:Number(saved));updateTransform();
})();
