'use strict';
(()=>{
 // The installation uses the four recordings from YMS's Bowls toy.
 // Grain motion controls a sparse, softly struck, reverberating sound field.
 const button=document.getElementById('sound'),status=document.getElementById('status');
 const Ctx=window.AudioContext||window.webkitAudioContext;
 const tuning=[349.23/345.5,392/390.3,440/444.5,587.33/593.2];
 const balance=[.85,.43,.9,.58],FADE=2.4;
 let ctx,master,dry,wet,reverb,buffers,loading,enabled=false,ready=false,generation=0,sleepTimer;
 let lastFeed=-1,lastStrike=-100,lastBowl=-1,energy=0,contactMean=0,charge=0,voices=new Set();
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 button.disabled=!Ctx;
 function update(on,message){
   enabled=on;button.setAttribute('aria-pressed',String(on));
   button.setAttribute('aria-label',on?'Fade sound out':'Fade sound in');
   button.title=on?'Fade sound out':'Fade sound in';
   if(message)status.textContent=message;
 }
 function setup(){
   if(ctx)return;
   ctx=new Ctx();
   master=ctx.createGain();master.gain.value=0;
   dry=ctx.createGain();dry.gain.value=.55;
   wet=ctx.createGain();wet.gain.value=.78;
   reverb=ctx.createConvolver();
   // Diffuse the bowl's own tail in a small, dark virtual space.
   const length=Math.floor(ctx.sampleRate*5.8),ir=ctx.createBuffer(2,length,ctx.sampleRate);
   for(let c=0;c<2;c++){
     const d=ir.getChannelData(c);let smooth=0;
     for(let i=0;i<length;i++){
       const t=i/ctx.sampleRate; smooth=.65*smooth+.35*(2*Math.random()-1);
       d[i]=smooth*(1-Math.exp(-t/.035))*Math.exp(-t/1.12);
     }
   }
   reverb.buffer=ir;
   const dark=ctx.createBiquadFilter();dark.type='lowpass';dark.frequency.value=1800;dark.Q.value=.5;
   dry.connect(master);reverb.connect(dark);dark.connect(wet);wet.connect(master);
   const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-15;limiter.knee.value=18;limiter.ratio.value=3;limiter.attack.value=.04;limiter.release.value=.65;
   master.connect(limiter);limiter.connect(ctx.destination);
 }
 async function load(){
   if(buffers)return buffers;
   if(!loading)loading=Promise.all([0,1,2,3].map(async i=>{
     const res=await fetch(new URL('bowls/bowl'+i+'.mp3',document.baseURI));
     if(!res.ok)throw Error('Bowl sample unavailable');
     return ctx.decodeAudioData(await res.arrayBuffer());
   })).then(b=>(buffers=b)).catch(err=>{loading=null;throw err;});
   return loading;
 }
 function ramp(to){
   const p=master.gain,t=ctx.currentTime;
   if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(t);
   else{const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t);}
   p.linearRampToValueAtTime(to,t+FADE);
 }
 function strike(amount,pan,contact=0){
   if(!ready||!enabled||voices.size>=3)return false;
   const t=ctx.currentTime;
   // Keep the four bowls, with an occasional airy octave above the deeper tones.
   const choices=[0,1,2,2,3].filter(i=>i!==lastBowl);
   const i=choices[Math.floor(Math.random()*choices.length)];
   lastBowl=i;lastStrike=t;
   const src=ctx.createBufferSource(),gain=ctx.createGain(),tone=ctx.createBiquadFilter();
   const airy=i>=2&&Math.random()<.40;
   src.buffer=buffers[i];src.playbackRate.value=tuning[i]*(airy?1:.5);
   tone.type='lowpass';tone.frequency.value=1450+950*amount;tone.Q.value=.5;
   const volume=balance[i]*(.22+.36*amount)*(airy?.68:1)*(.9+.1*Math.random());
   const duration=src.buffer.duration/src.playbackRate.value;
   gain.gain.setValueAtTime(0,t);
   gain.gain.linearRampToValueAtTime(volume,t+.26+(.20*(1-contact)));
   gain.gain.setTargetAtTime(volume*.60,t+1.1,2.5);
   const end=Math.min(duration,10.5);
   gain.gain.setTargetAtTime(0,t+Math.max(1.6,end-2.0),.42);
   src.connect(tone);tone.connect(gain);
   let panner;
   if(typeof ctx.createStereoPanner==='function'){
     panner=ctx.createStereoPanner();panner.pan.value=clamp(pan,-1,1)*.62;
     gain.connect(panner);panner.connect(dry);panner.connect(reverb);
   }else{gain.connect(dry);gain.connect(reverb);}
   voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();tone.disconnect();gain.disconnect();panner?.disconnect();};
   src.start(t);src.stop(t+end);return true;
 }
 function feed(falling,sliding,landing,pan){
   if(!enabled||!ready||ctx.state!=='running')return;
   const now=ctx.currentTime;
   if(falling===0&&sliding===0&&landing===0){
     energy=0;contactMean=0;charge=0;lastFeed=-1;return;
   }
   if(lastFeed>=0&&now-lastFeed<.075)return;
   const dt=lastFeed<0?.08:Math.min(.18,now-lastFeed);lastFeed=now;
   const scale=(v,max)=>clamp(Math.log1p(Math.max(0,v)/24)/Math.log1p(max/24),0,1);
   const f=scale(falling,1800),s=scale(sliding,650),c=scale(landing,950);
   const motion=clamp(f*.74+s*.63+c*.25,0,1);
   const priorEnergy=energy,priorContact=contactMean;
   energy=.66*energy+.34*motion;contactMean=.84*contactMean+.16*c;
   // Sound comes in separate resonant blooms rather than a continuous drone.
   // Grain movement charges the next bloom; strong onsets can release it early.
   charge+=dt*(f*.21+s*.57+c*.69);
   const onset=priorEnergy<.065&&energy>=.065;
   const impact=c-priorContact>.19||s>priorEnergy+.32;
   const gap=now-lastStrike;
   const strongEvent=(onset||impact)&&gap>4.2;
   if(energy>.045&&(strongEvent||(gap>5.5&&charge>3.8))){
     if(strike(clamp(Math.max(motion,c),.12,1),pan,c))charge=0;
   }
 }
 function turnOff(){
   generation++;update(false,'Sound fading out');ready=false;window.sedimentSoundFeed=undefined;
   ramp(0);clearTimeout(sleepTimer);
   sleepTimer=setTimeout(()=>{if(!enabled){for(const s of voices){try{s.stop();}catch{}}ctx.suspend().catch(()=>{});}},(FADE+.15)*1000);
 }
 button.addEventListener('click',async()=>{
   if(enabled){turnOff();return;}
   if(!Ctx)return;
   clearTimeout(sleepTimer);const token=++generation;
   try{
     setup();if('audioSession' in navigator){try{navigator.audioSession.type='ambient';}catch{}}
     const resume=ctx.resume();update(true,'Loading bowl sound');await resume;await load();
     if(token!==generation||!enabled)return;
     ready=true;window.sedimentSoundFeed=feed;lastFeed=-1;energy=0;charge=0;contactMean=0;lastStrike=-100;
     ramp(.80);update(true,'Sound enabled');
   }catch(e){
     if(token!==generation)return;
     update(false,'Sound unavailable');ready=false;window.sedimentSoundFeed=undefined;console.warn('Sediment sound:',e);
   }
 });
})();
