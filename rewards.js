'use strict';
// All currency, duplicates and rewards are committed once in rollGear.
// A face, a flip or a replay only reads the receipt, never rerolls or grants it.
const rewardShow=(()=>{
  let draw=null,timer=0,queue=[],feature=null;
  const tier=q=>items[q.id][2];
  const qualifies=q=>rollSource[q.id]===draw.key&&galaBand(rollPools[draw.key].bands.find(b=>b.tier===tier(q)));
  const quiet=()=>scene.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stars=r=>'<span class="starTrain" aria-hidden="true">'+'<i></i>'.repeat(r+1)+'</span>';
  const sparkle='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 0c2 15 5 18 20 20-15 2-18 5-20 20C18 25 15 22 0 20 15 18 18 15 20 0Z"/></svg>';
  // A knotted bell and the guardian cat form the back of a sealed charm.
  const guardian='<svg class="guardianSeal" viewBox="0 0 128 108" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+
    '<path fill="none" stroke="currentColor" stroke-width="1.6" d="M64 5 112 53 64 101 16 53Z M9 53h110M64 1v106"/>'+
    '<path fill="var(--gemBase)" stroke="currentColor" stroke-width="2" d="M64 13 83 20l15 15 7 19-7 18-15 15-19 7-19-7-15-15-7-18 7-19 15-15Z"/>'+
    '<circle cx="64" cy="53" r="35" stroke="currentColor" stroke-width="1" fill="none"/>'+
    '<path d="M22 47 12 39l3 9-8 5 8 5-3 9 10-8M106 47l10-8-3 9 8 5-8 5 3 9-10-8" fill="currentColor"/>'+
    '<path d="M36 44 34 20l18 9q12-5 24 0l18-9-2 24q10 11 0 22-8 10-28 12-20-2-28-12-10-11 0-22Z" fill="var(--gemDeep)" stroke="var(--gold)" stroke-width="3"/>'+
    '<path d="m40 38-1-11 10 6m39 5 1-11-10 6M58 31l6 9 6-9M47 38l6 5m28-5-6 5" stroke="var(--gold)" stroke-width="2.7" fill="none"/>'+
    '<path d="M42 51q7-8 14 0m16 0q7-8 14 0M64 58q-4 10-10 4m10-4q4 10 10 4M35 55l11 2m-10 6 10-2m47-6-11 2m10 6-10-2" stroke="var(--gold)" stroke-width="2.6" fill="none"/>'+
    '<path d="M59 54h10l-5 5ZM39 70l21 6-15 9 4-6-9-1m49-8-21 6 15 9-4-6 9-1" fill="var(--gold)"/>'+
    '<circle cx="64" cy="79" r="8" fill="var(--gold)" stroke="var(--gemDeep)" stroke-width="2"/>'+
    '<path d="M58 78h12m-6 4v4" fill="none" stroke="var(--gemDeep)" stroke-width="2.5"/>'+
    '<path d="m64 2 5 6-5 6-5-6zM64 92l6 7-6 8-6-8z" fill="var(--gold)"/></svg>';
  function reset(){
    document.getElementById('shade')?.classList.remove('showtime');
    clearTimeout(timer);timer=0;queue=[];draw=feature=null;
  }
  function card(q,i,opened){
    const [name,,r]=items[q.id];
    const label=opened?name+' · '+ranks[r]:'Lật thẻ '+(i+1)+' · '+ranks[r];
    const note=q.duplicate?'Bản sao':'Món mới';
    return '<div class="rollPrize rank'+r+(opened?' revealed':' faceDown')+'" data-result="'+q.id+'" data-index="'+i+'" data-reveal="'+(opened?'':'1')+
      '" role="'+(opened?'group':'button')+'" tabindex="'+(opened?'-1':'0')+'" aria-label="'+label+'" style="--i:'+i+';--tilt:'+((i%5)-2)*3+'deg">'+
      '<div class="rollCard"><div class="rollBack" aria-hidden="'+opened+'">'+guardian+''+stars(r)+'</div>'+
      '<div class="rollFront" aria-hidden="'+!opened+'"><div class="prizeArt">'+gearIcon(emblem(q.id))+'</div>'+
      '<div class="prizeWords"><span class="prizeName">'+name+'</span><small>'+ranks[r]+stars(r)+'</small><strong>'+note+'</strong></div></div></div></div>';
  }
  function showDraw(receipt){
    const {picks,key,bonus,cost}=receipt,count=picks.length,instant=s.skipRoll===true;
    const cells=picks.map((q,i)=>card(q,i,instant)).join('');
    const caption=rollPools[key].label+' ×'+count;
    panel('rollResult',caption,

      '<div class="rollResults'+(count===1?' single':'')+(instant?' instant':'')+'">'+cells+'</div>'+
      '<div class="rollFooter"><div class="prizeTotal" aria-live="polite">'+
      '<small class="turnHint">Chạm để lật</small><strong>'+(count-bonus/160)+' món mới</strong>'+(bonus?'<span>+'+num(bonus)+' vàng</span>':'')+'</div>'+
      '<button id="flipAll" class="gold" hidden>Lật tất cả</button><button id="highlights" hidden></button>'+
      btn('gear','Túi đồ')+btn('returnRoll','Quay tiếp','gold')+'</div>',true,
      '<div class="dealInfo">'+money(key,s[key])+'<span>Đã dùng '+num(cost)+'</span></div>');
    draw=receipt;
    $('#shade').classList.add('showtime');
    $('#modal').classList.toggle('instantDraw',instant);
    $('#modal').classList.toggle('stillDraw',quiet());
    summary();
    if(!instant)sound.play(quiet()?'click':'deal');
    else sound.play('pickup');
  }
  function summary(){
    const left=$$('.rollPrize.faceDown').length;
    $('#flipAll').hidden=!left||draw.picks.length===1;
    $('.turnHint').hidden=left===0;
    const rare=$$('.rollPrize.revealed').filter(el=>qualifies(draw.picks[el.dataset.index]));
    const btn=$('#highlights');
    btn.hidden=!rare.length||left>0;
    btn.textContent=(s.skipRoll?'Xem quà':'Xem lại')+(rare.length>1?' ×'+rare.length:'');
    btn.setAttribute('aria-label','Xem sảnh chúc mừng cho '+rare.length+' món khó quay');
    $('#modal').classList.toggle('hasHighlights',!btn.hidden);
    $('#modal').classList.toggle('canFlipAll',!$('#flipAll').hidden);
  }
  function turn(el,delay){
    if(el.dataset.reveal!=='1')return;
    const q=draw.picks[el.dataset.index],[name,,r]=items[q.id];
    el.style.setProperty('--turnDelay',delay+'ms');
    el.dataset.reveal='';el.classList.remove('faceDown');el.classList.add('revealed','justTurned');
    el.setAttribute('aria-label',name+' · '+ranks[r]);el.setAttribute('role','group');el.tabIndex=-1;
    el.querySelector('.rollBack').setAttribute('aria-hidden','true');
    el.querySelector('.rollFront').setAttribute('aria-hidden','false');
    if(qualifies(q))queue.push(q);
  }
  function flip(cards){
    if(mode!=='rollResult'||!draw||feature||!cards.length)return;
    const stagger=quiet()?0:42;
    cards.forEach((el,i)=>turn(el,i*stagger));
    summary();
    sound.play(quiet()?'pickup':'flip');
    if(!queue.length)return;
    clearTimeout(timer);
    const launch=()=>{
      timer=0;
      if(!draw||mode!=='rollResult')return;
      const list=queue;queue=[];
      celebrate(list,cards.at(-1));
    };
    if(quiet())launch();
    else timer=setTimeout(launch,445+stagger*(cards.length-1));
  }
  function fireworks(r){
    let sparks='';
    for(let i=0;i<10+5*r;i++){
      const theta=2.39996*i,rad=11+(i*17%23);
      sparks+='<i style="--x:'+(Math.sin(theta)*rad*1.65).toFixed(1)+'vh;--y:'+(Math.cos(theta)*rad).toFixed(1)+
        'vh;--t:'+((i*97)%280)+'ms;--a:'+(i*57)%180+'deg"></i>';
    }
    return '<div class="petalBurst" aria-hidden="true">'+sparks+'</div>';
  }
  // The two pairs arrive from opposite corners, before the item lands.
  const comet='<span class="galaComet"></span>';
  // Two paper cats sprint down the gold trails. Limbs cycle only during the entrance.
  const runner='<span class="paperRunner"><svg viewBox="0 0 132 76" fill="#fff5bc" stroke="#8c451b" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">'+
    '<path class="streamTail" d="M56 40C24 45 45 9 15 16C2 20 1 10 7 8C44-7 36 25 61 27Z" fill="#ffb441"/>'+
    '<g class="farPaw" fill="#f79b28"><path d="M65 41Q48 57 31 60C19 64 20 50 30 50L51 35ZM76 41L94 52Q102 58 108 49Q115 53 110 60Q102 68 93 63L70 52Z"/></g>'+
    '<path d="M46 30Q60 21 85 27L98 25L104 46Q93 55 77 47Q65 43 56 50Q35 53 40 37Z"/>'+
    '<path d="M51 28Q61 22 82 27L79 36L72 29L69 37L62 30L59 37Z" fill="#ed8233" stroke="none"/>'+
    '<path class="hindPaw" d="M61 39Q54 57 42 53L22 48Q14 48 15 43Q16 36 24 38L42 42L48 35" />'+
    '<path class="forePaw" d="M81 42Q86 54 97 53L117 45Q125 42 124 50Q123 55 116 55L97 65Q81 68 72 51"/>'+
    '<path d="M83 24L82 9L98 17Q102 16 107 17L120 10L119 27Q129 40 113 47Q95 53 84 42Q76 34 83 24Z"/>'+
    '<path d="M90 31l4 2M109 30l4-2M102 36l3 1-2 2" fill="none" stroke="#522d27" stroke-width="3"/>'+
    '<path d="M98 19l4 8 3-8M87 21l-1-6 7 5m19 0 5-5-1 7" fill="#f58432" stroke="none"/>'+
    '<path d="M85 43Q76 35 82 24Q68 13 53 13L62 20L51 22Q67 26 76 32Q77 44 85 43Z" fill="#ee5742"/>'+
    '<circle cx="84" cy="46" r="5.4" fill="#ffca47"/></svg></span>';
  const procession='<div class="procession"><i>'+comet+runner+'</i><i>'+comet+runner+'</i><i>'+comet+'</i><i>'+comet+'</i></div><div class="landingHalo"></div>';
  function sceneMarkup(q){
    const [name,slot,r]=items[q.id];
    const duplicate=q.duplicate?'Bản sao · +160 vàng':q.duplicate===false?'Món mới':'Đã vào túi';
    const still=quiet()||draw&&s.skipRoll;
    const details=' · Bậc '+rollPools[draw.key].bands.find(b=>b.tier===r).pct+'% mỗi lượt';
    return '<div class="rewardArt rank'+r+(still?' still':'')+'" data-reward="'+q.id+'">'+
      '<div class="galaTitle">'+sparkle+'<h2 id="cheers">Chúc mừng!</h2>'+sparkle+'</div>'+
      '<div class="relicStage" aria-hidden="true"><div class="moonRays"></div><div class="moonDisc"></div>'+
      '<div class="orbitRing"></div><div class="orbitRing innerRing"></div><div class="ribbonOrbit"></div>'+
      (still?'':procession+fireworks(r))+'<div class="relicImage">'+gearIcon(emblem(q.id))+'</div>'+
      '<div class="glints">'+sparkle.repeat(5)+'</div></div>'+
      '<div class="galaText"><div class="tierName">'+stars(r)+'<strong>'+ranks[r]+'</strong>'+stars(r)+'</div>'+
      '<h3 id="prizeName">'+name+'</h3><div class="prizeStatus">'+slots[slot]+' · '+duplicate+details+'</div></div></div>';
  }
  function focusPrize(step=0){
    const {list,at}=feature;
    feature.at=(at+step+list.length)%list.length;
    const q=list[feature.at],r=tier(q);
    const panel=$('#rewardScene');
    panel.dataset.tier=r;
    panel.querySelector('.galaSlide').innerHTML=sceneMarkup(q);
    const count=panel.querySelector('.galaCount');
    if(count)count.textContent=(feature.at+1)+' / '+list.length;
    sound.play(s.skipRoll||quiet()?'pickup':'legend');
  }
  function celebrate(list,from){
    if(feature||!list.length||!draw)return;
    clearTimeout(timer);timer=0;queue=[];
    feature={list,at:0,from};
    const host=$('#modal'),multi=list.length>1;
    feature.scroll=host.scrollTop;feature.cards=$('.rollResults').scrollTop;host.scrollTop=0;
    for(const el of host.children)el.inert=true;
    host.classList.add('celebrating');
    $('.rollResults').classList.add('dealt');
    for(const card of $$('.justTurned'))card.classList.remove('justTurned');
    const controls=btn('rewardDone',$('.rollPrize.faceDown')?'Tiếp tục lật':'Xem kết quả','gold');
    host.insertAdjacentHTML('beforeend','<section id="rewardScene" role="dialog" aria-modal="true" aria-labelledby="cheers prizeName">'+
      '<div class="galaSlide" aria-live="polite" aria-atomic="true"></div>'+
      (multi?'<button id="prevPrize" aria-label="Món trước">‹</button><button id="nextPrize" aria-label="Món tiếp theo">›</button>':'')+
      '<div class="galaActions">'+(multi?'<span class="galaCount"></span>':'')+controls+'</div></section>');
    focusPrize();
    $('#rewardScene .gold').focus({preventScroll:true});
  }
  function dismiss(){
    if(!feature)return false;
    const {from,scroll,cards}=feature;feature=null;
    const host=$('#modal');
    $('#rewardScene').remove();host.classList.remove('celebrating');
    for(const el of host.children)el.inert=false;
    host.scrollTop=scroll;
    if(cards!=null&&$('.rollResults'))$('.rollResults').scrollTop=cards;
    const next=from?.isConnected&&!from.hidden?from:$('#highlights')||$('#close');
    next?.focus({preventScroll:true});
    return true;
  }
  function handle(e){
    const button=e.target.closest('button'),id=button?.id;
    if(feature){
      if(id==='rewardDone'){dismiss();return true}
      if(id==='prevPrize'||id==='nextPrize'){focusPrize(id==='prevPrize'?-1:1);return true}
      return true;
    }
    if(mode!=='rollResult'||!draw)return false;
    const el=e.target.closest('[data-reveal="1"]');
    if(el){flip([el]);return true}
    if(id==='flipAll'){flip($$('.rollPrize.faceDown'));return true}
    if(id==='highlights'){
      celebrate($$('.rollPrize.revealed').map(el=>draw.picks[el.dataset.index]).filter(qualifies),button);return true;
    }
    return false;
  }
  document.addEventListener('keydown',e=>{
    if(!feature||e.repeat)return;
    if(feature.list.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();focusPrize(e.key==='ArrowLeft'?-1:1);
    }
    if(e.key==='Tab'){
      const buttons=$$('#rewardScene button'),i=buttons.indexOf(document.activeElement);
      e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
    }
  });
  return {reset,showDraw,dismiss,handle};
})();
