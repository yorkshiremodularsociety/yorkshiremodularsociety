'use strict';
(()=>{
 // The only audible source is Dom's own field recording of Staithes beck.
 // Reassemble short slices as a continuously changing, soft-grained cloud.
 const button=document.getElementById('sound'),status=document.getElementById('status'),Ctx=window.AudioContext||window.webkitAudioContext;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+(b-a)*Math.random();
 let ctx,master,dry,wet,verb,cloud,diffuse,highpass,lowpass,buffer,loading,enabled=false,ready=false,generation=0,sleep;
 let metric={density:.5,turn:.15,speed:.55,bank:0,touch:0,pan:0},smooth={...metric},last=-1,next=0,head=0,voices=new Set();
 button.disabled=!Ctx;
 function state(on,s){enabled=on;button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Fade sound out':'Enable sound');if(s)status.textContent=s}
 function init(){
  if(ctx)return;
  ctx=new Ctx();
  master=ctx.createGain();master.gain.value=0;cloud=ctx.createGain();cloud.gain.value=.9;
  dry=ctx.createGain();dry.gain.value=.28;wet=ctx.createGain();wet.gain.value=.85;
  highpass=ctx.createBiquadFilter();highpass.type='highpass';highpass.frequency.value=120;highpass.Q.value=.5;
  lowpass=ctx.createBiquadFilter();lowpass.type='lowpass';lowpass.frequency.value=2800;lowpass.Q.value=.55;
  cloud.connect(highpass);highpass.connect(lowpass);lowpass.connect(dry);dry.connect(master);
  verb=ctx.createConvolver();const frames=Math.floor(ctx.sampleRate*5.2),ir=ctx.createBuffer(2,frames,ctx.sampleRate);
  for(let ch=0;ch<2;ch++){let brown=0;const data=ir.getChannelData(ch);for(let i=0;i<frames;i++){const t=i/ctx.sampleRate;brown=.4*brown+.6*(Math.random()*2-1);data[i]=brown*Math.min(1,t/.06)*Math.exp(-t/1.18)}}
  verb.buffer=ir;diffuse=ctx.createBiquadFilter();diffuse.type='lowpass';diffuse.frequency.value=1900;diffuse.Q.value=.5;
  lowpass.connect(verb);verb.connect(diffuse);diffuse.connect(wet);wet.connect(master);
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-18;limiter.knee.value=15;limiter.ratio.value=3;limiter.attack.value=.02;limiter.release.value=.4;master.connect(limiter);limiter.connect(ctx.destination);
 }
 function load(){
  if(buffer)return Promise.resolve(buffer);
  if(!loading)loading=fetch(new URL('samples/beck.mp3',document.baseURI)).then(r=>{if(!r.ok)throw Error('Recording missing');return r.arrayBuffer()}).then(bytes=>ctx.decodeAudioData(bytes)).then(b=>(buffer=b)).catch(e=>{loading=null;throw e});
  return loading;
 }
 function fade(v,sec){const p=master.gain,t=ctx.currentTime;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const a=p.value;p.cancelScheduledValues(t);p.setValueAtTime(a,t)}p.linearRampToValueAtTime(v,t+sec)}
 function grain(m,now){
  if(voices.size>=14)return;
  const src=ctx.createBufferSource(),env=ctx.createGain(),band=ctx.createBiquadFilter();
  // Slowed, soft slices retain the field recording's organic texture. Resonant filtering
  // draws out spectral detail as the flock banks, rather than imposing notes or a melody.
  const rate=rand(.48,.91)*(1+.16*m.bank),duration=rand(.65,1.7)*(1-.20*m.bank);
  head=(head+.07+.13*m.speed)%(buffer.duration-2.6);
  const offset=(head+rand(0,2.0))%(buffer.duration-2.6);
  src.buffer=buffer;src.playbackRate.value=rate;
  const bright=clamp(m.bank*.48+m.turn*.42+m.touch*.55,0,1);
  band.type='bandpass';band.frequency.value=rand(200,600)+bright*rand(330,1250);band.Q.value=rand(1.1,3.3);
  const amp=rand(.32,.62)*(.52+.36*m.density+.24*bright);
  const rise=duration*rand(.27,.44),fall=duration*rand(.38,.54);
  env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(amp,now+rise);env.gain.linearRampToValueAtTime(amp*.80,now+duration-fall);env.gain.linearRampToValueAtTime(0,now+duration);
  src.connect(band);band.connect(env);let pan;
  if(ctx.createStereoPanner){pan=ctx.createStereoPanner();pan.pan.value=clamp(m.pan*.68+rand(-.42,.42),-.93,.93);env.connect(pan);pan.connect(cloud)}else env.connect(cloud);
  voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();band.disconnect();env.disconnect();pan?.disconnect()};
  src.start(now,offset);src.stop(now+duration+.03);
 }
 window.murmurationSoundFeed=m=>{
  metric=m;if(!enabled||!ready||ctx.state!=='running'||document.hidden)return;
  const now=ctx.currentTime;if(last>=0&&now-last<.055)return;last=now;
  for(const k of Object.keys(smooth))smooth[k]=mix(smooth[k],Number.isFinite(m[k])?m[k]:0,k==='bank'||k==='touch'?.25:.12);
  const surge=clamp(smooth.bank*.65+smooth.turn*.38+smooth.touch*.48,0,1);
  cloud.gain.setTargetAtTime(.48+.36*surge+.20*smooth.density,now,.35);
  lowpass.frequency.setTargetAtTime(1450+1500*surge,now,.35);
  if(now>=next){grain(smooth,now);next=now+rand(.16,.39)/(1+surge*1.9)}
 };
 button.addEventListener('click',async()=>{
  if(enabled){generation++;ready=false;state(false,'Sound fading out');fade(0,2.2);clearTimeout(sleep);sleep=setTimeout(()=>{if(!enabled){for(const v of voices){try{v.stop()}catch{}}ctx.suspend().catch(()=>{})}},2400);return}
  clearTimeout(sleep);const mine=++generation;
  try{init();if('audioSession' in navigator){try{navigator.audioSession.type='ambient'}catch{}}const resume=ctx.resume();state(true,'Loading recording');await resume;await load();if(mine!==generation||!enabled)return;ready=true;last=-1;next=ctx.currentTime;head=Math.random()*Math.max(0,buffer.duration-3);smooth={density:.5,turn:.15,speed:.55,bank:0,touch:0,pan:0};fade(.75,2.4);state(true,'Sound enabled')}
  catch(e){if(mine!==generation)return;ready=false;state(false,'Sound unavailable');console.warn('Murmuration:',e)}
 });
})();
