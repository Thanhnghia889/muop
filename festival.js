'use strict';
const lanternIcon='<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#4c1928" stroke-width="3" stroke-linejoin="round"><path d="M23 14 Q32 -5 41 14 M32 45 V61" fill="none"/><rect x="18" y="9" width="28" height="43" rx="4" fill="#ffce5b"/><rect x="8" y="15" width="48" height="31" rx="13" fill="#ed4352"/><ellipse cx="32" cy="30" rx="13" ry="16" fill="#ff8550" stroke="#9d273b" stroke-width="2"/></g><g fill="#ffef9d"><path d="M27 51 H37 L39 62 32 60 25 62Z M19 37 Q18 28 25 24 L30 29 H34 L39 24 Q46 28 45 37 Q32 45 19 37"/><circle cx="16" cy="24" r="3"/></g><path stroke="#522142" stroke-width="3" d="M27 32 v4 M37 32 v4"/></svg>';

function festivalPair(p,fallback='Xem liên chiêu trong Tạm dừng → Cách chơi'){
  if(p.style?.family==='disc'&&p.skill==='storm')return 'Nguyệt Lôi · Phi luân lượt đi gắn dấu, dùng Ấn Lôi trong 4 giây';
  if(p.weapon==='blade'&&p.skill==='storm')return 'Nguyệt Lôi · Đánh dấu bằng kiếm, rồi dùng Ấn Lôi';
  if(p.weapon==='hammer'&&p.skill==='ice')return 'Băng Chấn · Dùng Bão Tuyết, rồi giáng búa';
  return fallback;
}
function festivalManual(){
  return '<section class="festivalText"><h3>'+lanternIcon+' Lễ Hội Đèn Mèo · Ải 04</h3>'+
    '<p><b>Nguyệt Lôi</b> · Kiếm Móng Trăng để lại dấu trăng. Dùng Ấn Lôi trong 4 giây để nổ dấu, cộng 180% công.</p>'+
    '<p><b>Băng Chấn</b> · Dùng Bão Tuyết tạo dấu băng. Đập Búa Hổ Phách trong 4 giây để phá băng, cộng 200% công.</p>'+
    '<p>Mỗi dấu chỉ nổ một lần. Cả hai liên chiêu chỉ kích hoạt ở ải này.</p>'+
    '<p><b>Kỳ Lân Giấy</b> thổi tắt đèn và quét từng dải đỏ. Theo đường vàng đến một đèn, đứng trong vòng và giữ <b>Thắp</b> hoặc phím <b>E</b> trong 0,45 giây. Trùm bị choáng và nhận thêm 65% sát thương trong 4,5 giây.</p></section>';
}
function festivalGuide(){
  panel('guide','Sổ hội đèn',festivalManual()+'<p>Thắng Kỳ Lân Giấy để mở ngoại hình Mướp Rước Đèn.</p>');
}
function festivalWin(){
  const first=battle.firstFestival,finale=Number(s.wins[3])===1&&campaign.complete(s.wins);
  const missing=islands.filter((_,i)=>Number(s.wins[i])<1).map(m=>m.name);
 const story=finale?campaign.finale:!missing.length?'Kỳ Lân đã tỉnh lại. Cả bốn cổng đều bình yên. Mở Sổ thám hiểm để đọc lại hồi kết.':first?islands[3].reveal:'Ánh đèn của Kỳ Lân vẫn dẫn Mướp tìm những cổng còn lại.';
  panel('won',finale?'Biên Niên Tam Giới · Hồi kết':'Đêm hội bừng sáng!',
    '<h3>'+clock(battle.time)+' · '+battle.kills+' quái · '+battle.xpTotal+' XP</h3><section class="chapterBeat"><b>'+(finale?'Hồi kết · Bốn cổng đã đủ':'Chương IV · Dấu vết')+'</b><p>'+story+'</p>'+(finale?'':'<small>'+(missing.length?'Còn ghi dấu ở '+missing.join(', '):'Mướp đã giữ được đường về.')+'</small>')+'</section><div class="wallet">'+bossSummary()+'</div>'+
    '<section class="festPrize">'+lanternIcon+'<div><small>'+(first?'MỞ NGOẠI HÌNH MỚI':'ĐÃ CÓ TRONG TỦ ĐỒ')+'</small><b>Mướp Rước Đèn</b><span>Về sảnh → Ngoại hình để mặc</span></div></section>'+
    pickupLog()+resultStats()+'<p>'+battle.relights+' lần thắp đèn · '+battle.detonations+' lần nổ dấu · Hồi 2 thể lực</p>'+
    '<div class="row">'+btn('exit','Về sảnh','gold')+btn('retry','Chơi lại '+cost(3))+'</div>',false);
}
function festivalHUD(b,boss){
  const hint=$('#lanternHint'),button=$('#light'),stage=$('#stage');
  const dark=!!(boss&&b.dark),near=b.nearLamp>=0,wind=boss?.plan?.name==='blackout'&&boss.wind>0;
  if(stage.classList.contains('lightsOut')!==dark)stage.classList.toggle('lightsOut',dark);
  button.hidden=!dark;
  if(dark){
    button.classList.toggle('near',near);
    button.style.setProperty('--lit',Math.floor(b.lightHold/.45*100)+'%');
  }
  let msg='';
  if(b.map===3&&boss){
    if(dark&&b.variant)msg=near?'Giữ Thắp · 0,45 s':'Thắp đèn tắt hoặc dụ lao qua đèn sáng';else if(dark)msg=near?'Giữ Thắp hoặc E · 0,45 giây':'Theo vệt vàng tới một đèn';
    else if(b.counter>0)msg='Phản công +65% · '+b.counter.toFixed(1).replace('.',',')+' giây';
    else if(wind)msg='Gió sắp tắt đèn · Tránh dải đỏ';
  }
  hint.hidden=!msg;
  if(msg){
    $('#combatCue').hidden=true;
    if(hint.textContent!==msg)hint.textContent=msg;
    hint.className=dark?'dark':wind?'warning':'counter';
  }
}

function skyLanterns(g,t,reduced){
  for(let i=0;i<12;i++){
    const phase=reduced?i*.63:t*.61+i*.63;
    paperLamp(g,(i-5.5)*1.64,2.1+Math.sin(phase)*1.15,4-i%3*1.8,.49+i%4*.09,true);
  }
}
function festivalLights(g,b,t,reduced){
  for(const lamp of b.lamps){
    const {x,z,lit}=lamp;
    const bob=reduced?0:Math.sin(t*3+x)*.09;
    g.ring(x,.04,z,lit?.8:2.35,lit?.07:.12,lit?'#f6a34b':'#ffe56b');
    if(!lit)g.ring(x,.047,z,2.11,.035,'#fffada');
    g.tube(x,.24,z,.45,.29,.42,'#932f49',8);
    g.tube(x,.48,z,.4,.4,.1,'#ffc965',8);
    paperLamp(g,x,1.45+bob,z,lit?.83:1.05,lit);
  }
}
function markGlyph(c,v,e,x,z,boss){
  const [u,w]=v.project(x,boss?4.25:e.type==='brute'?3.14:2.85,z);
  // Keep the four-second mark beside the shoulder when a boss callout or
  // a damage number occupies the space directly above the mask.
  const side=u<innerWidth*.5?-1:1;
  c.save();c.translate(boss?u+side*innerHeight*.111:u,boss?w+Math.max(20,innerHeight*.065):w);
  const frost=e.mark==='frost';
  c.fillStyle='#221938';c.strokeStyle=frost?'#beedff':'#64fff6';c.lineWidth=2.3;
  c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill();
  c.beginPath();c.arc(0,0,9,-Math.PI/2,-Math.PI/2+Math.PI*2*e.markTime/4);c.stroke();
  if(frost){
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(-5,0);c.lineTo(5,0);c.stroke();c.rotate(Math.PI/3)}
  }else{
    c.fillStyle='#fff8bd';c.beginPath();
    c.moveTo(2.5,-6.2);c.bezierCurveTo(-8.9,-5.3,-7.8,7.8,4.8,5.2);
    c.bezierCurveTo(-2.2,4.1,-2.6,-2.7,2.5,-6.2);c.fill();
    c.fillStyle='#67ffdc';c.beginPath();c.moveTo(3.8,-4);c.lineTo(5.8,-1.4);
    c.lineTo(3.8,1.3);c.lineTo(2,-1.4);c.closePath();c.fill();
  }
  c.restore();
}
function duetBurst(g,e,k){
  const frost=e.type==='ice',color=frost?'#8ae7ff':'#65ffee';
  g.opacity=1-k;
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+k*.4,r=.52+.86*k;
    g.push(e.x+Math.cos(a)*r,1.2+k,e.z+Math.sin(a)*r,a,0,a+k);
    g.box(0,0,0,.09,.48,.1,i%2?color:'#fff79e');g.pop();
  }
  if(!frost)g.ring(e.x,.73+k,e.z,.9+k,.12,color,k*3,k*3+4.4);
  g.opacity=1;
}
// Lớp viền độc lập với độ sáng nền, bám theo bốn góc vùng sát thương.
function outlineSweep(c,v,e,k){
  const a=e.yaw||0,cos=Math.cos(a),sin=Math.sin(a);
  const point=(d,l)=>v.project(e.x+d*cos+l*sin,.115,e.z+l*cos-d*sin);
  c.save();c.beginPath();
  c.moveTo(...point(-e.r,0));c.lineTo(...point(e.r,0));c.lineTo(...point(e.r,e.length));c.lineTo(...point(-e.r,e.length));c.closePath();
  c.fillStyle='rgba(255,41,73,'+(.11+.13*k)+')';c.fill();
  c.lineWidth=5;c.strokeStyle='#740d39';c.stroke();
  c.lineWidth=2;c.strokeStyle=k>.7?'#fffbc3':'#ffad78';c.stroke();
  c.setLineDash([7,5]);c.beginPath();c.moveTo(...point(0,0));c.lineTo(...point(0,e.length));c.strokeStyle='#ffffb8';c.stroke();
  c.restore();
}
function lightTrail(c,v,b){
  const p=b.p,dist=l=>Math.hypot(l.x-p.x,l.z-p.z);
  let closest=null;
  for(const lamp of b.lamps)if(!lamp.lit&&(!closest||dist(lamp)<dist(closest)))closest=lamp;
  if(!closest)return;
  c.save();
  if(b.nearLamp<0){
    const [x,y]=v.project(p.x,.19,p.z),[u,w]=v.project(closest.x,.19,closest.z);
    c.strokeStyle='#ffe787';c.lineWidth=4;c.setLineDash([5,9]);
    c.beginPath();c.moveTo(x,y);c.lineTo(u,w);c.stroke();c.setLineDash([]);
    c.save();c.translate(x+(u-x)*.36,y+(w-y)*.36);c.rotate(Math.atan2(w-y,u-x));
    c.lineWidth=4;c.beginPath();c.moveTo(-7,-7);c.lineTo(3,0);c.lineTo(-7,7);c.stroke();c.restore();
  }
  for(const l of b.lamps){
    if(l.lit)continue;const [x,y]=v.project(l.x,2.6,l.z);
    c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fillStyle='#602035';c.fill();
    c.strokeStyle='#ffcf5d';c.lineWidth=2;c.stroke();
    c.beginPath();c.moveTo(x-4,y-2);c.lineTo(x,y+3);c.lineTo(x+4,y-2);c.stroke();
    if(closest===l&&b.lightHold){
      c.beginPath();c.arc(x,y,14,-Math.PI/2,-Math.PI/2+Math.PI*2*b.lightHold/.45);c.lineWidth=4;c.strokeStyle='#5dffcc';c.stroke();
    }
  }
  c.restore();
}
