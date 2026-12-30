'use strict';
(()=>{
 // 0386 is the sole audio source. Three small excerpts of Dom's own recording
 // become a real-time cloud of fragments, not a background track or sequenced notes.
 const button=document.getElementById('sound'),status=document.getElementById('status');
 const Ctx=window.AudioContext||window.webkitAudioContext;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
 let ctx,master,bus,dry,wet,reverb,filter,buffers,loading,enabled=false,ready=false,generation=0,sleep;
 let last=-1,lastGrain=-1,next=0,energy=0,activity=0,contacts=0,position=0,bank=0,head=0,lastActive=-100,voices=new Map();
 button.disabled=!Ctx;
 function update(on,msg){enabled=on;button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Fade sound out':'Fade sound in');button.title=on?'Fade sound out':'Fade sound in';if(msg)status.textContent=msg}
 function setup(){
  if(ctx)return;
  ctx=new Ctx();master=ctx.createGain();master.gain.value=0;bus=ctx.createGain();bus.gain.value=1;
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=135;hp.Q.value=.5;
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=2600;filter.Q.value=.45;
  dry=ctx.createGain();dry.gain.value=.72;wet=ctx.createGain();wet.gain.value=.68;
  bus.connect(hp);hp.connect(filter);filter.connect(dry);dry.connect(master);
  reverb=ctx.createConvolver();
  const len=Math.floor(ctx.sampleRate*3.6),ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let v=0;for(let i=0;i<len;i++){const t=i/ctx.sampleRate;v=.48*v+.52*(Math.random()*2-1);d[i]=v*Math.min(1,t/.025)*Math.exp(-t/.73)}}
  reverb.buffer=ir;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;lp.Q.value=.45;
  filter.connect(reverb);reverb.connect(lp);lp.connect(wet);wet.connect(master);
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-18;limiter.knee.value=18;limiter.ratio.value=3;limiter.attack.value=.025;limiter.release.value=.6;master.connect(limiter);limiter.connect(ctx.destination);
 }
 // Level the original recording gently, using a continuous gain curve rather
 // than compression on every grain. Retain the piano's attacks and harmonics.
 function level(b){
  const block=Math.round(b.sampleRate*.5),n=Math.ceil(b.length/block),rms=new Float32Array(n),gain=new Float32Array(n);
  const channels=Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i));
  for(let k=0;k<n;k++){
   let sum=0,count=0;
   for(const data of channels)for(let i=k*block;i<Math.min(data.length,(k+1)*block);i+=8){sum+=data[i]*data[i];count++}
   rms[k]=Math.sqrt(sum/Math.max(1,count));
  }
  for(let k=0;k<n;k++){
   const mean=(rms[Math.max(0,k-1)]+2*rms[k]+rms[Math.min(n-1,k+1)])/4;
   gain[k]=clamp(Math.pow(.125/Math.max(.025,mean),.72),.65,1.85);
  }
  for(const data of channels)for(let i=0;i<data.length;i++){
   const x=clamp(i/block-.5,0,n-1),k=Math.floor(x);
   data[i]*=mix(gain[k],gain[Math.min(n-1,k+1)],x-k);
  }
  return b;
 }
 function load(){
   if(buffers)return Promise.resolve(buffers);
   if(!loading)loading=Promise.all([0,1,2].map(async i=>{const r=await fetch(new URL('piano/fragment'+i+'.mp3',document.baseURI));if(!r.ok)throw Error('Missing piano fragment');return level(await ctx.decodeAudioData(await r.arrayBuffer()))})).then(v=>(buffers=v)).catch(e=>{loading=null;throw e});
   return loading;
 }
 function ramp(to,sec){
   const p=master.gain,t=ctx.currentTime;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}p.linearRampToValueAtTime(to,t+sec);
 }
 function grain(now,amount,impact,pan){
  // Count simultaneous playback, not the queued sources that start later.
  let simultaneous=0;
  for(const v of voices.values())if(v.start<=now&&v.end>now)simultaneous++;
  if(simultaneous>=8)return false;
  const b=buffers[bank],src=ctx.createBufferSource(),env=ctx.createGain(),tone=ctx.createBiquadFilter();
  // Octaves preserve the original harmonic character, with tiny pitch drift.
  // The brighter grains represent individual contacts, longer ones flow through liquid.
  const light=Math.random()<.22+.44*impact,rate=(light?2:1)*rnd(.993,1.007);
  const duration=light?rnd(.75,1.25):rnd(1.35,2.15);
  head=(head+rnd(.3,1.4))%(b.duration-3.5);
  const offset=(head+rnd(0,2.0))%(b.duration-3.5);
  src.buffer=b;src.playbackRate.value=rate;
  tone.type='lowpass';tone.frequency.value=light?rnd(1900,4200):rnd(950,2300);tone.Q.value=.5;
  const peak=(light?.065:.105)*rnd(.90,1.10);
  // Short edge crossfades surround a sustained centre, with adjacent grains
  // overlapping. No repeated swell or artificial crescendo within each grain.
  const attack=rnd(.12,.20),fade=rnd(.19,.30);
  env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(peak,now+attack);env.gain.setValueAtTime(peak,now+duration-fade);env.gain.linearRampToValueAtTime(0,now+duration);
  src.connect(tone);tone.connect(env);let stereo;
  if(ctx.createStereoPanner){stereo=ctx.createStereoPanner();stereo.pan.value=clamp(pan*.72+rnd(-.20,.20),-.90,.90);env.connect(stereo);stereo.connect(bus)}else env.connect(bus);
  voices.set(src,{start:now,end:now+duration+.02});src.onended=()=>{voices.delete(src);src.disconnect();env.disconnect();tone.disconnect();stereo?.disconnect()};
  src.start(now,offset);src.stop(now+duration+.02);lastGrain=now;return true;
 }
 function cancelFuture(now){
  for(const [src,v] of voices)if(v.start>now+.015){try{src.stop(now)}catch{}voices.delete(src)}
  next=now;lastGrain=now-1;
 }
 function spacing(){return rnd(.31,.43)+.29*Math.pow(1-energy,1.5);}
 function scheduleBackground(now){
  if(energy<=.012)return;
  // Hidden tabs often deliver physics updates only once a second. Let the
  // audio clock play a short, overlapping queue between those updates.
  let at=Math.max(now+.015,next);
  const horizon=now+2.25;
  for(let i=0;i<18&&at<horizon;i++){
   if(grain(at,energy,contacts,position))at+=Math.min(.35,spacing());
   else at+=.12;
  }
  next=at;
 }
 function feed(falling,sliding,landing,pan){
  if(!enabled||!ready||ctx.state!=='running')return;
  const now=ctx.currentTime;
  if(falling===0&&sliding===0&&landing===0){energy=0;activity=0;contacts=0;last=-1;cancelFuture(now);return}
  if(last>=0&&now-last<.07)return;const elapsed=last<0?.07:now-last;last=now;
  const shape=(n,max)=>clamp(Math.log1p(Math.max(0,n)/14)/Math.log1p(max/14),0,1);
  const f=shape(falling,1650),s=shape(sliding,560),c=shape(landing,800);
  const raw=clamp(f*.74+s*.72+c*.38,0,1),surge=Math.max(0,c-contacts);
  if(now-lastActive>3){bank=(bank+1+Math.floor(Math.random()*2))%buffers.length;head=rnd(0,buffers[bank].duration-3.5);next=now}
  lastActive=now;
  const blend=k=>document.hidden?1-Math.pow(1-k,Math.min(14,Math.max(1,elapsed/.07))):k;
  activity=mix(activity,raw,blend(.31));contacts=mix(contacts,c,blend(.28));energy=mix(energy,Math.max(activity,c*.85),blend(.25));position=mix(position,clamp(pan,-1,1),blend(.25));
  filter.frequency.setTargetAtTime(1550+1900*energy,now,.32);
  bus.gain.setTargetAtTime(.14+.86*Math.pow(energy,.72),now,.42);
  // Keep the bed continuous while grains move; change its overall level and
  // brightness with the physics, rather than exposing separate grain envelopes.
  if(document.hidden){scheduleBackground(now)}
  else if(energy>.012&&(now>=next||(surge>.25&&now-lastGrain>.22))){
   if(grain(now,energy,c,position))next=now+spacing();
  }
 }
 function turnOff(){
  generation++;ready=false;window.sedimentSoundFeed=undefined;update(false,'Sound fading out');cancelFuture(ctx.currentTime);ramp(0,2.2);clearTimeout(sleep);
  sleep=setTimeout(()=>{if(!enabled){for(const v of voices.keys()){try{v.stop()}catch{}}ctx.suspend().catch(()=>{})}},2400);
 }
 // Safari can interrupt audio when the operating system suspends the page.
 // Resume an already-enabled session when the page becomes available again.
 document.addEventListener('visibilitychange',()=>{
  if(!enabled||!ready||!ctx)return;
  if(document.hidden&&ctx.state==='running'&&ctx.currentTime-lastActive<.8)scheduleBackground(ctx.currentTime);
  else if(!document.hidden&&ctx.state!=='running')ctx.resume().catch(()=>{});
 });
 button.addEventListener('click',async()=>{
  if(enabled){turnOff();return}if(!Ctx)return;
  clearTimeout(sleep);const token=++generation;
  try{setup();if('audioSession' in navigator){try{navigator.audioSession.type='ambient'}catch{}}const resume=ctx.resume();update(true,'Loading piano recording');await resume;await load();if(token!==generation||!enabled)return;
   ready=true;bus.gain.setValueAtTime(.14,ctx.currentTime);energy=activity=contacts=position=0;last=-1;lastActive=-100;next=ctx.currentTime;window.sedimentSoundFeed=feed;ramp(.80,1.8);update(true,'Sound enabled');
  }catch(e){if(token!==generation)return;ready=false;window.sedimentSoundFeed=undefined;update(false,'Sound unavailable');console.warn('Sediment sound:',e)}
 });
})();
