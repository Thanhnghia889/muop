'use strict';
// All currency, duplicates and rewards are committed once in rollGear/treasure.
// A face, a flip or a replay only reads the receipt, never rerolls or grants it.
const rewardShow=(()=>{
  let draw=null,timer=0,queue=[],feature=null,won=[];
  const tier=q=>items[q.id][2];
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
    clearTimeout(timer);timer=0;queue=[];draw=feature=null;won=[];
  }
  function card(q,i,opened){
    const [name,,r]=items[q.id];
    const label=opened?name+' · '+ranks[r]:'Lật thẻ '+(i+1)+' · '+ranks[r];
    const note=q.duplicate?'Bản dư · +160 vàng':'Mới · Đã vào túi';
    return '<div class="rollPrize rank'+r+(opened?' revealed':' faceDown')+'" data-result="'+q.id+'" data-index="'+i+'" data-reveal="'+(opened?'':'1')+
      '" role="'+(opened?'group':'button')+'" tabindex="'+(opened?'-1':'0')+'" aria-label="'+label+'" style="--i:'+i+';--tilt:'+((i%5)-2)*3+'deg">'+
      '<div class="rollCard"><div class="rollBack" aria-hidden="'+opened+'">'+guardian+'<small>Chạm để lật</small>'+stars(r)+'</div>'+
      '<div class="rollFront" aria-hidden="'+!opened+'"><div class="prizeArt">'+gearIcon(emblem(q.id))+'</div>'+
      '<div class="prizeWords"><span class="prizeName">'+name+'</span><small>'+ranks[r]+stars(r)+'</small><strong>'+note+'</strong></div></div></div></div>';
  }
  function showDraw(receipt){
    const {picks,key,bonus,cost}=receipt,count=picks.length,instant=s.skipRoll===true;
    const cells=picks.map((q,i)=>card(q,i,instant)).join('');
    const caption=rollPools[key].label+' ×'+count;
    panel('rollResult',caption,
      '<div class="dealInfo">'+money(key,s[key])+'<span>Đã dùng '+num(cost)+'</span></div>'+
      '<div class="rollResults'+(count===1?' single':'')+(instant?' instant':'')+'">'+cells+'</div>'+
      '<div class="rollFooter"><div class="prizeTotal" aria-live="polite">'+
      '<strong>'+(count-bonus/160)+' món mới</strong>'+(bonus?'<span>+'+num(bonus)+' vàng</span>':'')+'</div>'+
      '<button id="flipAll" class="gold" hidden>Lật tất cả</button><button id="highlights" hidden></button>'+
      btn('gear','Túi đồ')+btn('returnRoll','Quay tiếp','gold')+'</div>');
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
    const rare=$$('.rollPrize.revealed').filter(el=>tier(draw.picks[el.dataset.index])>0);
    const btn=$('#highlights');
    btn.hidden=!rare.length||left>0;
    btn.textContent=(!left&&s.skipRoll?'Chúc mừng! ':'Xem lại ')+rare.length+' món hiếm';
    btn.setAttribute('aria-label','Xem lại '+rare.length+' món từ bậc Hiếm trở lên');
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
    if(r>0)queue.push(q);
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
  function sceneMarkup(q){
    const [name,slot,r]=items[q.id];
    const duplicate=q.duplicate?'Bản dư · +160 vàng':q.duplicate===false?'Mới · Đã vào túi':'Đã vào túi';
    const still=quiet()||draw&&s.skipRoll;
    const details=feature.chest&&q.energy?' · +'+q.energy+' thể lực':'';
    return '<div class="rewardArt rank'+r+(still?' still':'')+'" data-reward="'+q.id+'">'+
      '<div class="galaTitle">'+sparkle+'<h2 id="cheers">Chúc mừng!</h2>'+sparkle+'</div>'+
      '<div class="relicStage" aria-hidden="true"><div class="moonRays"></div><div class="moonDisc"></div>'+
      '<div class="orbitRing"></div><div class="orbitRing innerRing"></div><div class="ribbonOrbit"></div>'+
      (still?'':fireworks(r))+'<div class="relicImage">'+gearIcon(emblem(q.id))+'</div>'+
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
    if(!step)sound.play(draw&&s.skipRoll?'click':r>=3?'legend':r===2?'epic':'rare');
    else sound.play('lantern');
  }
  function celebrate(list,from,chest=false){
    if(feature||!list.length)return;
    clearTimeout(timer);timer=0;queue=[];
    feature={list:[...list].sort((a,b)=>tier(b)-tier(a)),at:0,from,chest};
    const host=$('#modal'),multi=list.length>1;
    feature.scroll=host.scrollTop;feature.cards=$('.rollResults')?.scrollTop;host.scrollTop=0;
    $('#shade').classList.add('showtime');
    if(!chest){
      for(const el of host.children)el.inert=true;
      host.classList.add('celebrating');
      host.querySelector('.rollResults')?.classList.add('dealt');
      for(const card of $$('.justTurned'))card.classList.remove('justTurned');
    }
    const controls=chest?btn('sub-chests','Quay lại kho')+btn('sub-gear','Xem trong túi','gold'):
      btn('rewardDone',$('.rollPrize.faceDown')?'Tiếp tục lật':draw?'Xem kết quả':'Tiếp tục','gold');
    host.insertAdjacentHTML('beforeend','<section id="rewardScene" role="dialog" aria-modal="true" aria-labelledby="cheers prizeName">'+
      '<div class="galaSlide" aria-live="polite" aria-atomic="true"></div>'+
      (multi?'<button id="prevPrize" aria-label="Món trước">‹</button><button id="nextPrize" aria-label="Món tiếp theo">›</button>':'')+
      '<div class="galaActions">'+(multi?'<span class="galaCount"></span>':'')+controls+'</div></section>');
    if(chest)for(const id of ['gear','chests'])$('#rewardScene #sub-'+id).dataset.action=id;
    focusPrize();
    $('#rewardScene .gold').focus({preventScroll:true});
  }
  function dismiss(){
    if(!feature||feature.chest)return false;
    const {from,scroll,cards}=feature;feature=null;
    if(!draw)$('#shade').classList.remove('showtime');
    const host=$('#modal');
    $('#rewardScene').remove();host.classList.remove('celebrating');
    for(const el of host.children)el.inert=false;
    host.scrollTop=scroll;
    if(cards!=null&&$('.rollResults'))$('.rollResults').scrollTop=cards;
    const next=from?.isConnected&&!from.hidden?from:$('#highlights')||$('#close');
    next?.focus({preventScroll:true});
    return true;
  }
  function chest(loot){
    panel('loot',chestKinds[loot.chest].name,'');
    $('#modal').classList.add('grandChest');
    celebrate([Object.assign({duplicate:false},loot)],null,true);
  }
  // Combat never pauses for a drop. Show only items the player really picked up.
  function victory(id){
    const bag=Object.keys(battle.picked||{}).filter(k=>items[k]?.[2]>0&&battle.picked[k]>0);
    if(battle.bossLoot&&items[id]?.[2]>0&&!bag.includes(id))bag.push(id);
    won=bag.map(k=>({id:k,duplicate:k===id?battle.bossLootMessage?.includes('Bản dư'):undefined})).sort((a,b)=>tier(b)-tier(a));
    if(!won.length)return;
    const button=document.createElement('button'),first=won[0].id;
    button.id='bossPrize';button.className='gold';
    button.innerHTML=gearIcon(emblem(first))+'Chúc mừng · Xem '+(won.length===1?items[first][0]:won.length+' món hiếm');
    $('#modal .wallet')?.after(button);
  }
  function purchased(id){
    const spot=$('#preview-'+id)?.closest('article')?.querySelector('aside');
    if(!spot||items[id]?.[2]<1)return;
    const button=document.createElement('button');
    button.dataset.celebrate=id;button.className='gold';button.textContent='Xem quà';
    button.setAttribute('aria-label','Chúc mừng · Xem '+items[id][0]+' vừa mua');
    spot.replaceChildren(button);
  }
  function handle(e){
    const button=e.target.closest('button'),id=button?.id;
    if(feature){
      if(feature.chest&&id==='sub-gear'){
        const itemId=feature.list[0].id;
        tab=items[itemId][1];inventory(false,itemId);
        const row=$('#preview-'+itemId);
        row?.scrollIntoView({block:'nearest'});row?.focus({preventScroll:true});
        return true;
      }
      if(id==='rewardDone'){dismiss();return true}
      if(id==='prevPrize'||id==='nextPrize'){focusPrize(id==='prevPrize'?-1:1);return true}
      return !feature.chest;
    }
    if(id==='bossPrize'&&mode==='won'&&won.length){celebrate(won,button);return true}
    if(button?.dataset.celebrate&&mode==='shop'){
      const id=button.dataset.celebrate;
      if(s.bag[id]&&items[id]?.[2]>0)celebrate([{id,duplicate:false}],button);
      return true;
    }
    if(mode!=='rollResult'||!draw)return false;
    const el=e.target.closest('[data-reveal="1"]');
    if(el){flip([el]);return true}
    if(id==='flipAll'){flip($$('.rollPrize.faceDown'));return true}
    if(id==='highlights'){
      celebrate($$('.rollPrize.revealed').map(el=>draw.picks[el.dataset.index]).filter(q=>tier(q)>0),button);return true;
    }
    return false;
  }
  document.addEventListener('keydown',e=>{
    if(!feature||e.repeat)return;
    if(feature.list.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();focusPrize(e.key==='ArrowLeft'?-1:1);
    }
    if(e.key==='Tab'){
      const buttons=$$(feature.chest?'#modal #close,#rewardScene button':'#rewardScene button'),i=buttons.indexOf(document.activeElement);
      e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
    }
  });
  return {reset,showDraw,dismiss,chest,victory,purchased,handle};
})();
