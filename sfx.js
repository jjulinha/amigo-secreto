/* Sons do amigo secreto: tudo sintetizado com Web Audio, sem arquivos. */
(function(){
  'use strict';
  const KEY='as-sound';
  let ctx=null,master=null,dry=null,wet=null,noiseBuf=null,bus=null;
  let on=true;try{on=localStorage.getItem(KEY)!=='off'}catch(e){}
  const listeners=[];

  function init(){
    if(ctx)return ctx;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    ctx=new AC();
    master=ctx.createGain();master.gain.value=on?.9:0;
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;
    master.connect(comp);comp.connect(ctx.destination);
    dry=ctx.createGain();dry.connect(master);
    // reverb: sala pequena e quente
    const len=Math.floor(ctx.sampleRate*2.2),ir=ctx.createBuffer(2,len,ctx.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++){const t=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-t,3.2)*(i<ctx.sampleRate*.012?i/(ctx.sampleRate*.012):1)}}
    const conv=ctx.createConvolver();conv.buffer=ir;
    const wlp=ctx.createBiquadFilter();wlp.type='lowpass';wlp.frequency.value=5200;
    wet=ctx.createGain();wet.gain.value=.32;wet.connect(conv);conv.connect(wlp);wlp.connect(master);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    return ctx;
  }
  function unlock(){if(!init())return;if(ctx.state!=='running')ctx.resume().catch(()=>{});
    // iOS: toca um silêncio para liberar o áudio
    try{const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}catch(e){}}
  ['pointerdown','touchend','keydown'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));

  const ready=()=>{if(!on||!init()||ctx.state==='closed')return false;if(ctx.state!=='running')ctx.resume().catch(()=>{});return true};
  const now=()=>ctx.currentTime+.005;
  function out(rev){const g=ctx.createGain();g.connect(bus||dry);if(rev){const s=ctx.createGain();s.gain.value=rev;g.connect(s);s.connect(wet)}return g}
  function env(g,t,a,peak,d,hold=0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);if(hold)g.gain.setValueAtTime(peak,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+d)}
  function tone(f,t,o={}){
    const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=o.type||'sine';osc.frequency.setValueAtTime(f,t);
    if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+(o.glide||o.d||.2));
    if(o.detune)osc.detune.value=o.detune;
    let node=osc;if(o.lp){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=o.lp;osc.connect(lp);node=lp}
    node.connect(g);g.connect(o.dest||out(o.rev||0));env(g,t,o.a||.004,o.g||.3,o.d||.2,o.hold||0);
    osc.start(t);osc.stop(t+(o.a||.004)+(o.hold||0)+(o.d||.2)+.05);return osc}
  function noise(t,o={}){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=noiseBuf;s.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);f.Q.value=o.q||1;
    if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+(o.d||.2));
    s.connect(f);f.connect(g);g.connect(o.dest||out(o.rev||0));env(g,t,o.a||.002,o.g||.3,o.d||.1,o.hold||0);
    s.start(t,Math.random()*1.5);s.stop(t+(o.a||.002)+(o.hold||0)+(o.d||.1)+.05);return {s,g,f}}
  const mtof=m=>440*Math.pow(2,(m-69)/12);

  /* ---------- sons curtos ---------- */
  function pop(t){t=t||now();
    tone(520,t,{to:170,glide:.07,d:.11,g:.75,lp:1800});
    noise(t,{type:'lowpass',f:2200,d:.025,g:.18})}
  function needle(n=1,t){t=t||now();const k=Math.pow(2,(n-1)*2/12);
    noise(t,{f:3200*k,q:9,d:.018,g:.55});
    tone(1760*k,t+.004,{type:'triangle',d:.05,g:.11,rev:.15});
    noise(t+.03,{f:4200*k,q:12,d:.012,g:.14})}
  function wrong(t){t=t||now();
    tone(118,t,{to:62,glide:.22,d:.28,g:.55,lp:600});
    noise(t,{type:'lowpass',f:320,d:.16,g:.3});
    tone(233,t+.09,{type:'triangle',to:207,glide:.2,d:.24,g:.07,lp:900})}
  function bell(t,f=1318.5,g=.16){t=t||now();
    [[1,1,1.3],[2.76,.45,.55],[5.4,.22,.3],[8.93,.12,.18]].forEach(([r,a,d])=>tone(f*r,t,{a:.002,d,g:g*a,rev:.5}));
    noise(t,{type:'highpass',f:6000,d:.03,g:.05})}
  function jingle(t){t=t||now();bell(t,1318.5,.14);bell(t+.09,1975.5,.11);bell(t+.2,2637,.07)}
  function thump(t,g=.9){t=t||now();
    tone(96,t,{to:44,glide:.24,d:.3,g,lp:500});
    noise(t,{type:'lowpass',f:260,d:.2,g:g*.4});
    noise(t,{f:700,q:1.2,d:.07,g:g*.22})}
  function sparkle(t,count=16,span=.6,g=.07){t=t||now();const pent=[96,98,100,103,105,108,110];
    for(let i=0;i<count;i++){const m=pent[(Math.random()*pent.length)|0]-(Math.random()<.4?12:0);
      tone(mtof(m),t+Math.random()*span,{a:.002,d:.25+Math.random()*.3,g:g*(.5+Math.random()*.5),rev:.7})}}
  function whoosh(t,from=400,to=2200,d=.45,g=.22){t=t||now();noise(t,{f:from,to,q:.8,a:d*.45,d:d*.55,g,rev:.2})}
  function popper(t,g=.5){t=t||now();
    noise(t,{type:'highpass',f:1800,d:.035,g});
    tone(900,t,{to:300,glide:.05,d:.06,g:g*.4});
    for(let i=0;i<10;i++)noise(t+.03+Math.random()*.35,{f:2500+Math.random()*4000,q:6,d:.01,g:g*.18*Math.random(),rev:.3})}

  /* ---------- trechos ---------- */
  function rumble(t,dur){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=noiseBuf;s.loop=true;f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(110,t);f.frequency.exponentialRampToValueAtTime(320,t+dur);
    s.connect(f);f.connect(g);g.connect(out(0));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+dur*.95);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.06);
    s.start(t);s.stop(t+dur+.1);
    // papel chacoalhando, cada vez mais denso
    let x=0;while(x<dur){const k=x/dur;noise(t+x,{f:900+Math.random()*1600,q:2.5,d:.02,g:.05+.22*k*k});x+=.09-.065*k+Math.random()*.02}
    tone(52,t,{to:70,glide:dur,a:dur*.9,d:.08,g:.35})}
  function shimmer(t,dur){
    const o=ctx.createOscillator(),am=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain(),g=ctx.createGain();
    o.type='triangle';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(1100,t+dur*.6);o.frequency.exponentialRampToValueAtTime(980,t+dur);
    lfo.frequency.setValueAtTime(15,t);lfo.frequency.exponentialRampToValueAtTime(3,t+dur);lg.gain.value=.5;am.gain.value=.5;
    lfo.connect(lg);lg.connect(am.gain);o.connect(am);am.connect(g);g.connect(out(.5));
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.15);g.gain.setValueAtTime(.09,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.start(t);lfo.start(t);o.stop(t+dur+.05);lfo.stop(t+dur+.05)}
  function scribble(t,dur){
    const strokes=[[0,.16],[.2,.14],[.38,.12],[.54,.2],[.78,.17]];
    strokes.forEach(([a,l])=>{if(a>=1)return;const st=t+a*dur,ln=l*dur*1.4;
      const n=noise(st,{f:2600,q:1.6,a:.02,d:ln,g:.11});
      n.f.frequency.setValueAtTime(2300,st);n.f.frequency.linearRampToValueAtTime(3100,st+ln*.5);n.f.frequency.linearRampToValueAtTime(2500,st+ln)})}
  function musicBox(t){
    const E=.28,m=[[0,81,2],[2,78,1],[3,81,1],[4,86,2],[6,85,1],[7,83,1],[8,81,2],[10,78,1],[11,79,1],[12,76,4],
      [16,81,2],[18,78,1],[19,81,1],[20,86,2],[22,88,1],[23,90,1],[24,86,2],[26,83,1],[27,85,1],[28,86,6]];
    const b=[[0,62],[4,57],[8,59],[12,57],[16,62],[20,55],[24,57],[28,50]];
    const tine=(mi,at,g)=>{const f=mtof(mi);tone(f,at,{a:.002,d:1.7,g,rev:.55});tone(f*4.02,at,{a:.001,d:.35,g:g*.16,rev:.4});tone(f*1.003,at,{a:.003,d:1.4,g:g*.35,rev:.5})};
    m.forEach(([s,mi])=>tine(mi,t+s*E,.13));
    b.forEach(([s,mi])=>tine(mi,t+s*E,.07));
    [86,90,93,98].forEach((mi,i)=>tine(mi,t+28*E+.5+i*.07,.05))}

  /* ---------- música de fundo: Noite Feliz (domínio público), bem baixinho ---------- */
  const MV=.13;let mBus=null,mTimer=null,mStart=0,mNext=0,mDuck=null,mWant=false;
  const SONG=(()=>{const E=.3,ev=[];
    const mel=[[67,3],[69,1],[67,2],[64,6],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[71,6],[72,4],[72,2],[67,6],
      [69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],
      [74,4],[74,2],[77,3],[74,1],[71,2],[72,6],[76,6],[72,3],[67,1],[64,2],[67,3],[65,1],[62,2],[60,12]];
    let t=0;mel.forEach(([m,d])=>{ev.push({t:t*E,k:'m',m:m+12,d:d*E});t+=d});
    const ch=['C','C','C','C','G','G','C','C','F','F','C','C','F','F','C','C','G','G','C','C','C','G7','C','C'];
    const CH={C:[48,60,64,67],G:[43,59,62,67],G7:[43,59,62,65],F:[41,60,65,69]};
    ch.forEach((c,b)=>{const [r,...tri]=CH[c],bt=b*6*E;ev.push({t:bt,k:'b',m:r,d:6*E});ev.push({t:bt+3*E,k:'b2',m:r+7,d:3*E});ev.push({t:bt,k:'p',ms:tri,d:6*E})});
    return {ev:ev.sort((a,b)=>a.t-b.t),len:(24*6+6)*E}})();
  function mNote(e,t){const d=mBus;
    if(e.k==='m'){const f=mtof(e.m);tone(f,t,{a:.004,d:Math.max(.9,e.d*1.6),g:.22,dest:d});tone(f*4.01,t,{a:.002,d:.3,g:.035,dest:d});tone(f*2,t,{a:.004,d:.6,g:.03,dest:d})}
    else if(e.k==='b'||e.k==='b2'){tone(mtof(e.m),t,{a:.02,d:e.d*.9,g:e.k==='b'?.2:.1,lp:400,dest:d})}
    else e.ms.forEach(m=>tone(mtof(m),t,{type:'triangle',a:.5,hold:e.d-.7,d:.8,g:.022,lp:1100,dest:d}))}
  function mTick(){if(!ctx||!mBus)return;const ahead=ctx.currentTime+.8;
    while(true){const loop=Math.floor(mNext),i=Math.round((mNext-loop)*1e6),e=SONG.ev[i];
      const t=mStart+loop*SONG.len+e.t;if(t>ahead)break;if(t>ctx.currentTime-.05)mNote(e,t);
      const ni=i+1;mNext=ni<SONG.ev.length?loop+ni/1e6:loop+1}}
  function musicStart(){mWant=true;if(!on||mBus||!init())return;if(ctx.state!=='running')ctx.resume().catch(()=>{});
    mBus=ctx.createGain();mBus.gain.value=0;mBus.connect(dry);const sd=ctx.createGain();sd.gain.value=.6;mBus.connect(sd);sd.connect(wet);
    mBus.gain.setValueAtTime(0,ctx.currentTime);mBus.gain.linearRampToValueAtTime(MV,ctx.currentTime+3);
    mStart=ctx.currentTime+.3;mNext=0;mTimer=setInterval(mTick,150);mTick()}
  function musicStop(){if(!mBus)return;const b=mBus;mBus=null;clearInterval(mTimer);mTimer=null;const t=ctx.currentTime;b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+.6);setTimeout(()=>{try{b.disconnect()}catch(e){}},800)}
  function duck(sec){if(!mBus)return;const t=ctx.currentTime,g=mBus.gain;clearTimeout(mDuck);g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.5);
    if(sec)mDuck=setTimeout(unduck,sec*1000)}
  function unduck(){clearTimeout(mDuck);if(!mBus)return;const t=ctx.currentTime,g=mBus.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(MV,t+2.5)}
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(on)ctx.resume().catch(()=>{})});

  function reveal(rate=1){
    if(!ready())return;stop(true);duck(14/rate);
    bus=ctx.createGain();bus.connect(dry);const b=bus;
    const T0=now(),T=T0+.38/rate,q=x=>T+x/1000/rate;
    whoosh(T0,1800,500,.5,.16);
    thump(q(555),.95);thump(q(1000),.45);thump(q(1222),.18);
    rumble(q(1050),.67/rate);
    popper(q(1720),.55);tone(640,q(1720),{to:160,glide:.07,d:.1,g:.4});whoosh(q(1730),700,4200,.55,.24);
    sparkle(q(1780),18,.7,.07);shimmer(q(1740),1.35/rate);
    scribble(q(2970),.65/rate);
    jingle(q(3000));popper(q(3000),.4);popper(q(3200),.3);popper(q(3260),.3);
    musicBox(q(3150));
    bus=null;revBus=b}
  let revBus=null;
  function join(){if(!ready())return;const t=now();
    tone(300,t+.2,{to:900,glide:.2,d:.15,g:.05,rev:.3});thump(t+.69,.45);
    for(let i=0;i<9;i++)needle(1+(i%4),t+1.05+i*.12);
    jingle(t+2.2);sparkle(t+2.25,10,.4,.05)}
  function stop(fast){if(ctx&&mBus&&!fast)unduck();const b=revBus;revBus=null;if(!b||!ctx)return;const t=ctx.currentTime;
    b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+(fast?.05:.6));setTimeout(()=>{try{b.disconnect()}catch(e){}},fast?120:700)}

  function setOn(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}
    if(master)master.gain.setTargetAtTime(on?.9:0,ctx.currentTime,.03);listeners.forEach(f=>f(on));if(on){unlock();setTimeout(()=>ready()&&jingle(),60);if(mWant)musicStart()}else musicStop()}
  const wrap=fn=>(...a)=>{if(ready())fn(...a)};
  window.SFX={pop:wrap(pop),needle:wrap(needle),wrong:wrap(wrong),jingle:wrap(jingle),thump:wrap(thump),sparkle:wrap(sparkle),whoosh:wrap(whoosh),popper:wrap(popper),
    rumble:wrap(t=>rumble(now(),.67)),shimmer:wrap(()=>shimmer(now(),1.35)),scribble:wrap(()=>scribble(now(),.65)),musicBox:wrap(()=>{bus=ctx.createGain();bus.connect(dry);revBus=bus;musicBox(now());bus=null}),
    reveal,join,stop,unlock,musicStart,musicStop,isOn:()=>on,setOn,toggle:()=>setOn(!on),onChange:f=>listeners.push(f)};
})();
