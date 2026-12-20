'use strict';
// V2.5.1 preview — only active between waves 3 and 4. No combat RNG or equipment dependencies.
(() => {
  const sign=[1,-1,1,-1], title=['Vườn chân mây','Khe thở lửa','Ấn sương lam','Bến đèn lạc'];
  const order=[0,2,1,3], seals=['○','△','◇'], sequence=[0,2,1];
  const coords=[
    [[-4,25],[4,38],[-5,51],[5,63],[-2,75]],
    [[-3,25],[3,41],[-3,57],[3,73]],
    [[-4,26],[4,48],[-4,70]],
    [[-4,25],[4,40],[-4,54],[4,70]]
  ];
  const routes=coords.map((rows,map)=>{
    const point=(x,d)=>({x,z:d*sign[map]});
    const points=rows.map(([x,d],i)=>({...point(x,d),id:i}));
    const goals=map===3?order.map(i=>points[i]):points;
    return {dir:sign[map],gate:point(0,12),road:point(0,48),chest:point(0,82),points,goals,
      echoes:map===2?rows.map(([x,d],i)=>({...point(-x,d),id:i})):[]};
  });
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  const enabled=b=>!!b&&b.routeVersion===1&&b.wave>=4;
  const depth=(b,p=b.p)=>sign[b.map]*p.z;
  const seen=b=>enabled(b)&&(depth(b)>16||distance(b.p,routes[b.map].gate)<13);
  const hot=(b,n)=>((Math.floor(b.time*60)+n*47)%204)<90;
  const symbol=(m,i)=>m===2?seals[sequence[i]]:m===3?String(order[i]+1):String(i+1);
  function state(b){
    if(!b.secretTrail)b.secretTrail={v:1,n:0,hold:0,claimed:false,warning:'',until:0};
    return b.secretTrail;
  }
  function next(b){
    const r=routes[b.map],s=b.secretTrail;
    return r.goals[s?.n||0]||r.chest;
  }
  function keep(b,p,m=.39){
    if(!enabled(b)||depth(b,p)<15||Math.abs(p.x)>9)return false;
    const q=WorldRoute.maps[b.map].zones[0];
    if(depth(b,p)<q.hz-m&&Math.abs(p.x)>7-m)return false;
    p.x=Math.max(-7+m,Math.min(7-m,p.x));
    p.z=sign[b.map]*Math.min(86-m,depth(b,p));return true;
  }
  function leave(b,out){
    if(!enabled(b)||depth(b)<16)return false;
    out.x=0;out.z=sign[b.map]*9;return true;
  }
  // Called exactly once after the fixed simulation tick, never during a paint.
  function tick(b){
    if(!enabled(b))return '';
    if(!seen(b)){if(b.secretTrail)b.secretTrail.hold=0;return ''}
    const r=routes[b.map],p=b.p;
    if(!b.secretTrail&&depth(b)<17)return '';
    const s=state(b);
    if(s.claimed)return '';
    const q=next(b),chest=q===r.chest;
    const warn=text=>{s.warning=text;s.until=b.time+1.2;s.hold=0;return ''};
    if(!chest&&b.map===2&&distance(p,r.echoes[s.n])<1.75)return warn('Sai ấn · tìm '+symbol(2,s.n));
    if(!chest&&b.map===3){
      const other=r.goals.findIndex(v=>distance(p,v)<1.75);
      if(other>s.n)return warn('Chưa đúng thứ tự · đèn '+symbol(3,s.n)+' trước');
    }
    if(distance(p,q)>1.95){s.hold=0;return ''}
    if(!chest&&b.map===1&&hot(b,s.n))return warn('Hơi nóng! Chờ luồng nhiệt hạ');
    s.until=0;
    const ticks=chest?54:b.map===1?38:b.map===0?36:62;
    if(++s.hold<ticks)return '';
    s.hold=0;
    if(chest){s.claimed=true;return 'reward'}
    s.n++;return 'step';
  }
  function message(b){
    if(!seen(b))return '';
    const s=b.secretTrail,r=routes[b.map],i=s?.n||0;
    if(s?.claimed)return b.ground?.some(f=>f.kind==='trail')?'Đến chấm vàng để nhặt 60 vàng':'Đã nhận 60 vàng · Giữ Đánh để quay lại';
    if(!s||depth(b)<17)return 'Lối phụ · '+title[b.map]+' · Theo dấu hoặc giữ Đánh để bỏ qua';
    if(s.until>b.time)return s.warning;
    if(i===r.goals.length)return 'Rương bí mật · Đến gần và đứng yên để mở';
    let tip=['Theo dấu chân','Luồng nhiệt '+(hot(b,i)?'đang phun · chờ':'đã hạ · đi qua'),
      'Mẫu ○ ◇ △ · tìm '+symbol(2,i),'Đèn 1 → 3 → 2 → 4 · đến số '+symbol(3,i)][b.map];
    return tip+' · '+i+'/'+r.goals.length+(s.hold?' · Đang giữ':'');
  }
  function radar(b,c,x,z,scale){
    if(!seen(b))return;
    const r=routes[b.map],q=b.secretTrail?.claimed?r.gate:next(b);
    c.save();c.strokeStyle='#cfb784';c.lineWidth=Math.max(2,scale*4);
    c.beginPath();c.moveTo(x(0),z(15*r.dir));c.lineTo(x(0),z(84*r.dir));c.stroke();
    c.strokeStyle='#112336';c.lineWidth=2;c.fillStyle='#ffe4ac';
    c.beginPath();c.arc(x(q.x),z(q.z),4,0,2*Math.PI);c.stroke();c.fill();
    c.fillStyle='#14262c';c.font='bold 7px sans-serif';c.textAlign='center';c.fillText('?',x(q.x),z(q.z)+2.7);c.restore();
  }
  function render(b,g,v,c,quiet){
    if(!enabled(b))return;
    const r=routes[b.map],m=b.map,depthNow=depth(b),d=r.dir;
    if(depthNow< -4||Math.abs(b.p.x)>18)return;
    const ink=['#3c625c','#58374a','#416590','#48385c'][m],gold='#ffe0a0',white='#f8fcf0';
    // A private, traversable side pier. Existing base map is untouched.
    g.box(0,-2.86,d*71,82,.12,85,ink);
    g.box(0,-.32,d*50,14,.66,72,ink);
    for(let i=16;i<=86;i+=3)g.box(0,.027,i*d,13.8,.026,.065,'#172e40');
    for(const side of [-1,1]){
      g.box(side*6.9,.12,d*50,.16,.29,72,gold);
      for(let i=19;i<86;i+=8){
        if(Math.abs(depthNow-i)>18)continue;
        g.tube(side*6.85,.42,i*d,.16,.13,.85,'#243244',5);
        g.ball(side*6.85,.95,i*d,.22,.22,.22,gold,6,3);
      }
    }
    const s=b.secretTrail,n=s?.n||0;
    const label=(q,txt,color=white)=>{
      const [u,w]=v.project(q.x,1.55,q.z);
      if(u<0||u>innerWidth||w<0||w>innerHeight)return;
      // At the screen edge the mini-map carries the same objective. Keep text out of the thumb controls.
      if(w>innerHeight*.68||w<63||u<48||u>innerWidth-86)return;
      c.save();c.font='700 13px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#102935';c.fillStyle=color;
      c.strokeText(txt,u,w);c.fillText(txt,u,w);c.restore();
    };
    function paw(q,filled){
      g.ring(q.x,.145,q.z,.5,.5,filled?gold:'#8cccb7',0,Math.PI*2,10);
      for(const side of [-1,0,1])g.ring(q.x+side*.45,.15,q.z+d*(.77-.13*Math.abs(side)),.19,.19,filled?white:gold,0,Math.PI*2,7);
    }
    if(depthNow<27){
      for(let i=0;i<3;i++)paw({x:i%2?.55:-.48,z:(10+2.2*i)*d},true);
      if(seen(b))label(r.gate,'?  '+title[m],gold);
    }
    for(let i=0;i<r.goals.length;i++){
      const q=r.goals[i];if(distance(q,b.p)>20)continue;
      const done=i<n,active=i===n,colour=done?'#76e5b0':active?gold:'#bad4db';
      g.ring(q.x,.114,q.z,1.92,.11,colour,0,Math.PI*2,20);
      if(m===0){paw(q,active);if(active||done)label(q,done?'✓':'Dấu '+(i+1),colour)}
      if(m===1){
        const fire=!done&&hot(b,i);
        g.tube(q.x,.10,q.z,1.33,1.2,.14,'#853a37',8);
        for(let k=-1;k<=1;k++)g.tube(q.x+k*.55,fire?.84:.22,q.z,.29,.08,fire?1.53:.32,fire?'#ff793c':'#b6e4d7',5);
        label(q,done?'✓':fire?'↑ NÓNG':'↓ QUA',colour);
      }
      if(m===2){
        const echo=r.echoes[i];
        g.ring(echo.x,.12,echo.z,1.92,.11,done?'#6e9ab4':gold,0,Math.PI*2,20);
        for(const u of [q,echo]){
          g.tube(u.x,.33,u.z,.74,.55,.66,'#77bacf',6);
          g.opacity=.28;g.ball(u.x,.52,u.z,1.6,.43,1.5,'#dff9fa',7,3);g.opacity=1;
        }
        label(q,done?'✓':symbol(2,i));label(echo,done?'·':seals[(sequence[i]+1)%3]);
      }
      if(m===3){paperLamp(g,q.x,.79,q.z,1.28,done);label(q,done?'✓':String(q.id+1),colour)}
      if(active&&s?.hold)g.ring(q.x,.16,q.z,2.11,.16,white,0,Math.PI*2*s.hold/[36,38,62,62][m],24);
    }
    if(distance(b.p,r.chest)<21){
      const z=r.chest.z;
      g.box(0,.49,z,2.1,.91,1.5,'#844529');g.box(0,s?.claimed ? .44 : 1.08,z,2.22,.33,1.65,gold);
      g.box(0,.67,z,.35,1.23,1.62,'#eab44c');
      label(r.chest,s?.claimed?(b.ground?.some(f=>f.kind==='trail')?'NHẶT VÀNG':'✓ +60'):n===r.goals.length?'MỞ RƯƠNG':'Còn '+(r.goals.length-n)+' dấu',gold);
    }
  }
  const API={routes,sign,enabled,seen,depth,keep,leave,next,tick,message,radar,render,hot};
  globalThis.SecretTrail=API;if(typeof module==='object'&&module.exports)module.exports=API;
})();