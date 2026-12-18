
'use strict';
/* General purpose arena transport. World bounds, minimap, collision and route hints
   all derive from the same small set of courtyard and bridge rectangles. */
(() => {
  const W=3.65;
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
    g.fillStyle='#224558';g.fillRect(0,0,cv.width,cv.height);
    for(const r of [...maps[i].paths,...maps[i].zones]){
      const x=(r.x-r.hx)*scale+dx,z=(r.z-r.hz)*scale+dz,w=r.hx*2*scale,h=r.hz*2*scale;
      g.fillStyle=r.name?['#427a65','#8c5645','#487699','#72527f'][i]:'#d2a162';
      g.fillRect(x,z,w,h);
      if(r.name){g.strokeStyle='#b2966a';g.lineWidth=.7;g.strokeRect(x+.3,z+.3,w-.6,h-.6)}
    }
    g.font='8px sans-serif';g.fillStyle='#f4daa6';g.fillText('B',4,11);
  }
  function paint(b){
    if(!b||b.routeVersion!==1){if(panel&&!panel.hidden)panel.hidden=true;drawnFor=null;return}
    if(!make())return;
    if(panel.hidden)panel.hidden=false;
    const current=b===drawnFor;
    if(current&&drawnZone===b.routeZone&&drawnRally===b.rally&&b.time-drawAt<.105)return;
    const side=!!globalThis.SecretTrail?.seen(b);
    if(!current||priorSide!==side){drawnFor=b;priorSide=side;baseMap(b.map,side)}
    drawAt=b.time;drawnZone=b.routeZone;drawnRally=b.rally;
    c.drawImage(bg,0,0);
    const data=maps[b.map],zone=data.zones[b.routeZone];
    const x=n=>n*scale+dx,z=n=>n*scale+dz;
    // Only the next leg is drawn; follow the same bridge waypoints as the escort controls.
    const inSide=side&&SecretTrail.depth(b)>=16;
    if(nearZone(b.map,b.p.x,b.p.z)!==b.routeZone&&!inSide){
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
      const size=foe.type==='boss'?4.8:2.7;
      c.fillStyle=foe.type==='boss'?'#ff7768':'#d57270';c.fillRect(x(foe.x)-size*.5,z(foe.z)-size*.5,size,size);
    }
    if(b.dark&&b.map===3)for(const lamp of b.lamps){
      c.fillStyle='#ffed9a';c.fillRect(x(lamp.x)-1.6,z(lamp.z)-1.6,3.2,3.2);
    }
    c.strokeStyle='#f7ce79';c.lineWidth=1.1;c.beginPath();
    c.moveTo(x(zone.x),z(zone.z)-4.2);c.lineTo(x(zone.x)+4.2,z(zone.z));
    c.lineTo(x(zone.x),z(zone.z)+4.2);c.lineTo(x(zone.x)-4.2,z(zone.z));c.closePath();c.stroke();
    const p=b.p;
    c.save();c.translate(x(p.x),z(p.z));c.rotate(Math.PI-p.yaw);
    c.beginPath();c.moveTo(0,-4.7);c.lineTo(3.2,3.4);c.lineTo(0,2);c.lineTo(-3.2,3.4);c.closePath();
    c.strokeStyle='#132324';c.lineWidth=1.25;c.stroke();c.fillStyle='#96ffdf';c.fill();c.restore();
    const meters=b.rally?' · '+Math.ceil(Math.hypot(p.x-zone.x,p.z-zone.z))+' m':'';
    const title=side&&SecretTrail.depth(b)>=17?(b.secretTrail?.claimed?'Đã nhận rương':'Lối phụ · '+(b.secretTrail?.n||0)+'/'+SecretTrail.routes[b.map].goals.length):(nearZone(b.map,p.x,p.z)!==b.routeZone?'Đến ':'')+zone.name+meters;
    if(prevText!==title){flag.textContent=title;prevText=title}
  }
  const api={maps,zoneFor,inside,walkable,nearZone,keep,guide,paint};
  globalThis.WorldRoute=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})();
