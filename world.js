
'use strict';
/* General purpose arena transport. World bounds, minimap, collision and route hints
   all derive from the same small set of courtyard and bridge rectangles. */
(() => {
  const W=6.1; // 12.2 m shared by ground collision, the deck mesh and radar.
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function rect(x,z,hx,hz){return {x,z,hx,hz}}
  const mapData=[
    [[0,0,17.7,16.9,'Sân Đá Hoa Đào'],[-39,0,16.9,17.9,'Vườn Mưa Hồng'],
     [-39,-41,18.2,16.9,'Cầu Hồ Ngọc'],[1,-41,17.9,17.9,'Miếu Xích Vân']],
    [[0,0,17.6,17.0,'Sân Cổng Than'],[42,0,17.0,16.9,'Bậc Nham Đỏ'],
     [42,42,16.9,18.4,'Cầu Dây Xích'],[42,84,17.9,17.9,'Lò Vương Ấn']],
    [[0,0,17.2,17.6,'Sân Gương Băng'],[0,-42,17.7,16.9,'Ngã Rẽ Lam Ngọc'],
     [43,-42,18.1,17.1,'Hành Lang Sương'],[43,-85,17.9,17.9,'Điện Tuyết Vương']],
    [[0,0,17.6,17.1,'Sân Trống Hội'],[-41,0,17.1,17.8,'Phố Đèn Giấy'],
     [-41,43,17.9,17.0,'Bến Kênh Sen'],[0,43,17.9,17.9,'Đài Kỳ Lân']]
  ];
  function layout(raw,shortcut){
    const zones=raw.map(([x,z,hx,hz,name],i)=>({...rect(x,z,hx,hz),name,i}));
    const links=[[0,1],[1,2],[2,3]];
    // The festival uses a ring route; its shortcut stays a genuine traversable street.
    if(shortcut)links.push([3,0]);
    const paths=links.map(([start,end])=>{
      const a=zones[start],b=zones[end];
      if(a.x!==b.x&&a.z!==b.z)throw Error('Only orthogonal bridges are supported');
      return {...rect((a.x+b.x)*.5,(a.z+b.z)*.5,Math.abs(a.x-b.x)*.5+W,Math.abs(a.z-b.z)*.5+W),start,end};
    });
    const regions=[...zones,...paths];
    const bounds={atX:Math.min(...regions.map(r=>r.x-r.hx)),atZ:Math.min(...regions.map(r=>r.z-r.hz)),
      toX:Math.max(...regions.map(r=>r.x+r.hx)),toZ:Math.max(...regions.map(r=>r.z+r.hz))};
    const dist=zones.map((_,i)=>zones.map((_,j)=>i===j?0:Infinity));
    const next=zones.map((_,i)=>zones.map((_,j)=>i===j?i:-1));
    for(const [a,b] of links){
      dist[a][b]=dist[b][a]=Math.hypot(zones[a].x-zones[b].x,zones[a].z-zones[b].z);
      next[a][b]=b;next[b][a]=a;
    }
    for(let k=0;k<4;k++)for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      if(dist[i][k]+dist[k][j]<dist[i][j]){
        dist[i][j]=dist[i][k]+dist[k][j];next[i][j]=next[i][k];
      }
    }
    return {zones,paths,regions,bounds,dist,next};
  }
  const maps=mapData.map((d,i)=>layout(d,i===3));
  const zoneFor=wave=>Math.min(3,Math.max(0,Math.floor((wave-1)/3)));
  function inside(r,x,z,m=0){return Math.abs(x-r.x)<=r.hx-m&&Math.abs(z-r.z)<=r.hz-m}
  function walkable(i,x,z,m=0){return maps[i].regions.some(r=>inside(r,x,z,m))}
  function nearZone(i,x,z){
    for(const q of maps[i].zones)if(inside(q,x,z,0))return q.i;
    return -1;
  }
  function keep(i,point,m=.39){
    const {x,z}=point,makers=maps[i].regions;
    let u=x,v=z,L=Infinity;
    for(const r of makers){
      if(inside(r,x,z,m))return point;
      const xx=clamp(x,r.x-r.hx+m,r.x+r.hx-m),zz=clamp(z,r.z-r.hz+m,r.z+r.hz-m);
      const cost=(x-xx)**2+(z-zz)**2;
      if(cost<L){L=cost;u=xx;v=zz}
    }
    point.x=u;point.z=v;return point;
  }
  // Exact interval of the segment on connected floor. Intersect its line
  // with each rectangle, then merge only intervals touching the start.
  // No sampling over gaps, no search grid or temporary paths per enemy.
  function span(tiles,a,b,m){
    const dx=b.x-a.x,dz=b.z-a.z;
    let at=0;
    for(;;){
      let furthest=at;
      for(const r of tiles){
        const x=r.x-a.x,z=r.z-a.z,w=r.hx-m,h=r.hz-m;
        let lo=0,hi=1;
        if(dx===0){if(Math.abs(x)>w+1e-8)continue}
        else{
          const left=(x-w)/dx,right=(x+w)/dx;
          lo=Math.max(lo,Math.min(left,right));hi=Math.min(hi,Math.max(left,right));
        }
        if(lo>at+1e-8||hi<=furthest)continue;
        if(dz===0){if(Math.abs(z)>h+1e-8)continue}
        else{
          const top=(z-h)/dz,bottom=(z+h)/dz;
          lo=Math.max(lo,Math.min(top,bottom));hi=Math.min(hi,Math.max(top,bottom));
        }
        if(lo>at+1e-8||hi<=furthest)continue;
        if(hi>=1-1e-8)return 1;
        furthest=hi;
      }
      if(furthest===at)return at;
      at=furthest;
    }
  }
  // Each bridge has two waypoints inside its landing areas. Join all pairs
  // with uninterrupted floor, including the festival shortcut and side path.
  const routes=[];
  function navigation(b){
    const side=globalThis.SecretTrail?.enabled(b),key=b.map*2+(side?1:0);
    if(routes[key])return routes[key];
    const board=maps[b.map],tiles=board.regions.slice(),nodes=[];
    for(const link of board.paths)for(const end of [link.start,link.end]){
      const q=board.zones[end];
      nodes.push({x:q.x+Math.sign(link.x-q.x)*(q.hx-2.2),z:q.z+Math.sign(link.z-q.z)*(q.hz-2.2)});
    }
    if(side){
      const d=SecretTrail.sign[b.map];
      tiles.push(rect(0,50*d,7,36));nodes.push({x:0,z:13.5*d});
    }
    const costs=nodes.map(a=>nodes.map(c=>span(tiles,a,c,1)===1?Math.hypot(c.x-a.x,c.z-a.z):Infinity));
    for(let k=0;k<nodes.length;k++)for(const row of costs)for(let i=0;i<row.length;i++)
      row[i]=Math.min(row[i],row[k]+costs[k][i]);
    return routes[key]={tiles,nodes,costs,goals:[]};
  }
  function reachable(b,a,t,m=0){return span(navigation(b).tiles,a,t,m)===1}
  function ground(b,o,m=.39){
    if(!globalThis.SecretTrail?.keep(b,o,m))keep(b.map,o,m);
    return o;
  }
  function onFloor(b,o,m=0){
    for(const r of navigation(b).tiles)if(inside(r,o.x,o.z,m))return true;
    return false;
  }
  // A lunge ends at the first rail instead of jumping over a void onto a
  // different island. The very same length is used by the warning and hit.
  function trim(b,a,end,m){
    const t=span(navigation(b).tiles,a,end,m);
    end.x=a.x+(end.x-a.x)*t;end.z=a.z+(end.z-a.z)*t;
    return end;
  }
  function pursue(b,e,t){
    const nav=navigation(b),{nodes,costs,tiles,goals}=nav;
    const margin=e.type==='boss'?1:.53;
    // Fast path for ordinary fighting in a courtyard.
    if(span(tiles,e,t,margin)===1)return t;
    if(span(tiles,e,t,0)===1&&Math.hypot(e.x-t.x,e.z-t.z)<=e.reach)return t;
    // Share endpoint costs across the pack, not across saves or moving goals.
    const k=margin===1?1:0;
    const q=goals[k]??={x:NaN,z:NaN,aim:{},direct:[],via:[]};
    if(q.x!==t.x||q.z!==t.z){
      q.x=q.aim.x=t.x;q.z=q.aim.z=t.z;ground(b,q.aim,margin);
      for(let i=0;i<nodes.length;i++){
        const a=nodes[i];
        q.direct[i]=span(tiles,a,q.aim,margin)===1?Math.hypot(a.x-q.aim.x,a.z-q.aim.z):Infinity;
      }
      for(let i=0;i<nodes.length;i++){
        let best=Infinity;
        for(let j=0;j<nodes.length;j++)best=Math.min(best,costs[i][j]+q.direct[j]);
        q.via[i]=best;
      }
    }
    if(span(tiles,e,q.aim,margin)===1)return t;
    let score=Infinity,goal=t;
    for(let i=0;i<nodes.length;i++){
      const a=nodes[i],d=Math.hypot(a.x-e.x,a.z-e.z);
      if(d<.1||d+q.via[i]>=score-1e-7||span(tiles,e,a,margin)<1)continue;
      score=d+q.via[i];goal=a;
    }
    return goal;
  }
  function guide(i,p,targetIndex,out,forceForward=false){
    const m=maps[i], goal=m.zones[targetIndex];
    const place=nearZone(i,p.x,p.z);
    if(place===targetIndex){out.x=goal.x;out.z=goal.z;return out}
    if(place>=0){
      const q=m.zones[place],n=forceForward&&place<targetIndex?m.zones[place+1]:m.zones[m.next[place][targetIndex]];
      const dx=Math.sign(n.x-q.x),dz=Math.sign(n.z-q.z);
      // Meet the bridge centerline before crossing any courtyard edge.
      if((dx&&Math.abs(p.z-q.z)>1.3)||(dz&&Math.abs(p.x-q.x)>1.3)){
        out.x=q.x+dx*(q.hx-2.2);out.z=q.z+dz*(q.hz-2.2);
      }else{out.x=n.x;out.z=n.z}
      return out;
    }
    let best=-1,cost=Infinity;
    // Between courtyards choose the best endpoint of the bridge being crossed.
    for(const link of m.paths){
      if(!inside(link,p.x,p.z,0))continue;
      for(const node of [link.start,link.end]){
        const q=m.zones[node],c=Math.hypot(p.x-q.x,p.z-q.z)+m.dist[node][targetIndex];
        // A forced-forward rally gently follows the stated story order; the player
        // remains free to explore the festival shortcut by moving manually.
        if(forceForward&&link.start===3&&link.end===0&&node===3&&targetIndex!==3)continue;
        if(c<cost){cost=c;best=node}
      }
    }
    const q=best<0?goal:m.zones[best];out.x=q.x;out.z=q.z;return out;
  }
  // Do not point back to an empty courtyard after its occupants have
  // followed Mướp out of it. The live marks already show where they are.
  function following(b){
    if(b.collecting||b.training||b.rally||!b.enemies?.length)return null;
    const q=maps[b.map].zones[b.routeZone];
    for(const e of b.enemies){
      if(e.hp<=0||inside(q,e.x,e.z)||b.wave===10&&e.type!=='boss')continue;
      if(e.type==='boss'||(e.x-b.p.x)**2+(e.z-b.p.z)**2<14*14)return e;
    }
    return null;
  }
  const ui=()=>globalThis.document?.querySelector('#hud');
  let panel,cv,c,heading,flag,drawnFor=null,drawAt=-Infinity,drawnZone=-1,drawnRally=false,prevText='',bg,scale=1,dx=0,dz=0;
  function make(){
    if(panel)return !!c;
    const host=ui();
    if(!host)return false;
    const el=tag=>document.createElement(tag);
    panel=el('section');panel.id='routeRadar';panel.setAttribute('aria-label','Bản đồ nhỏ');
    heading=el('strong');heading.textContent='Bản đồ';
    cv=el('canvas');cv.width=160;cv.height=114;cv.setAttribute('aria-hidden','true');
    flag=el('span');flag.id='routeRadarGoal';
    panel.append(heading,cv,flag);host.appendChild(panel);
    c=cv.getContext('2d',{alpha:false});
    bg=el('canvas');bg.width=cv.width;bg.height=cv.height;return !!c;
  }
  let priorSide=false;
  const radarWaypoint={x:0,z:0};
  function baseMap(i,side){
    const b={...maps[i].bounds},g=bg.getContext('2d');
    if(side){if(SecretTrail.sign[i]>0)b.toZ=87;else b.atZ=-87}
    scale=Math.min((cv.width-14)/(b.toX-b.atX),(cv.height-13)/(b.toZ-b.atZ));
    dx=(cv.width-(b.toX-b.atX)*scale)/2-b.atX*scale;
    dz=(cv.height-(b.toZ-b.atZ)*scale)/2-b.atZ*scale;
    const backdrop=g.createLinearGradient(0,0,0,cv.height);
    backdrop.addColorStop(0,['#153947','#41262e','#1a3854','#201f45'][i]);
    backdrop.addColorStop(1,['#225458','#632e33','#1f566f','#3b254a'][i]);
    g.fillStyle=backdrop;g.fillRect(0,0,cv.width,cv.height);
    for(const r of [...maps[i].paths,...maps[i].zones]){
      const x=(r.x-r.hx)*scale+dx,z=(r.z-r.hz)*scale+dz,w=r.hx*2*scale,h=r.hz*2*scale;
      if(!r.name){g.fillStyle='#e4b270';g.fillRect(x,z,w,h);continue}
      g.fillStyle=['#39695e','#865146','#40658c','#6c4e81'][i];
      g.beginPath();
      if(g.roundRect)g.roundRect(x,z,w,h,3.8);else g.rect(x,z,w,h);
      g.fill();g.strokeStyle='#d4b272';g.lineWidth=1.12;g.stroke();
    }
    g.fillStyle='#ffda87';g.beginPath();g.moveTo(10,4);g.lineTo(14,14);g.lineTo(10,12);g.lineTo(6,14);g.closePath();g.fill();
    g.font='bold 10px sans-serif';g.fillText('B',6.5,24);
  }
  function paint(b){
    if(!b||b.routeVersion!==1){if(panel&&!panel.hidden)panel.hidden=true;drawnFor=null;return}
    if(!make())return;
    if(panel.hidden)panel.hidden=false;
    const current=b===drawnFor,stamp=b.time+(b.lootTicks||0)/60;
    if(current&&drawnZone===b.routeZone&&drawnRally===b.rally&&stamp-drawAt<.105)return;
    const side=!!globalThis.SecretTrail?.seen(b)||!!b.ground?.some(f=>f.kind==='trail');
    if(!current||priorSide!==side){drawnFor=b;priorSide=side;baseMap(b.map,side)}
    drawAt=stamp;drawnZone=b.routeZone;drawnRally=b.rally;
    c.drawImage(bg,0,0);
    const data=maps[b.map],zone=data.zones[b.routeZone];
    const x=n=>n*scale+dx,z=n=>n*scale+dz;
    // Only the next leg is drawn; follow the same bridge waypoints as the escort controls.
    const inSide=side&&SecretTrail.depth(b)>=16,chasing=following(b);
    if(nearZone(b.map,b.p.x,b.p.z)!==b.routeZone&&!inSide&&!b.collecting&&!chasing){
      const p=b.p,wp=guide(b.map,p,b.routeZone,radarWaypoint,false);
      c.save();
      c.beginPath();c.moveTo(x(p.x),z(p.z));c.lineTo(x(wp.x),z(wp.z));
      c.strokeStyle='#111b24';c.lineWidth=4.4;c.stroke();
      c.setLineDash([3.8,2.8]);c.strokeStyle='#ffda88';c.lineWidth=2;c.stroke();
      c.setLineDash([]);c.beginPath();c.arc(x(wp.x),z(wp.z),2,0,Math.PI*2);
      c.fillStyle='#ffda88';c.fill();c.restore();
    }
    if(b.p.scout>0&&b.wave>=4&&!b.secretTrail?.claimed){
      const q=SecretTrail.next(b);
      c.fillStyle='#fff567';c.fillRect(x(q.x)-3,z(q.z)-3,6,6);
    }
    for(const v of data.zones){
      const xx=x(v.x),zz=z(v.z);
      c.beginPath();c.arc(xx,zz,v.i===b.routeZone?3.2:2,0,Math.PI*2);
      c.fillStyle=(b.routeVisited&(1<<v.i))?'#9fa19a':'#5e6968';c.fill();
    }
    if(side)SecretTrail.radar(b,c,x,z,scale);
    if(b.variant)for(const q of b.wave===10?(b.variant==='lantern'?b.lamps:[]):b.objectives){
      const xx=x(q.x),zz=z(q.z);
      c.save();c.translate(xx,zz);c.rotate(Math.PI/4);
      c.fillStyle='#231721';c.fillRect(-5,-5,10,10);
      c.fillStyle=q.done?'#66ebba':q.lit===false?'#be7bff':'#ffdf53';c.fillRect(-3.75,-3.75,7.5,7.5);c.restore();
    }
    const marks=b.rally?[]:b.enemies;
    for(let i=0;i<Math.min(marks.length,14);i++){
      const foe=marks[i];if(foe.hp<=0)continue;
      const big=foe.type==='boss',u=x(foe.x),v=z(foe.z);
      if(big){
        c.beginPath();c.moveTo(u-5,v-4.5);c.lineTo(u-2,v-2);c.lineTo(u,v-5.6);c.lineTo(u+2,v-2);
        c.lineTo(u+5,v-4.5);c.lineTo(u+3.8,v+3.8);c.lineTo(u-3.8,v+3.8);c.closePath();
        c.lineWidth=2;c.strokeStyle='#461e28';c.stroke();c.fillStyle='#ff805e';c.fill();
      }else{
        c.fillStyle='#462131';c.fillRect(u-2.4,v-2.4,4.8,4.8);c.fillStyle='#ff8a79';c.fillRect(u-1.7,v-1.7,3.4,3.4);
      }
    }
    if(b.dark&&b.map===3)for(const lamp of b.lamps){
      c.fillStyle='#ffed9a';c.fillRect(x(lamp.x)-1.6,z(lamp.z)-1.6,3.2,3.2);
    }
    if(!b.collecting){
      const focus=chasing||zone;
      c.strokeStyle='#f7ce79';c.lineWidth=1.1;c.beginPath();
      c.moveTo(x(focus.x),z(focus.z)-4.2);c.lineTo(x(focus.x)+4.2,z(focus.z));
      c.lineTo(x(focus.x),z(focus.z)+4.2);c.lineTo(x(focus.x)-4.2,z(focus.z));c.closePath();c.stroke();
    }
    for(const f of b.ground||[]){
      const big=f.kind==='boss';
      c.beginPath();c.arc(x(f.x),z(f.z),big?4.1:2.65,0,Math.PI*2);
      c.fillStyle=big?'#fff496':'#ffce35';c.fill();c.strokeStyle='#4b240c';c.lineWidth=1.35;c.stroke();
    }
    const p=b.p;
    c.save();c.translate(x(p.x),z(p.z));c.rotate(Math.PI-p.yaw);
    c.beginPath();c.moveTo(0,-7.8);c.lineTo(5.5,5.4);c.lineTo(0,3.3);c.lineTo(-5.5,5.4);c.closePath();
    c.lineJoin='round';c.strokeStyle='#0d1b30';c.lineWidth=3.2;c.stroke();c.fillStyle='#8bffed';c.fill();
    c.strokeStyle='#fff9d7';c.lineWidth=1;c.stroke();c.restore();
    const meters=b.rally?' · '+Math.ceil(Math.hypot(p.x-zone.x,p.z-zone.z))+' m':'';
    const title=b.collecting?'Chấm vàng · Đồ rơi':chasing&&chasing.type==='boss'?
      'Trùm · '+Math.ceil(Math.hypot(p.x-chasing.x,p.z-chasing.z))+' m':side&&SecretTrail.depth(b)>=17?(b.secretTrail?.claimed?'Đã mở rương':'Lối phụ · '+(b.secretTrail?.n||0)+'/'+SecretTrail.routes[b.map].goals.length):chasing?'Địch đuổi theo':(nearZone(b.map,p.x,p.z)!==b.routeZone?'Đến ':'')+zone.name+meters;
    if(prevText!==title){flag.textContent=title;prevText=title}
  }
  const api={maps,zoneFor,inside,walkable,nearZone,keep,guide,ground,onFloor,reachable,trim,pursue,following,paint};
  globalThis.WorldRoute=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})();
