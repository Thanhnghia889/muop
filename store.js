'use strict';
// No price, billing token or grant is accepted from a URL, query, or postMessage.
// Only the packaged Play variant exposes the native store on this local origin.
const shopBridge=location.origin==='https://muop.game.invalid'?window.MuopStore:null;
const storeOffers={
  mc_pilot:{title:'Phi Công Bánh Bay',pic:'skin',text:'Trang phục vĩnh viễn · Không tăng chỉ số'},
  mc_supply:{title:'Lương khô',pic:'supply-tea',text:'24 kim cương và 1 Bùa Hồi Lực',gems:24,tea:1},
  mc_forge:{title:'Túi thợ rèn',pic:'supply-shard',text:'48 kim cương và 1 Tinh Thạch Rèn',gems:48,shard:1},
  ad_tea:{title:'Quảng cáo tự chọn',pic:'energy',text:'Xem đủ để nhận 1 Bùa Hồi Lực · Tối đa 2 lần/ngày',tea:1}
};
function readMarket(){
  if(!shopBridge)return {};
  try{return JSON.parse(shopBridge.state())||{}}catch{return {}}
}
function persistOrder(id,sku){
  if(trial||!writable||battle||!Object.hasOwn(storeOffers,sku)||typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))return null;
  const prior=Array.isArray(s.playReceipts)?s.playReceipts:[];
  const owned=prior.includes(id);
  if(owned&&(sku!=='mc_pilot'||s.pilotOwned))return false;
  const offer=storeOffers[sku];
  const changes=owned?{}:{playReceipts:[...prior,id]};
  if(sku==='mc_pilot')changes.pilotOwned=true;
  if(offer.gems){
    changes.gem=chestNumber(s.gem)+offer.gems;
    changes.gemDirect=paidGems()+offer.gems;
    if(!Number.isSafeInteger(changes.gem))return null;
  }
  if(offer.tea||offer.shard){
    const key=offer.tea?'tea':'shard';
    const amount=chestNumber(s.supplies[key])+1;
    if(!Number.isSafeInteger(amount))return null;
    changes.supplies={...s.supplies,[key]:amount};
  }
  return storeGear(changes)?true:null;
}
let marketError='';
function syncMarket(){
  if(!shopBridge||trial||battle||!['home','shop','offers','skins'].includes(mode))return;
  const state=readMarket(),grants=Array.isArray(state.grants)?state.grants:[];
  let refresh=false;
  marketError='';
  if(state.pilot===false&&s.pilotOwned&&!grants.some(x=>x.sku==='mc_pilot')){
    const changed=storeGear({pilotOwned:false,...(s.skin==='pilot'?{skin:'dawn'}:{})});
    if(changed)refresh=true;else marketError='Chưa lưu được trạng thái trang phục.';
  }
  for(const entry of grants){
    const {id,sku}=entry||{};
    const accepted=persistOrder(id,sku);
    if(accepted===null){marketError='Chưa lưu được. Kiểm tra bộ nhớ rồi mở lại Tiệm.';continue;}
    try{shopBridge.settle(id)}catch{marketError='Đã lưu quà. Hãy đồng bộ lại khi có mạng.'}
    if(accepted){
      refresh=true;
      const q=storeOffers[sku];
      const pack={};
      if(q.gems)pack.gem=q.gems;
      if(q.tea)pack.tea=q.tea;
      if(q.shard)pack.shard=q.shard;
      if(sku==='mc_pilot')tell('Đã mở Phi Công Bánh Bay trong Tủ áo.');
      else if(mode!=='home')receipt(pack,true);
      if(mode==='home'||sku==='mc_pilot')sound.play('pickup');
    }
  }
  if(refresh){
    kit=stats(s);paintWallet();
    if(mode==='shop'&&$('#modal .wallet'))$('#modal .wallet').outerHTML=header();
    if(mode==='skins')skinPanel();
    if(mode==='home'&&grants.length)tell('Đã nhận quà trong túi chính.');
  }
  if(mode==='offers')paintOffers(state);
}
function openOffers(){
  if(battle||mode!=='shop')return;
  const rows=Object.entries(storeOffers).map(([k,o])=>'<article class="storeLine">'+
    (k==='ad_tea'?icon('energy'):k==='mc_pilot'?icon('skin'):gearIcon(o.pic))+
    '<div><b>'+o.title+'</b><small>'+o.text+'</small></div><button id="offer-'+k+'" disabled></button></article>').join('');
  panel('offers','Gói và quà','<div class="storeLayout"><section class="storeModel"><div id="displayCase"></div>'+
    '<button id="storeLooks">Tủ áo</button></section><div class="storeScroll" tabindex="0"><p id="marketState" role="status"></p>'+
    rows+'<p class="storeRule">Kim cương mua bằng tiền thật chỉ dùng để mua thẳng, không quay đồ hoặc đổi rương.</p>'+
    '<div id="marketWallet"></div><div class="storeLinks"><button id="storeJournal">Quà Sổ tay · '+journalMarks()+'/8</button>'+
    '<button id="storeRestore" hidden>Khôi phục</button><button id="storePrivacy" hidden>Riêng tư</button></div></div></div>');
  studio.mount({...kit,skin:'pilot'},'Phi Công Bánh Bay','');
  paintOffers(readMarket());
  if(!trial&&shopBridge){shopBridge.enter();syncMarket();}
}
function paintOffers(st){
  if(mode!=='offers')return;
  const service=st.billing||st.ads;
  const status=trial?'Túi luyện tập · Chỉ nhận đồ trong túi chính.':
    marketError||st.message||(!service?'Chưa mở dịch vụ. Sổ tay có áo miễn phí.':
      'Mua một lần qua Google Play. Không tự gia hạn.');
  $('#marketState').textContent=status;
  $('#marketWallet').textContent=paidGems()?'Kim cương · '+num(drawBalance('gem'))+' kiếm được, '+num(paidGems())+' mua thẳng.':'';
  $('#storeRestore').hidden=trial||!st.billing;
  $('#storeRestore').disabled=!!st.busy;
  $('#storePrivacy').hidden=trial||!st.privacy;
  $('#storePrivacy').disabled=!!st.busy;
  for(const [k,offer] of Object.entries(storeOffers)){
    const button=$('#offer-'+k),ad=k==='ad_tea';
    const price=typeof st.prices?.[k]==='string'?st.prices[k]:'';
    const owned=k==='mc_pilot'&&s.pilotOwned;
    const ready=!trial&&writable&&!owned&&!st.busy&&!marketError&&
      (ad?st.ads&&st.remaining>0:st.billing&&price&&!(st.grants||[]).length);
    const label=trial?'Luyện tập':owned?'Đã có':ad?(!st.ads?'Chưa mở':st.remaining?'Xem':'Đã đủ quà'):price||'Chưa bán';
    button.textContent=label;button.disabled=!ready;
    button.setAttribute('aria-label',offer.title+' · '+label);
    button.dataset.price=price;
    button.classList.toggle('gold',!!ready&&!ad);
  }
}
function offerAction(id){
  if(id==='shopOffers'&&mode==='shop'){openOffers();return true}
  if(mode!=='offers')return false;
  if(id==='storeLooks'){skinPanel();chooseLook('pilot');return true}
  if(id==='storeJournal'){showJournal();return true}
  if(!shopBridge||trial||!writable||battle)return false;
  if(id==='storeRestore'){shopBridge.restore();return true}
  if(id==='storePrivacy'){shopBridge.privacy();return true}
  if(!id.startsWith('offer-'))return false;
  const sku=id.slice(6),button=document.getElementById(id);
  if(!Object.hasOwn(storeOffers,sku)||!button||button.disabled)return true;
  button.disabled=true;
  if(sku==='ad_tea')shopBridge.watch();
  else shopBridge.buy(sku,button.dataset.price);
  return true;
}
if(shopBridge){
  window.addEventListener('muop-store',syncMarket);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncMarket()});
}
