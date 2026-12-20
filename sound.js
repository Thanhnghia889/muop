
'use strict';

// Mướp Phiêu Lưu: bản nhạc và tiếng nhạc cụ gốc, kết xuất hoàn toàn trên máy.
globalThis.sound = (() => {
  let ctx, noise, out, duck, band, timer=null, next=0, lastOnset=0;
  let tick=0, sceneId=0, themeKey='0', biome=-1, dangerUntil=0, push=false;
  let enabled=true, unlocked=false, active=false, sideA=null, sideB=null, liveMusic=0;
  let duckUntil=0, duckFloor=1;
  const recent=new Map(), instruments={};
  const M=-1;
  // Tonic MIDI, duple/compound steps, melody + answering instrument, chord roots, original phrases.
  // One phrase is 8 bars; the next traversal varies accompaniment/cadence, not key or tempo.
  const scores=[
    {bpm:104,beat:8,tonic:62,lead:'wood',reply:'lute',swing:.12,roots:[0,5,0,7,9,5,7,0],minor:[4],mel:[
      [12,M,16,19,21,M,19,16],[17,16,14,M,17,21,M,19],
      [16,M,19,21,24,21,19,M],[14,19,23,M,21,19,14,M],
      [16,21,24,21,19,M,16,14],[17,M,21,24,26,24,21,17],
      [19,19,16,14,23,M,21,19],[16,14,12,M,9,M,12,M]
    ],accent:[0,4],answer:[2,6]},
    {bpm:94,beat:6,tonic:55,lead:'flute',reply:'lute',swing:.035,roots:[0,5,0,7,9,5,7,0],minor:[4],mel:[
      [19,21,19,16,M,14],[17,21,24,21,19,17],
      [16,19,21,19,M,16],[14,19,23,21,19,14],
      [16,21,24,28,24,21],[17,19,21,26,24,21],
      [19,23,26,23,21,19],[16,14,12,19,M,12]
    ],accent:[0,3],answer:[2,5]},
    {bpm:112,beat:8,tonic:57,lead:'lute',reply:'reed',swing:.045,roots:[0,3,5,7,0,8,7,0],minor:[0,3,4,6,7],mel:[
      [12,12,M,15,19,17,15,M],[15,19,M,22,24,22,19,15],
      [17,M,19,21,24,21,19,M],[14,17,19,22,M,19,17,14],
      [12,15,M,19,22,19,15,12],[20,M,17,20,24,27,24,20],
      [19,17,14,19,22,M,19,17],[15,14,12,M,7,12,15,12]
    ],accent:[0,3,6],answer:[1,4,7]},
    {bpm:98,beat:8,tonic:53,lead:'glass',reply:'flute',swing:.08,roots:[0,2,5,7,9,5,7,0],minor:[1,4],mel:[
      [19,M,24,M,26,24,21,M],[21,M,24,26,29,M,26,24],
      [17,21,M,24,28,24,21,M],[19,M,23,26,30,26,M,23],
      [21,24,28,M,31,M,28,24],[21,M,24,29,28,24,21,M],
      [19,23,26,M,23,21,19,14],[16,M,19,21,24,M,19,12]
    ],accent:[0,4],answer:[2,5,7]},
    {bpm:128,beat:8,tonic:58,lead:'reed',reply:'wood',swing:.07,roots:[0,8,3,7,0,5,8,7],minor:[0,3,4,5,7],mel:[
      [12,15,M,19,24,19,15,17],[20,20,24,M,27,24,22,20],
      [15,M,19,22,27,24,22,19],[14,17,19,M,22,19,17,14],
      [12,15,19,24,27,24,19,15],[17,20,M,24,29,27,24,20],
      [20,M,24,27,31,27,24,20],[19,22,26,M,29,26,22,19]
    ],accent:[0,2,4,6],answer:[1,3,5,7]},
    {bpm:103,beat:6,tonic:60,lead:'wood',reply:'glass',swing:.08,roots:[0,5,7,0,9,2,7,0],minor:[4,5],mel:[
      [12,16,19,21,19,16],[17,21,24,26,24,21],
      [19,23,26,24,23,19],[16,19,24,28,24,19],
      [21,24,28,31,28,24],[14,17,21,26,24,21],
      [19,23,26,29,26,23],[16,14,12,19,16,12]
    ],accent:[0,3,5],answer:[1,2,4]}
  ];
  const bossColors=[
    {shift:0,answer:'flute'}, {shift:-1,answer:'lute'},
    {shift:2,answer:'glass'}, {shift:2,answer:'wood'}
  ];
  const danger=new Set(['attack','hit','hurt','skill','guard','wind','relight','moon','crystal']);
  const jingles={
    relight:[62,69,74,81,86], moon:[76,83,88], crystal:[89,85,78],
    click:[74], upgrade:[62,69,74,78], loot:[74,81,86,90,93],
    choice:[67,72,79,84], win:[62,66,69,74,78,81,86], lose:[64,62,59,52,47]
  };
  const accents={
    wind:[.43,.27],attack:[.68,.095],hit:[.61,.105],hurt:[.47,.21],
    anvil:[.5,.26],lantern:[.5,.24],
    deal:[.64,.24],rare:[.52,.42],epic:[.46,.6],legend:[.4,.85],
    guard:[.64,.105],dash:[.60,.14],skill:[.44,.22],armBomb:[.74,.12],blast:[.45,.27],
    relight:[.43,.3],moon:[.47,.21],crystal:[.47,.21],
    upgrade:[.55,.21],loot:[.53,.27],choice:[.48,.3],win:[.38,.76],lose:[.44,.66]
  };
  const hz=n=>440*2**((n-69)/12);
  const {PI,sin,exp}=Math;
  const tau=2*PI, sampleRate=22050;
  function timbres(){
    let seed=535901;
    const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1};
    function sample(name,base,len,patch){
      const pcm=ctx.createBuffer(1,Math.ceil(len*sampleRate),sampleRate),data=pcm.getChannelData(0);
      for(let i=0;i<data.length;i++){
        const t=i/sampleRate,w=tau*hz(base)*t;
        data[i]=patch(t,w,rand)*Math.min(1,t/.0035)*Math.min(1,(len-t)/.037);
      }
      instruments[name]={pcm,base};
    }
    // Short bell modes give the wooden keys a warm strike; no abrasive saw/square lead.
    sample('wood',69,.49,(t,w,r)=>.72*sin(w)*exp(-7.8*t)+.15*sin(2.003*w)*exp(-18*t)+.076*sin(3.97*w)*exp(-43*t)+.025*r()*exp(-142*t));
    sample('lute',69,.52,(t,w,r)=>.50*sin(w)*exp(-6.4*t)+.25*sin(2*w)*exp(-15*t)+.125*sin(3.003*w)*exp(-20*t)+.051*sin(4.04*w)*exp(-37*t)+.038*r()*exp(-68*t));
    sample('flute',72,.48,(t,w,r)=>{
      const breath=Math.min(1,t/.065),v=w+.055*sin(tau*5.6*t)*breath;
      return (.77*sin(v)+.105*sin(2*v+.8)+.033*sin(3*v)+.019*r())*breath*exp(-4.7*t);
    });
    sample('reed',69,.41,(t,w,r)=>{
      const v=w+.035*sin(tau*6.4*t);
      return (.61*sin(v)+.13*sin(2*v)+.15*sin(3*v)*exp(-7*t)+.026*r()*exp(-17*t))*Math.min(1,t/.023)*exp(-6.1*t);
    });
    sample('glass',76,.66,(t,w)=>.62*sin(w)*exp(-5.9*t)+.125*sin(2.758*w)*exp(-17*t)+.09*sin(4.11*w)*exp(-36*t)+.08*sin(2.01*w)*exp(-14*t));
    sample('bass',45,.64,(t,w)=>.81*sin(w)*exp(-6.4*t)+.13*sin(2*w)*exp(-16*t)+.05*sin(3*w)*exp(-26*t));
    sample('tap',60,.145,(t,w,r)=>(.53*sin(w*(1+.13*exp(-39*t)))+.19*sin(2.29*w)+.08*r())*exp(-47*t));
    sample('frame',42,.24,(t,w,r)=>(.68*sin(w*(1+.19*exp(-31*t)))+.095*sin(1.66*w)+.21*r()*exp(-52*t))*exp(-25*t));
    let brushed=0,last=0;
    sample('brush',60,.115,(t,w,r)=>{
      brushed=.79*brushed+.21*r();
      const pulse=(brushed-last)*.93;last=brushed;
      return pulse*exp(-33*t)*(1+.13*sin(w));
    });
    // Existing combat SFX still use their own short white-noise buffer.
    noise=ctx.createBuffer(1,Math.ceil(.6*ctx.sampleRate),ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=rand();
  }
  function voice(name,midi,at,volume,side=0){
    if(!band||liveMusic>=24)return;
    const {pcm,base}=instruments[name];
    const src=ctx.createBufferSource(),level=ctx.createGain();
    src.buffer=pcm;
    src.playbackRate.value=2**((midi-base)/12);
    level.gain.value=volume;
    src.connect(level);level.connect((side<0?sideA:side>0?sideB:null)||band);
    liveMusic++;
    src.onended=()=>{liveMusic--;src.disconnect();level.disconnect()};
    src.start(at);
  }
  function envelope(bus,at,length,volume){
    const g=ctx.createGain();
    g.gain.setValueAtTime(.0001,at);
    g.gain.linearRampToValueAtTime(volume,at+.006);
    g.gain.exponentialRampToValueAtTime(.0001,at+length);
    g.connect(bus);
    return g;
  }
  function tone(bus,at,from,to,length,volume,type='sine'){
    const osc=ctx.createOscillator(), g=envelope(bus,at,length,volume);
    osc.type=type;
    osc.frequency.setValueAtTime(from,at);
    osc.frequency.exponentialRampToValueAtTime(to,at+length*.71);
    osc.connect(g);
    osc.onended=()=>{osc.disconnect();g.disconnect()};
    osc.start(at);osc.stop(at+length+.01);
  }
  function wash(bus,at,center,end,length,volume){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=envelope(bus,at,length,volume);
    src.buffer=noise;
    filter.type='bandpass';
    filter.frequency.setValueAtTime(center,at);
    filter.frequency.exponentialRampToValueAtTime(end,at+length);
    src.connect(filter);filter.connect(g);
    src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect()};
    src.start(at);src.stop(at+length);
  }
  const seconds=score=>60/(score.bpm*(score.beat===6?3:2));
  const loop=score=>score.beat*score.mel.length*2;
  function beat(t){
    const score=scores[sceneId];
    const i=tick%score.beat, count=Math.floor(tick/score.beat),bar=count%score.mel.length,alt=count>=score.mel.length;
    const boss=sceneId===4,lobby=sceneId===0,night=sceneId===5,frost=sceneId===3;
    if(i===0)push=boss||!lobby&&t<dangerUntil;
    const color=boss?bossColors[biome]:null;
    const base=score.tonic+(color?.shift||0), step=seconds(score);
    const at=t+(score.beat===6?(i%3===2?step*score.swing:0):(i&1)*step*score.swing);
    const root=score.roots[bar],third=score.minor.includes(bar)?3:4;
    const note=score.mel[bar][i],down=i===0||i===(score.beat===6?3:4);
    // Nhạc cụ trả lời ở lượt B; điểm nhấn cao nhẹ cuối câu ở cảnh đèn và băng.
    if(note>=0&&(!alt||push||i!==score.beat-1||bar%2===0)){
      const swap=alt&&bar>=2&&bar<=4&&i%2===0;
      const lead=swap?(color?.answer||score.reply):score.lead;
      const lift=(frost||night)&&alt&&bar===6&&i===0?12:0;
      voice(lead,base+note+lift,at,(down?.179:.151)*(frost?.85:boss?.92:1),swap?1:0);
    }
    const echo=i===0||i===(score.beat===6?3:4)||push&&i===score.beat-1&&bar%2===1;
    if(echo){
      const midi=base+root-12-(base>59?12:0)+(i?7:0);
      voice('bass',midi,at,i===0?.168:push?.128:.104);
    }
    if(score.answer.includes(i)&&((i%2!==0||alt)||push)){
      const harmony=[root,root+third,root+7], note=harmony[(i+bar+Number(alt))%3];
      const reply=color?.answer||score.reply;
      voice(reply,base+note+(i===score.beat-1?12:0),at+.022,push?.079:alt?.064:.052,1);
    }
    if(score.accent.includes(i)&&(!lobby||i!==0||bar%2===0)){
      const percussion=push&&!frost?'frame':'tap';
      const midi=(percussion==='frame'?42:52)+(i===0?0:5);
      voice(percussion,midi,at,push?.132:lobby?.064:.089,-1);
    }
    if((push||night||alt&&!lobby)&&i===score.beat-2)voice('brush',60,at,.133,-1);
    if(push&&i===score.beat-1&&bar%2===1)voice('tap',62,at+.028,.071,-1);
    lastOnset=at;
    tick=(tick+1)%loop(score);
  }
  function schedule(){
    if(!band||!active||sceneId<0)return;
    const now=ctx.currentTime,score=scores[sceneId],step=seconds(score);
    // Budget two future slots per timer; skip stale slots after mobile throttling.
    if(next<now-.07){
      const missed=Math.floor((now-next)/step);
      tick=(tick+missed)%loop(score);next+=missed*step;
    }
    if(next<now+.011)next=now+.011;
    for(let slots=0;slots<2&&next<now+.16;slots++){
      beat(next);
      next+=step;
    }
  }
  function stopMusic(){
    if(timer!==null){clearInterval(timer);timer=null}
    if(!band)return;
    const old=band, a=sideA, b=sideB;
    band=sideA=sideB=null;
    if(lastOnset>ctx.currentTime+.025&&sceneId>=0)tick=(tick+loop(scores[sceneId])-1)%loop(scores[sceneId]);
    lastOnset=0;
    old.gain.setTargetAtTime(0,ctx.currentTime,.047);
    setTimeout(()=>{if(a)a.disconnect();if(b)b.disconnect();old.disconnect()},410);
  }
  function sync(){
    if(!ctx)return;
    const live=enabled&&!document.hidden&&ctx.state==='running';
    if(live!==active){
      active=live;
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(live?.66:0,ctx.currentTime,.017);
    }
    if(!live||sceneId===-1){stopMusic();return}
    if(!band){
      band=ctx.createGain();band.gain.value=0;
      band.gain.setTargetAtTime(sceneId===0?.74:sceneId===4?.58:.62,ctx.currentTime,.065);
      band.connect(duck);
      if(typeof ctx.createStereoPanner==='function'){
        sideA=ctx.createStereoPanner();sideA.pan.value=-.29;sideA.connect(band);
        sideB=ctx.createStereoPanner();sideB.pan.value=.34;sideB.connect(band);
      }
      next=ctx.currentTime+.042;
      schedule();timer=setInterval(schedule,62);
    }
  }
  function unlock(){
    unlocked=true;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio||!enabled||document.hidden)return;
    try{
      if(!ctx){
        ctx=new Audio();
        out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
        duck=ctx.createGain();duck.gain.value=1;duck.connect(out);
        timbres();ctx.onstatechange=sync;
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      sync();
    }catch{/* A blocked audio context must not block the game. */}
  }
  function makeRoom(name,t){
    const balance=accents[name];
    if(!band||!balance)return;
    const [floor,hold]=balance;
    duckFloor=t<duckUntil?Math.min(floor,duckFloor):floor;
    duckUntil=Math.max(duckUntil,t+hold);
    const gain=duck.gain;
    if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);
    else gain.cancelScheduledValues(t);
    gain.setTargetAtTime(duckFloor,t,.015);
    gain.setTargetAtTime(1,duckUntil,.188);
  }
  const hitPitch={hammer:114,staff:480,spear:241,bow:370,fan:630,twin:192,disc:553,buckler:141,
    whip:327,lamp:688,saber:235,duals:282,maul:96,crossbow:295,crystal:773,scythe:164,
    claw:209,book:527,umbrella:429,lute:587,bamboo:121,axe:133,brush:345};
  function play(name){
    if(!active||!out||!enabled||document.hidden)return;
    const t=ctx.currentTime;
    if(sceneId>0&&danger.has(name))dangerUntil=t+7.2;
    if(t-recent.get(name)<(name==='pickup'?.16:name==='hit' ? .09 : .049))return;
    recent.set(name,t);makeRoom(name,t);
    if(jingles[name]){
      const interval=name==='lose' ? .175 : name==='win' ? .115 : .072;
      jingles[name].forEach((n,i)=>{
        const f=hz(n);
        tone(out,t+interval*i,f*1.015,f,name==='click' ? .099 : .541,.145,'triangle');
      });
    }
    switch(name){
      case 'armBomb':
        tone(out,t,465,132,.083,.08,'triangle');
        tone(out,t+.038,1240,900,.086,.044);
        wash(out,t+.052,5100,2100,.21,.042);break;
      case 'blast':
        wash(out,t,1800,180,.26,.15);
        tone(out,t,170,42,.34,.16,'triangle');
        tone(out,t+.016,83,39,.27,.094);break;
      case 'familiar':tone(out,t,686,786,.122,.044,'triangle');break;
      case 'pet':{
        const flight=battle?.pet?.type==='owl',root=flight?624:392;
        tone(out,t,root*.88,root,.144,.096,'triangle');
        tone(out,t+.072,root*1.32,root*1.5,.21,.082,'triangle');
        break;
      }
      case 'deal':
        for(let i=0;i<3;i++)wash(out,t+.074*i,1100,3600,.14,.115);
        tone(out,t+.12,650,830,.2,.066,'triangle');break;
      case 'flip':
        wash(out,t,3150,680,.17,.18);
        tone(out,t+.11,915,987,.21,.086);break;
      case 'rare':case 'epic':case 'legend':{
        const notes=name==='legend'?[50,57,62,66,69,74,81,86]:name==='epic'?[57,64,69,73,76,81]:[62,69,74,78];
        const span=name==='legend'?.088:.076;
        wash(out,t,450,2680,.39,.1);
        notes.forEach((n,i)=>{
          const start=t+i*span,f=hz(n);
          tone(out,start,f*1.008,f,.47,.108,'triangle');
          tone(out,start+.012,f*2.015,f*2,.34,.031);
        });
        const finish=t+span*(notes.length-1);
        if(name==='legend'){
          // A rising breath, then a bell and a soft thump when the item touches down.
          wash(out,t+.22,810,3700,.36,.092);
          tone(out,t+.68,158,66,.22,.15,'triangle');
          tone(out,t+.69,1326,1319,.55,.075);
          tone(out,t+.995,1984,1976,.27,.038);
        }
        tone(out,finish,147,146.83,.65,.117);tone(out,finish,1761,1760,.76,.037);
        break;
      }
      case 'pickup':
        // A pair of light coin edges. The higher inharmonic partial decays first.
        tone(out,t,1264,1256,.235,.104);
        tone(out,t,3124,3114,.105,.034);
        tone(out,t+.047,1715,1707,.32,.069);
        tone(out,t+.047,3986,3960,.125,.017);
        break;
      case 'wind':wash(out,t,2200,141,.58,.42);tone(out,t,259,76,.64,.15);break;
      case 'attack':wash(out,t,680,2950,.196,.295);tone(out,t,380,97,.16,.088);break;
      case 'anvil':tone(out,t,150,48,.42,.22);tone(out,t+.11,610,172,.27,.105,'triangle');break;
      case 'lantern':tone(out,t,655,880,.2,.14);tone(out,t+.135,988,1320,.28,.105);break;
      case 'hit':tone(out,t,(typeof battle!=='undefined'&&battle?.p.style?hitPitch[battle.p.style.family]||192:192),50,.127,.237,'triangle');wash(out,t,2270,318,.132,.187);break;
      case 'hurt':tone(out,t,240,54,.302,.232,'triangle');tone(out,t,97,45,.264,.183);break;
      case 'guard':tone(out,t,816,829,.248,.14);tone(out,t,1616,1617,.381,.073);break;
      case 'dash':wash(out,t,3860,418,.254,.381);break;
      case 'skill':
        wash(out,t,458,4810,.461,.322);
        tone(out,t,189,1048,.367,.228,'triangle');
        tone(out,t+.12,178,39,.47,.34);
        break;
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&unlocked)unlock();
    else sync();
  });
  return {
    unlock,play,
    enable(value){enabled=!!value;if(value&&unlocked)unlock();else sync()},
    scene(id,map){
      if(!Number.isInteger(id)||!(id===-1||scores[id]))return;
      const tint=id===4&&Number.isInteger(map)&&bossColors[map]?map:-1;
      if(id===sceneId&&tint===biome)return;
      stopMusic();
      const key=id===4?'4:'+tint:String(id);
      if(id!==-1&&key!==themeKey){tick=0;themeKey=key;dangerUntil=0;push=false}
      sceneId=id;biome=tint;sync();
    }
  };
})();
