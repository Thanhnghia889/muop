'use strict';
(() => {
  const tau=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v));
  // Read the catalog at render time: this file loads before combat.js.
  const colors={storm:['#be82ff','#f6e6ff'],ice:['#45bafa','#ddffff'],fire:['#fa6335','#ffe17b'],meteor:['#ff9b32','#fff4b1'],mirror:['#ffc24a','#fffbd0'],bloom:['#38cca0','#e1ffc1'],gale:['#25cfcd','#e5fffd']};
  const styles=Object.fromEntries('storm ice fire gale meteor mirror bloom moon fork rail nova execute fracture shard venom push ambush veil siphon snare echo fan mine lotus hunt frost spark crescent bane charge lance orbit brand roar rescue twin altar crush tide shield clap focus cross back beacon bladefall snow oath silk comet'.split(' ').map(k=>[k,k]));
  const lines=new Set(['rail','lance','frost','comet']);
  const targets=new Set(['execute','venom','ambush','hunt','charge','focus','back','twin','beacon','silk']);
  const fields=new Set(['mine','lotus','altar','orbit','brand','echo']);
  function segment(g,x,y,z,X,Y,Z,w,c){
    const dx=X-x,dy=Y-y,dz=Z-z,h=Math.hypot(dx,dz),len=Math.hypot(h,dy);
    if(len<.001)return;
    g.push(x,y,z,-Math.atan2(dy,h),Math.atan2(dx,dz));g.box(0,0,len*.5,w,w,len,c);g.pop();
  }
  function diamond(g,x,y,z,s,c,l){
    g.tri([x-s,y,z],[x,y+s*1.6,z],[x+s,y,z],c);
    g.tri([x-s,y,z],[x+s,y,z],[x,y-s,z],l);
    g.tri([x,y+s*1.6,z],[x,y,z+s],[x+s,y,z],l);
  }
  function blade(g,x,y,z,h,w,c,l){
    const point=[x,y,z],peak=[x,y+h,z+.11],left=[x-w,y+h,z],right=[x+w,y+h,z];
    g.tri(left,peak,point,c);g.tri(right,peak,point,l);
    g.tri([x-w*.66,y+h*.72,z+.05],[x+w*.66,y+h*.72,z+.05],peak,l);
    glint(g,x,y+h,z+.085,w*.81,l,c);
    g.box(x,y+h+.04,z,w*3,.07,.1,l);g.box(x,y+h+.17,z,.07,.22,.09,c);
  }
  // Two continuous edges and a white filament. A line has the same endpoints
  // as the hit record, even when the strike is almost vertical on the screen.
  function bolt(g,x,y,z,X,Y,Z,w,c,l,phase){
    const dx=X-x,dy=Y-y,dz=Z-z,len=Math.hypot(dx,dz),up=Math.abs(dy)>len;
    const nx=up?1:len>.001?dz/len:1,nz=up?.18:len>.001?-dx/len:0;
    const amp=up?.24:Math.min(.29,.09+len*.055),base=g.opacity;
    const edge=g.color(c),core=g.color(l);
    let px=x,py=y,pz=z,pw=w*.18;
    for(let j=1;j<=6;j++){
      const f=j/6,d=j===6?0:(j%2?1:-1)*amp*(.7+.33*Math.sin(j*2.11+phase));
      const ax=x+dx*f+nx*d,ay=y+dy*f,az=z+dz*f+nz*d;
      const size=w*(j===6?.05:1.05-.33*f);
      for(let s=-1;s<=1;s+=2){
        const vx=s*nx,vz=s*nz,vy=up?0:s*.52;
        g.opacity=base*.72;g.point(px+vx*pw,py+vy*pw,pz+vz*pw,edge);g.opacity=base;g.point(px,py,pz,core);g.point(ax,ay,az,core);
        g.opacity=base*.72;g.point(px+vx*pw,py+vy*pw,pz+vz*pw,edge);g.point(ax+vx*size,ay+vy*size,az+vz*size,edge);
        g.opacity=base;g.point(ax,ay,az,core);
      }
      px=ax;py=ay;pz=az;pw=size;
    }
  }
  // A pointed split glint in place of box particles. Nothing persists after
  // the original effect has expired and no source of randomness is consumed.
  function glint(g,x,y,z,r,core,edge){
    const A=g.color(core),B=g.color(edge);
    for(let k=0;k<4;k++){
      const dx=k===0?r:k===2?-r:0,dy=k===1?r*1.22:k===3?-r*1.22:0;
      g.point(x+dx,y+dy,z,B);g.point(x-.178*dy,y+.178*dx,z,A);g.point(x+.178*dy,y-.178*dx,z,A);
    }
  }
  function rim(g,r,c,opacity=.25,start=0,end=tau){
    const a=g.opacity;g.opacity=a*opacity;g.ring(0,.025,0,r,.045,c,start,end,28);g.opacity=a;
  }
  function petals(g,r,h,n,c,l,turn){
    for(let j=0;j<n;j++){
      g.push(0,0,0,0,turn+j*tau/n);
      g.tri([0,.06,r*.12],[-r*.17,h*.6,r*.54],[0,h,r],c);
      g.tri([0,.06,r*.12],[0,h,r],[r*.17,h*.6,r*.54],l);g.pop();
    }
  }
  function flame(g,x,z,h,w,c,l,lean){
    const tip=[x+lean,h,z+.061],left=[x-w,.08,z],right=[x+w,.08,z],heart=[x,.111,z+.13];
    const mid=[x+lean*.31,h*.56,z+.116],curl=[x-w*.64+lean*.25,h*.59,z];
    g.tri(left,curl,tip,c);g.tri(left,mid,tip,c);g.tri(mid,right,tip,c);
    g.tri(left,heart,mid,l);g.tri(heart,right,mid,l);
  }
  function local(e,h,yaw){
    const x=h.x-e.x,z=h.z-e.z,s=Math.sin(yaw),c=Math.cos(yaw);
    return [x*c-z*s,x*s+z*c];
  }
  function contact(g,x,z,u,c,l,quiet){
    const d=.19+.27*(1-(1-u)**2);
    g.ring(x,.075,z,d,.052,l,0,tau,10);
    if(!quiet)for(let j=0;j<3;j++){
      const a=j*tau/3+u*.75;
      glint(g,x+Math.sin(a)*d,.19+.36*Math.sin(Math.PI*u),z+Math.cos(a)*d,.151*(1-u)+.036,l,c);
    }
  }
  // Opaque model and the same brass paw stamped on the hotbar icon.
  function paw(g,x,y,z,s,c){
    g.push(x,y,z,-.58,0,0,s);
    g.ball(0,-.08,0,.146,.114,.044,c,6,3);
    for(let j=0;j<4;j++){
      const inner=j===1||j===2;
      g.ball((inner?.075:.201)*(j<2?-1:1),inner?.125:.053,-.012,.056,.075,.034,c,5,3);
    }
    g.pop();
  }
  function chargeBody(g,f,t,quiet,a){
    const time=f.fuse?clamp((f.wait-(quiet?0:a))/f.fuse):1;
    const land=quiet||!f.fuse?1:clamp((1-time)*6);
    const bounce=.42*(1-land)**2+.11*Math.sin(land*Math.PI);
    const size=1+(quiet?0:.06*Math.sin(Math.PI*land)+.09*(1-time)**5);
    const brass='#ffab38',ink='#341b38',light='#fff3a0',hot='#ff6426';
    g.push(f.x,.068,f.z,0,-Math.PI/6);
    // The border never moves. In reduced mode the fuse advances in three steps.
    const remain=quiet?Math.ceil(time*3)/3:time;
    g.ring(0,.01,0,f.r,.145,ink,0,tau,40);
    g.ring(0,.022,0,f.r-.046,.064,brass,0,tau,40);
    if(f.fuse&&remain>0)g.ring(0,.031,0,f.r-.15,.172,remain<=.334?light:'#ffce54',Math.PI,Math.PI+tau*remain,36);
    for(let j=0;j<4;j++){
      g.push(0,.04,0,0,j*tau/4);
      g.tri([-.13,0,f.r-.08],[.13,0,f.r-.08],[0,0,f.r-.47],light);g.pop();
    }
    g.ring(0,.018,0,.68,.68,'#54263c',0,tau,14);
    g.push(0,bounce,0,0,0,0,size);
    g.ball(0,.57,0,.625,.58,.625,ink,12,8);
    g.tube(0,.41,0,.605,.64,.103,'#c9502d',12);
    g.tube(0,.455,0,.644,.651,.047,brass,12);
    g.tube(0,.267,0,.52,.552,.05,brass,12);
    g.ball(-.23,.987,.333,.155,.056,.115,'#ad71d3',7,3);
    g.tube(0,1.132,0,.234,.213,.19,'#752036',10);
    g.tube(0,1.21,0,.249,.24,.073,brass,10);
    g.tube(0,1.25,0,.124,.124,.027,ink,8);
    paw(g,0,.884,.537,1.39,light);
    const dx=.13+.31*remain,dy=1.375+.23*remain;
    segment(g,0,1.24,0,.082,dy,-.023,.083,'#a85f2b');
    segment(g,.082,dy,-.023,dx,dy+.07,-.032,.064,brass);
    const glow=quiet?.107:.124+.025*Math.cos(t*14);
    diamond(g,dx,dy+.07,0,glow*1.4,hot,brass);
    diamond(g,dx,dy+.07,.065,glow*.84,'#fffbd2',light);
    if(!quiet)for(let i=0;i<3;i++){
      const turn=t*2.7+i*tau/3,rx=Math.cos(turn),ry=Math.sin(turn);
      segment(g,dx+rx*.13,dy+.07+ry*.13,0,dx+rx*.27,dy+.07+ry*.27,0,.032,light);
    }
    g.pop();g.pop();
  }
  function blast(g,r,u,quiet,place){
    const base=g.opacity,power=1-(1-u)**3,heat='#ff6425',light='#fff8a1',gold='#ffbc32';
    if(place){
      if(!quiet){
        // Lugs fold onto the brass collar as the mine touches down.
        for(let j=0;j<3;j++){
          const a=j*tau/3+power*1.25,dist=.69+.69*(1-power);
          ribbon(g,dist,a,a+1.41,.118,.23+.51*(1-power),-.14,light,heat,7,-.14);
          glint(g,Math.sin(a)*dist,.3+.44*(1-power),Math.cos(a)*dist,.14*Math.sin(Math.PI*u),light,gold);
        }
      }
      for(let j=0;j<4;j++){
        g.push(0,.12+.35*(1-power),0,0,j*tau/4);
        const d=.81+.68*(1-power);
        g.tri([-.22,.22,d],[.22,.22,d],[0,0,d-.17],gold);
        g.ring(0,0,0,d+.14,.072,light,-.44,.44,6);g.pop();
      }
      return;
    }
    const rise=Math.sin(Math.PI*u),d=r*(.21+.79*power);
    g.pool(0,.063,0,r,r,'#ca263a',base*.63,24);
    g.opacity=base*.91;
    g.ring(0,.082,0,r,.106,'#c6461e',0,tau,32);
    g.ring(0,.09,0,d,.32+.2*(1-u),heat,0,tau,32);
    g.ring(0,.095,0,d,.095+.18*(1-u),light,0,tau,32);
    g.opacity=base;
    const count=quiet?5:9;
    for(let j=0;j<count;j++){
      const h=(j%2?.78:1.25)*(.57+.8*rise),span=r*(.31+power*(j%2?.4:.63));
      g.push(0,0,0,0,j*tau/count+.23);
      g.tri([-.42,.12,.18],[0,h*.64,span],[.42,.1,.18],heat);
      if(!quiet){
        const arc=.35+.8*Math.sin(Math.PI*u),rr=span*.87;
        g.tri([-.25,.18,rr*.53],[.06,arc*(j%2?1.28:.85),rr],[.34,.18,rr*.63],gold);
        g.tri([-.09,.21,rr*.51],[.06,arc*.71,rr],[.14,.21,rr*.61],light);
      }
      g.tri([-.13,.19,.21],[0,h*.58,span*.76],[.14,.19,.21],light);
      if(!quiet){
        diamond(g,0,.27+(j%3*.34+.91)*rise,span,.095*(1-u)+.047,gold,light);
        if(j%2===0){
          g.opacity=base*.41*rise;
          g.ball(0,.26+u*.91,span*.6,.23+.31*u,.32+.38*u,.31+.28*u,'#994038',7,4);
          g.opacity=base;
        }
      }
      g.pop();
    }
    g.push(0,.1,0,0,-Math.PI/6);
    const core=.3+.55*(1-u);
    g.ball(0,.39,0,core,core*.91,core,'#ff9831',8,5);
    if(!quiet){
      g.ball(0,.78+rise*.78,.17,.78-.16*u,.75-.16*u,.28,'#b83624',10,5);
      paw(g,0,1+rise*.78,.43,2.32-.53*u,light);
    }
    g.pop();
  }
  // A tapered, two-tone strip. Colour is interpolated across the blade by
  // the existing mesh shader. No new textures, canvas layers or draw calls.
  function ribbon(g,r,start,end,width,y,lift,edge,body,steps,twist=0){
    const pale=g.color(edge),dark=g.color(body),delta=(end-start)/steps;
    let x0=0,z0=0,X0=0,Z0=0,h0=0;
    for(let j=0;j<=steps;j++){
      const f=j/steps,a=start+j*delta,s=Math.sin(a),c=Math.cos(a);
      const w=width*Math.sin(f*Math.PI)**.72,dist=r+twist*(f-1),h=y+lift*f;
      const x=dist*s,z=dist*c,X=(dist-w)*s,Z=(dist-w)*c;
      if(j){
        g.point(x0,h0,z0,dark);g.point(X0,h0+.036,Z0,pale);g.point(x,h,z,dark);
        g.point(x,h,z,dark);g.point(X0,h0+.036,Z0,pale);g.point(X,h+.036,Z,pale);
      }
      x0=x;z0=z;X0=X;Z0=Z;h0=h;
    }
  }
  function claw(g,r,u,quiet,rear){
    const start=rear?Math.PI*.5:-Math.PI*.5,trail=quiet?.15:clamp((u-.28)/.73);
    rim(g,r,'#0d7c9e',.56,start,start+Math.PI);
    const n=rear?1:3;
    for(let j=0;j<n;j++){
      const swipe=quiet?1:clamp((u-.038*j)*2.33),ease=1-(1-swipe)**3;
      const head=start+.19+(Math.PI-.19)*ease,tail=start+(head-start)*trail*trail;
      const d=r*(.991-.163*j),y=.12+.083*j,main=rear||j===0;
      const width=(rear?.95:main?.675:.356)*(1-.38*trail),lift=(rear?-.48:.37)+.24*j;
      const height=y+(rear?.62:.04),turn=rear?.88:.61-.11*j;
      ribbon(g,d,tail,head,width,height,lift,'#0eb8ca','#123c91',quiet?10:20,turn);
      ribbon(g,d-.073,tail+.021,head,width*.64,height+.041,lift,'#68fff6','#039fcd',quiet?9:18,turn);
      ribbon(g,d-.087,tail+.075,head,width*.23,height+.09,lift,'#ffffff','#b5fffc',quiet?8:15,turn);
      if(quiet)continue;
      for(let k=0;k<(main?3:1);k++){
        const f=.92-k*.264,a=tail+(head-tail)*f,rad=d+turn*(f-1)-.126;
        glint(g,Math.sin(a)*rad,height+lift*f+.22,Math.cos(a)*rad,(.254-.052*k)*(1-.6*u),'#ffffff','#68fff5');
      }
    }
  }
  function prism(g,w,h,lean){
    const peak=[0,h,lean],foot=[0,.035,-.15],left=[-w,.1,.03],right=[w,.1,.03],mid=[0,.21,w];
    const shoulder=[-w*.51,h*.69,lean*.74],cap=[.21*w,h*.79,lean*.84+.05];
    g.tri(left,shoulder,peak,'#0c5fc2');g.tri(shoulder,cap,peak,'#e5ffff');
    g.tri(left,mid,shoulder,'#2477e0');g.tri(mid,cap,shoulder,'#39cffd');
    g.tri(left,foot,peak,'#105dbe');g.tri(foot,right,peak,'#21aeea');
    g.tri(right,mid,peak,'#b9ffff');g.tri(mid,left,peak,'#3edfff');
    g.tri([0,.16,w+.01],[w*.28,.18,w*.8],[0,h*.91,lean*.91],'#f5ffff');
    g.tri([0,.155,w+.024],[w*.65,.09,.104],[0,h*.41,lean*.42+.162],'#92f8ff');
  }
  function ionMark(g,x,z,u,quiet){
    const d=.49+.38*(1-(1-u)**3),a=g.opacity;
    g.opacity=a*.68;g.pool(x,.092,z,d*1.65,d*1.65,'#691bce',g.opacity,10);
    g.opacity=a;g.ring(x,.094,z,d,.09,'#7523ce',0,tau,8);
    g.ring(x,.112,z,d*.89,.044,'#f0ceff',0,tau,8);
    g.tri([x-.33,.134,z+.09],[x+.052,.134,z+.096],[x+.39,.134,z-.61],'#ffc1ff');
    g.tri([x+.33,.134,z-.076],[x-.061,.134,z-.091],[x-.32,.134,z+.65],'#f9e8ff');
    if(!quiet)for(let j=0;j<3;j++){
      const b=j*tau/3+.55,s=Math.sin(b),c=Math.cos(b);
      g.tri([x,.15,z],[x+s*d-c*.18,.11,z+c*d+s*.18],[x+s*(d+.51),.12,z+c*(d+.51)],'#a23aff');
    }
  }
  // Facets bend into a flame rather than ending as a flat triangular fan.
  function flower(g,r,u,quiet,fire){
    const ease=1-(1-u)**3,swell=Math.sin(Math.PI*u),n=fire?(quiet?5:8):6,steps=quiet?4:7;
    const tip=fire?r*(.47+.5*ease):r*(.81-.34*ease),core=r*.17;
    const edge=g.color(fire?'#d32411':'#087d72'),lit=g.color(fire?'#ff9c17':'#45df9a'),heart=g.color(fire?'#fff5a9':'#eaffba');
    for(let j=0;j<n;j++){
      g.push(0,.09,0,0,j*tau/n+.24*u);
      const h=fire?(j%2?.96:1.28)*(.45+swell):.26+ease*1.56;
      let L=0,R=0,M=0,Y=.15,H=.15,Z=core;
      for(let i=1;i<=steps;i++){
        const f=i/steps,fold=Math.sin(f*Math.PI),z=core+(tip-core)*f;
        const m=fire?(.45+.29*u)*Math.sin(f*5.4)*f:0,w=tip*(fire?.123:.189)*fold**.71;
        const y=.15+h*f*f,mid=y+.19*fold,left=m-w,right=m+w;
        g.point(L,Y,Z,edge);g.point(M,H,Z,heart);g.point(left,y,z,edge);
        g.point(left,y,z,edge);g.point(M,H,Z,heart);g.point(m,mid,z,heart);
        g.point(R,Y,Z,lit);g.point(right,y,z,lit);g.point(M,H,Z,heart);
        g.point(right,y,z,lit);g.point(m,mid,z,heart);g.point(M,H,Z,heart);
        L=left;R=right;M=m;Y=y;H=mid;Z=z;
      }
      if(!quiet){
        diamond(g,M,Y+.14,tip-.16,.11*swell+.03,fire?'#ff7e25':'#22b895',fire?'#fff799':'#e5ffc5');
        ribbon(g,tip*.83,-.33,.27,.11,.18,.15,fire?'#ffda72':'#adffdc',fire?'#ef481a':'#0a978c',5,.19);
      }
      g.pop();
    }
  }
  function crest(g,quiet,u){
    const size=quiet?.61:.54+.23*Math.sin(Math.PI*u);
    g.push(0,.44+.16*u,1.62,-.38,0,0,size);
    for(let side=-1;side<=1;side+=2){
      const ear=[side*.65,.69,0],rim=[side*.64,-.2,0],bottom=[0,-.84,.02];
      g.tri([0,.45,.06],ear,rim,'#874213');g.tri([0,.45,.06],rim,bottom,'#9f5318');
      g.tri([0,.37,.09],[side*.56,.55,.04],[side*.54,-.18,.06],'#ffcf3c');
      g.tri([0,.37,.09],[side*.54,-.18,.06],[0,-.69,.08],'#ec8a1d');
      g.tri([0,.27,.12],[side*.41,.38,.09],[side*.4,-.16,.1],'#ae4118');
      g.tri([0,.27,.12],[side*.4,-.16,.1],[0,-.49,.13],'#c9600c');
    }
    g.push(0,0,.14,.58);paw(g,0,0,0,1.21,'#fff5a7');g.pop();g.pop();
  }
  function piercingArrow(g,e,u,r,quiet,rest){
    const a=g.opacity,unit=clamp(u/.68),flight=1-(1-unit)**2;
    const tip=quiet?r*.78:1.46+(r-1.46)*flight;
    const tail=Math.max(.04,tip-1.74),start=Math.max(0,tail-2.12);
    const y=quiet?.86:1.04-.37*flight;
    // Damage resolves immediately. Two faint rails show the real 2 m lane
    // from that tick; only the illustrated shaft travels along the centre.
    const far=Math.sqrt(Math.max(0,r*r-1));
    g.opacity=a*(quiet?.45:.47*(1-.62*u));
    for(let i=-1;i<=1;i+=2)segment(g,i*.974,.071,0,i*.974,.071,far,.042,'#ffcf76');
    g.opacity=a*.69;
    segment(g,0,.102,0,0,.102,r,.064,'#f79732');
    let side=0,height=y;
    if(rest&&u<.18&&!quiet){
      const dx=rest.x-e.x,dz=rest.z-e.z,k=1-u/.18;
      side=Math.max(-.59,Math.min(.59,dx*Math.cos(e.yaw)-dz*Math.sin(e.yaw)))*k;
      height+=k*(rest.y-.05-y);
    }
    g.opacity=a;
    segment(g,side,height,tail,0,y,tip-.27,.105,'#b65522');
    segment(g,side,height+.042,tail,0,y+.042,tip-.27,.062,'#ffe986');
    for(let i=-1;i<=1;i+=2){
      g.tri([0,y,tip],[i*.284,y-.028,tip-.691],[0,y+.132,tip-.481],i<0?'#71f2c7':'#edfff3');
      g.tri([0,y,tip],[i*.284,y-.028,tip-.691],[0,y-.083,tip-.47],'#1b9c8b');
      g.tri([side,height,tail+.44],[side+i*.17,height+.029,tail+.11],[side,height,tail],'#fff3bc');
      if(!quiet){
        g.tri([side,height,start],[side+i*.123,height,tail+.21],[side,height,tail+.34],'#ffb545');
        const wing=i*(.31+.08*Math.sin(Math.PI*u));
        g.tri([0,y,tip-.1],[wing,y+.03,tip-.61],[wing*.53,y+.09,tip-.58],'#e9ffff');
        g.tri([wing*.53,y+.09,tip-.58],[wing,y+.03,tip-.61],[wing*.93,y,tip-1.31],'#20e5cb');
        glint(g,wing*.54,y+.12,tip-.73,.087,'#fffcd5','#ffbf55');
      }
    }
  }
  function fault(g,r,ease,quiet){
    const branches=quiet?4:7,d=r*(quiet?.91:.33+.61*ease);
    rim(g,r,'#ffb65c',.43);
    for(let j=0;j<branches;j++){
      const s=j%2?1:-1,len=d*(1-(j%3)*.066);
      g.push(0,0,0,0,j*tau/branches+.102*(j%3));
      const z1=.37*len,z2=.63*len;
      // Each jagged seam grows out of the impact. All tips stay inside r.
      g.tri([-.14,.065,0],[.145,.065,0],[.216*s,.065,z1],'#371d37');
      g.tri([.239*s,.064,z1-.22],[.082*s,.064,z1],[-.18*s,.064,z2],'#381832');
      g.tri([-.237*s,.063,z2],[.003,.063,z2-.23],[.13*s,.063,len],'#36182f');
      segment(g,0,.08,.06,.164*s,.08,z1,.071,'#ffdd7b');
      segment(g,.164*s,.081,z1,-.117*s,.081,z2,.056,'#ff9b2f');
      segment(g,-.117*s,.08,z2,.13*s,.08,len,.04,'#fff3b9');
      if(!quiet){
        g.tri([.105*s,.091,z1],[.205*s,.091,z1-.048],[.537*s,.091,len*.55],'#ffc44e');
        g.tri([-.09*s,.085,z2],[.021*s,.085,z2+.056],[-.53*s,.085,len*.75],'#fff2a9');
      }
      g.pop();
    }
  }
  // Each mark occupies the actual contact, never a randomly chosen enemy. The
  // lightest renderer keeps the same silhouette but omits all travel sparks.
  function strikeSeal(g,x,z,key,u,c,l,quiet,yaw){
    const pulse=Math.sin(Math.PI*u),r=.34+.27*pulse;
    const shatter=key==='fracture'||key==='crush'||key==='shard',slash=key==='twin'||key==='back'||key==='ambush'||key==='execute';
    g.push(x,.14,z,0,-yaw-Math.PI/6);
    if(slash){
      g.push(0,.69,0,-.59,0,key==='back'?-1.01:.71);
      g.tri([0,-r*1.43,0],[-.115,0,0],[0,r*1.54,0],c);
      g.tri([0,-r*1.43,0],[.107,.11,0],[0,r*1.54,0],l);g.pop();
    }else if(shatter){
      for(let j=0;j<3;j++){
        const a=j*tau/3+u*.4;
        diamond(g,r*Math.sin(a),.55*pulse+.1,r*Math.cos(a),.133,c,l);
      }
    }else{
      const y=.69+.22*pulse;
      glint(g,0,y,0,quiet?.22:.12+.29*pulse,l,c);
      if(!quiet){
        glint(g,-.31,.28+y,0,.11,l,c);glint(g,.35,y-.168,0,.075,c,l);
      }
    }
    g.pop();
  }
  const ownHit=new Set(['storm','clap','fork','nova','mirror','moon','crescent','fan','cross','mine']);
  function render(g,e,k,quiet,palette,rest){
    const key=e?.skill;if(!styles[key])return false;
    const [c,l]=palette||colors[globalThis.TamGioi?.arts?.[key]?.pose||e.type]||colors.gale;
    const u=quiet?.42:clamp(k),ease=1-(1-u)**3,swell=Math.sin(Math.PI*u),r=Math.max(.1,e.r||1);
    const yaw=key==='cross'&&!e.aimed?0:(e.yaw||0),hits=e.hits||[],n=quiet?4:7,alpha=g.opacity;
    g.push(e.x,.05,e.z,0,yaw);
    if(key==='rail'){
      piercingArrow(g,e,u,r,quiet,rest);
    }else if(lines.has(key)){
      const w=key==='lance'?.085:key==='frost'?.038:.18,tip=r*(quiet?.82:.22+.78*ease);
      segment(g,0,.25,0,0,.25,r,w,c);segment(g,0,.27,.05,0,.27,r,.026,l);
      if(key==='lance'){
        g.tri([-.28,.24,tip-.9],[0,.42,tip],[.28,.24,tip-.9],c);
        g.tri([0,.26,tip-.9],[0,.42,tip],[.28,.24,tip-.9],l);g.box(0,.24,tip-.9,.75,.07,.06,l);
      }else if(key==='frost')for(let j=0;j<(quiet?2:5);j++){
        const z=Math.max(.6,tip-j*.8),x=(j%3-1)*.5;g.tri([x-.1,.2,z-.6],[x,.35,z],[x+.1,.2,z-.6],j%2?l:c);
      }else{
        diamond(g,0,.38,tip,.23,c,l);
        for(let j=0;j<4;j++){const z=Math.max(.8,tip-.5-j*.7),w=.28*(1-j*.18);g.tri([-w,.16,z-.7],[0,.4,z+.2],[w,.16,z-.7],j%2?c:l);}
      }
    }else if(key==='moon'||key==='crescent'){
      claw(g,r,u,quiet,key==='crescent');
    }else if(key==='fan'){
      const half=Math.PI/4;
      rim(g,r,c,.38,-half,half);
      for(let j=0;j<(quiet?3:5);j++){
        const a=-half+2*half*j/(quiet?2:4),d=r*(.45+.55*ease);
        g.push(0,.08,0,0,a);
        g.tri([-.12,.12,.4],[.12,.12,.4],[0,.16,d],'#0f759e');
        g.tri([-.045,.15,.5],[.045,.15,.5],[0,.19,d],l);
        const head=Math.min(d,r-.04);
        g.tri([-.215,.19,head-.54],[0,.23,head],[0,.39,head-.41],c);
        g.tri([.215,.19,head-.54],[0,.23,head],[0,.39,head-.41],l);
        diamond(g,0,.16,d,.12,c,l);g.pop();
      }
      ribbon(g,r*(.38+.62*ease),-half,half,.39,.22,.12,'#bffffe','#007995',16);
    }else if(key==='cross'){
      for(let j=0;j<4;j++){
        g.push(0,0,0,0,j*Math.PI/2);const a=g.opacity;g.opacity=a*.2;g.box(0,.025,r*.5,2,.02,r,c);g.opacity=a;
        segment(g,0,.12,0,0,.12,r,.07,l);flame(g,0,r*(.2+.78*ease),.5+.4*swell,.38,c,l,.09);g.pop();
      }
    }else if(key==='nova'){
      const inner=Math.min(3,r),radius=inner+(r-inner)*ease;rim(g,inner,l,.7);rim(g,r,c,.55);
      g.ring(0,.12,0,radius,Math.min(.18,radius-inner+.001),l,0,tau,32);
      for(let j=0;j<n;j++){const d=Math.min(r-.12,Math.max(inner+.15,radius));g.push(0,0,0,0,j*tau/n);flame(g,0,d,.4+.5*swell,.1,c,l,.04);g.pop();}
    }else if(key==='fork'){
      let x=0,z=0;
      for(let j=0;j<Math.min(4,hits.length);j++){const [X,Z]=local(e,hits[j],yaw);bolt(g,x,.55,z,X,.75,Z,.065,c,l,quiet?0:u*3+j);contact(g,X,Z,u,c,l,quiet);x=X;z=Z;}
      if(!hits.length)diamond(g,0,.9,0,.13,c,l);
    }else if(targets.has(key)||key==='brand'&&e.phase!=='impact'){
      for(let j=0;j<Math.min(quiet?6:12,hits.length);j++){
        const [x,z]=local(e,hits[j],yaw);
        if(key==='execute'){
          blade(g,x,.04-u*.12,z,1.6*(1-u*.2),.22,c,l);g.ring(x,.07,z,.65+.2*ease,.07,c,-.8,2.7,18);
        }else if(key==='ambush'){
          g.push(x,.6,z,0,Math.atan2(x,z));g.tri([-.2,0,-.65],[0,.04,.15],[.2,0,-.65],l);g.pop();
          segment(g,x*.18,.5,z*.18,x,.6,z,.05,c);contact(g,x,z,u,c,l,quiet);
        }else if(key==='venom')for(let q=0;q<(quiet?2:4);q++){
          const a=q*Math.PI/2+u*2,d=.25+.1*swell;g.push(x+Math.sin(a)*d,.25+q*.13,z+Math.cos(a)*d,0,a);
          g.tri([-.06,0,0],[0,.22,.05],[.06,0,0],q%2?l:c);g.pop();
        }else if(key==='hunt'||key==='focus'){
          const d=key==='hunt'?.68-.25*ease:.4+.08*swell;g.ring(x,.18,z,d,.045,l,0,tau,16);
          for(let q=0;q<4;q++){const a=q*Math.PI/2;segment(g,x+Math.sin(a)*d,.19,z+Math.cos(a)*d,x+Math.sin(a)*(d+.21),.19,z+Math.cos(a)*(d+.21),.045,c);}
          if(key==='focus'){g.push(x,1.15,z,Math.PI/2,-yaw);g.ring(0,0,0,.3,.035,l,.5,2.65,12);g.ring(0,0,0,.3,.035,l,3.65,5.8,12);g.pop();diamond(g,x,1.15,z,.07,c,l);}
        }else if(key==='charge'){
          for(let q=0;q<4;q++){const a=q*Math.PI/2,d=.85*(1-ease)+.12;segment(g,x+Math.sin(a)*d,.35,z+Math.cos(a)*d,x,.45,z,.05,c);}
          diamond(g,x,.5,z,.16+.15*swell,c,l);
        }else if(key==='beacon'){
          g.push(x,1.1+.2*u,z,Math.PI/2,-yaw);g.ring(0,0,0,.37,.09,l,-.5,4.4,20);g.pop();segment(g,x,.15,z,x,.75,z,.028,c);
        }else if(key==='silk'){
          const a=Math.atan2(x,z);
          for(const side of [-1,1]){segment(g,side*.14,.3,0,x,.45,z,.023,c);g.push(x,.4,z,Math.PI/2,a);g.ring(0,0,0,.38*(1-u*.35),.025,l,0,tau,6);g.pop();}
          diamond(g,x*(1-ease),.4,z*(1-ease),.08,c,l);
        }else if(key==='brand'){
          g.push(x,.9,z,0,u*.4);g.box(0,0,0,.26,.4,.045,c);g.tri([-.09,.03,.03],[0,.15,.03],[.09,.03,.03],l);g.pop();
        }else{
          const a=(key==='back'?Math.PI*.7:j%2?-.65:.65)+u*.4;
          g.push(x,.4,z,0,a,.5);g.ring(0,0,0,.68,.09,j%2?c:l,-1.25,1.25,16);g.pop();
          if(key==='back')segment(g,x*.3,.17,z*.3,x,.3,z,.03,c);
        }
      }
      if(!hits.length)g.ring(0,.85,0,.25+.1*swell,.035,c,0,tau,12);
    }else if(key==='veil'){
      const [X,Z]=local(e,{x:e.endX??e.x,z:e.endZ??e.z},yaw);
      for(let j=0;j<(quiet?2:5);j++){const q=j/(quiet?1:4);g.push(X*q,.32+.15*u,Z*q,Math.PI/2,-yaw);g.ring(0,0,0,.35+.1*swell,.035,j%2?c:l,-1.5,1.5,12);g.pop();}
    }else if(key==='siphon'){
      rim(g,r,c,.18);
      for(let j=0;j<Math.min(8,hits.length);j++){const [x,z]=local(e,hits[j],yaw),q=1-ease;segment(g,x,.2,z,x*.5,.9,z*.5,.025,c);segment(g,x*.5,.9,z*.5,0,.4,0,.025,c);diamond(g,x*q,.25+.7*Math.sin(q*Math.PI),z*q,.09,c,l);}
    }else if(key==='storm'||key==='clap'){
      rim(g,r,'#7125c7',.66);
      for(let j=0;j<(quiet?3:5);j++){
        const a=tau*j/(quiet?3:5)+u*.53;
        if(!quiet){
          const sweep=a+1.16,tip=.91*r;
          glint(g,Math.sin(sweep)*tip,.17+.19*swell,Math.cos(sweep)*tip,.16*swell,'#ffedff',c);
        }
        ribbon(g,r*.91,a,a+(quiet?1.9:1.18),.22,.09,0,'#f9c6ff','#772adc',8);
      }
      for(let j=0;j<Math.min(quiet?4:12,hits.length);j++){
        const [x,z]=local(e,hits[j],yaw);
        if(j<(quiet?2:6))ionMark(g,x,z,u,quiet);
        if(key==='clap'){bolt(g,x-.7,.8,z,x,.3,z,.065,c,l,u*2);bolt(g,x+.7,.8,z,x,.3,z,.065,c,l,u*2+1);}
        else{
          const side=j%2?1:-1,peak=.7+(quiet?1.4:2.72+.22*(j%3))*(1-u*.31);
          const phase=quiet?0:u*4.1+j;
          bolt(g,x,.115,z,x+side*.53,peak,z-.21,.244,'#6a0ac6','#fffaff',phase);
          if(!quiet&&j<4){
            bolt(g,x-.81*side,1.61,z+.33,x,.24,z,.124,'#8f28ed','#ffe7ff',phase+.85);
            glint(g,x,.39,z,.35*(1-u)+.07,'#fff7ff','#e8afff');
          }
        }
      }
      if(!quiet)for(let j=0;j<6;j++){const a=j*tau/6,d=r*(.32+.4*ease);diamond(g,Math.sin(a)*d,.08,Math.cos(a)*d,.08,c,l);}
    }else if(key==='meteor'||key==='bladefall'){
      rim(g,r,c,.55);g.ring(0,.06,0,Math.max(.09,r*ease),.08,l,0,tau,24);
      if(key==='meteor'){
        const size=.29+.62*(1-u);
        g.pool(0,.09,0,r,r,'#b03226',alpha*.66,24);
        g.push(0,.38+.41*(1-ease),0,.2+u*.54,u*1.65,.33,size);
        g.ball(0,0,0,1.03,.85,.91,'#62273a',7,5);
        for(let j=0;j<(quiet?3:5);j++){
          g.push(0,0,0,.18*(j%3),j*tau/5);
          g.tri([-.48,.14,.94],[.1,.9,.03],[.12,.44,.92],'#ff5621');
          g.tri([-.19,.21,.96],[.06,.92,.07],[.05,.38,.95],l);
          g.pop();
        }
        g.pop();
        for(let j=0;j<(quiet?4:7);j++){
          g.push(0,.025,0,0,tau*j/(quiet?4:7));
          if(!quiet)flame(g,0,r*(.33+.39*ease),.33+.81*swell,.156,'#ff6624','#fffbc5',.21);
          const span=r*(.28+.67*ease);
          g.tri([-.25,.06,.45],[.25,.08,.46],[0,.075,span],'#c8371c');
          g.tri([-.11,.1,.45],[.11,.1,.46],[0,.1,span],l);
          g.pop();
        }
      }
      for(let j=0;j<(quiet?3:6);j++){
        const a=j*tau/6,d=r*(.18+.57*ease),y=.12+(quiet?.1:Math.sin(Math.PI*u)*.8);
        if(key==='bladefall'){g.push(Math.sin(a)*r*.36,-u*.14,Math.cos(a)*r*.36,.15,0,j*.06);blade(g,0,0,0,.9,.09,c,l);g.pop();}
        else{g.push(Math.sin(a)*d,y,Math.cos(a)*d,u,j*.7,u*.4);g.box(0,0,0,.2,.27,.2,c);g.pop();}
      }
    }else if(key==='ice'||key==='shard'||key==='snow'){
      rim(g,r,l,.48);
      const count=key==='ice'?6:n;
      for(let j=0;j<count;j++){
        const a=j*tau/count+(key==='ice'?u*.34:0),d=r*(key==='shard'?.2+.68*ease:key==='snow'?.35+.5*ease:.72);
        const h=key==='ice'?.3+.85*swell:key==='snow'?.5+.3*Math.sin(j+u*2):.25+.65*swell;
        g.push(Math.sin(a)*d,.052,Math.cos(a)*d,key==='snow'?.31:0,a);
        prism(g,.33,h*1.62+.15,key==='shard'?.48:.63);
        if(!quiet){
          g.push(-.31,.02,-.21,0,-.42);prism(g,.18,h*.95,.4);g.pop();
          diamond(g,.31,.32+1.41*h,.24,.1,c,l);
        }
        g.pop();
      }
      if(key==='ice')for(let j=0;j<6;j++){
        const a=j*tau/6+u*.34;
        g.push(0,.13,0,0,a);
        g.tri([-.18,0,r*.21],[.18,0,r*.21],[0,.01,r*.83],'#2884e9');
        g.tri([-.08,.02,r*.21],[.08,.02,r*.21],[0,.03,r*.78],l);
        for(let s=-1;s<=1;s+=2){
          const d=r*.495;g.tri([0,.04,d-.21],[s*.74,.04,d+.56],[0,.04,d+.18],'#338edb');
          g.tri([0,.05,d-.12],[s*.72,.05,d+.54],[0,.05,d+.08],'#ddffff');
        }
        g.pop();
      }
      if(key==='snow')g.ring(0,.12,0,r*(.25+.7*ease),.22,l,-2.2,2.2,24);
      else g.ring(0,.08,0,Math.max(.06,r*(key==='shard'?ease:.3+.6*ease)),.04,c,0,tau,24);
    }else if(key==='mine'){
      g.push(0,0,0,0,-yaw);blast(g,r,u,quiet,e.phase==='place');g.pop();
    }else if(key==='fire'||key==='spark'||key==='brand'){
      rim(g,r,c,.35);const count=key==='spark'?(quiet?4:8):n;
      for(let j=0;j<count;j++){const a=j*tau/count,d=r*(.18+.72*ease),h=(key==='fire'?1.05:.58)*swell+.12;g.push(0,0,0,0,a+u*.12);flame(g,0,d,h,.13,c,l,.2*u);g.pop();}
      if(key==='fire')flower(g,r,u,quiet,true);
      else if(key==='brand')g.ring(0,.15,0,r*(.2+.8*ease),.1,l,0,tau,24);
    }else if(key==='gale'||key==='push'||key==='roar'||key==='tide'||key==='echo'){
      rim(g,r,c,.3);const inward=key==='gale',count=key==='echo'?3:key==='roar'?2:quiet?2:3;
      for(let j=0;j<count;j++){const q=Math.max(.06,Math.min(.99,(inward?1-ease:ease)*(.98-j*.19)+j*.05));g.ring(0,.08+j*.05,0,r*q,.04+(key==='push'?.04:0),j%2?c:l,key==='tide'?u*.4:0,(key==='tide'?u*.4:0)+tau,26);}
      if(key==='gale'){
        for(let j=0;j<(quiet?2:3);j++){
          const a=j*tau/(quiet?2:3)+u*3,d=r*(.84-.54*ease);
          ribbon(g,d,a,a+2.65,.42,.15,1.08,'#c5fffd','#01769e',16,-r*.14);
          ribbon(g,d-.11,a+.2,a+2.65,.14,.2,1.08,'#fbfffe','#50e8dc',13,-r*.14);
          diamond(g,Math.sin(a+2.65)*d,1.24,Math.cos(a+2.65)*d,.115,c,l);
        }
      }
      if(key==='tide'||key==='push'||key==='echo'){
        const fronts=quiet?3:5;
        for(let j=0;j<fronts;j++){
          const a=j*tau/fronts+u*.53,d=key==='tide'?r*.78:r*(.25+.71*ease);
          const size=key==='echo'?.19:.38;
          ribbon(g,d,a,a+tau/fronts*.9,size,.16,Math.max(.04,swell)*(key==='tide'?1.28:.51),l,c,quiet?6:11,key==='echo'?.06:.36);
          if(!quiet&&key==='tide'){
            const k=a+tau/fronts*.86;
            glint(g,Math.sin(k)*d,.21+1.21*swell,Math.cos(k)*d,.16,l,c);
          }
        }
      }
      if(key==='roar'){g.push(0,.8,0,Math.PI/2,-yaw);g.ring(0,0,0,.25+.35*ease,.04,l,-1.8,1.8,16);g.pop();}
    }else if(key==='mirror'||key==='shield'||key==='bane'||key==='oath'||key==='rescue'){
      rim(g,r,c,.35);
      if(key==='mirror'){
        g.push(0,0,0,0,-Math.PI/6-yaw);
        for(let j=0;j<2;j++){
          const a=tau*j/2+u*1.3;
          ribbon(g,1.6,a,a+2.94,.24,.24,.82,'#fff0a3','#be570d',12);
        }
        // Shield panels rise on the flanks, leaving Mướp and the lane visible.
        for(let s=-1;s<=1;s+=2){
          for(let j=0;j<3;j++){
            const reach=quiet?.52:clamp((u-.06*j)*1.16),h=quiet?.65:.28+.75*Math.sin(Math.PI*reach);
            const a=s*(.765+j*.68),d=1.51+.18*ease;
            g.push(Math.sin(a)*d,.1,Math.cos(a)*d,0,a);
            g.opacity=alpha*.29;
            g.tri([-.45,.1,0],[.45,.1,0],[0,h+.36,.07],'#ec7c0e');
            g.tri([-.45,.1,0],[-.45,h,0],[0,h+.36,.07],'#ffcc49');
            g.tri([.45,.1,0],[.45,h,0],[0,h+.36,.07],'#ffc329');
            g.opacity=alpha;
            for(let q=-1;q<=1;q+=2)g.tri([.45*q,h,0],[0,h+.36,.07],[0,h+.21,.075],'#fff1a0');
            if(!quiet)glint(g,0,h+.31,.081,.159,'#fff9cf','#ff900c');g.pop();
          }
        }
        crest(g,quiet,u);g.pop();
      }else if(key==='rescue'){
        g.box(0,.9+.3*u,0,.14,.64,.1,l);g.box(0,.93+.3*u,0,.52,.14,.1,l);g.ring(0,.1,0,r*(.2+.78*ease),.055,c,0,tau,28);
      }else if(key==='oath'){
        const red='#d55478';g.push(0,.8+.12*swell,0,Math.PI/2,-yaw);g.ring(-.14,0,0,.23,.065,red,-1.7,1.8,16);g.ring(.14,0,0,.23,.065,red,-1.8,1.7,16);g.pop();g.tri([-.35,.8,0],[.35,.8,0],[0,.4,0],red);
        for(let j=0;j<4;j++){g.push(0,0,0,0,j*Math.PI/2);g.tri([-.1,.05,r*.5],[0,.25,r*.8],[.1,.05,r*.5],l);g.pop();}
      }else for(let j=0;j<(quiet?3:6);j++){
        const a=j*tau/(quiet?3:6)+(key==='bane'?u*.8:0),d=key==='bane'?r*(.2+.78*ease):1.1+.1*swell;g.push(Math.sin(a)*d,.55,Math.cos(a)*d,0,a);
        if(key==='bane')diamond(g,0,0,0,.16,c,l);
        else{g.tri([-.2,.2,0],[0,-.3,.03],[.2,.2,0],c);g.tri([-.2,.2,0],[.2,.2,0],[0,.31,.03],l);if(key==='shield')g.tri([-.08,.1,0],[0,.18,.4],[.08,.1,0],l);}g.pop();
      }
    }else if(key==='bloom'||key==='lotus'||key==='snare'){
      rim(g,r,c,.35);
      if(key==='snare')for(let j=0;j<n;j++){
        const a=j*tau/n;
        const d=r*(.78-.31*ease),b=a+.33;
        g.push(Math.sin(b)*d,.47+.43*swell,Math.cos(b)*d,0,b);
        g.tri([0,0,0],[-.48,.13,-.22],[-.19,.4,-.68],'#26b179');
        g.tri([0,0,0],[.15,.24,-.19],[-.19,.4,-.68],'#c6ef75');g.pop();
        segment(g,Math.sin(a)*r*.9,.03,Math.cos(a)*r*.9,Math.sin(a+.25)*r*.52,.5+.6*swell,Math.cos(a+.25)*r*.52,.075,c);
        segment(g,Math.sin(a+.25)*r*.52,.5+.6*swell,Math.cos(a+.25)*r*.52,Math.sin(a+.5)*r*.28,.7+.6*swell,Math.cos(a+.5)*r*.28,.035,l);
      }else{
        const size=Math.min(1.4,r*.5);
        if(key==='bloom'){
          flower(g,r,u,quiet,false);
          if(hits.length){
            // The healing symbol only appears on a connected cast.
            g.push(0,2.18+.56*ease,0,-.72,-Math.PI/6);
            g.box(0,0,0,.38,1.04,.045,'#075953');g.box(0,0,0,1.04,.38,.045,'#075953');
            g.box(0,0,.042,.22,.87,.06,'#cfffa2');g.box(0,0,.042,.87,.22,.06,'#cfffa2');
            g.pop();
          }
        }
        else petals(g,size,.2+.6*swell,6,c,l,quiet?0:u*.2);
        if(key==='lotus'){
          petals(g,size*.6,.45+.65*swell,4,l,c,Math.PI/4-.47*u);
          if(!quiet)for(let j=0;j<5;j++){
            const a=j*tau/5+.63*u,d=size*(.38+.52*ease),h=.21+.48*swell+.083*Math.sin(j*4+u*5);
            ribbon(g,d,a,a+.96,.158,h,.26,l,c,5,.19);
            glint(g,d*Math.sin(a+.96),h+.31,d*Math.cos(a+.96),.069+.06*swell,l,c);
          }
        }
        if(e.phase!=='place')g.ring(0,.08,0,r*(.22+.78*ease),.045,l,0,tau,28);
      }
    }else if(key==='fracture'){
      fault(g,r,ease,quiet);
    }else if(key==='crush'){
      rim(g,r,c,.25);
      for(let j=0;j<(quiet?4:7);j++){const a=j*tau/(quiet?4:7),d=r*(.88-.56*ease);g.push(0,0,0,0,a);g.box(0,.07+.2*swell,d,.2,.14+.2*swell,.4,c);segment(g,0,.08,.1,.13,.08,r*.4,.04,l);segment(g,.13,.08,r*.4,-.12,.08,r*.83,.04,l);g.pop();}
    }else if(key==='orbit'){
      const spin=quiet?0:(e.spin??u*2.2);
      rim(g,r,c,.25);for(let j=0;j<(quiet?2:4);j++){const a=j*Math.PI/2+spin,d=r*.68;diamond(g,Math.sin(a)*d,.6+.13*Math.sin(a*2),Math.cos(a)*d,.18,c,l);}
      for(let j=0;j<(quiet?2:4);j++){
        const a=j*Math.PI/2+spin;
        ribbon(g,r*.68,a-.93,a,.134,.451,.13,l,c,7,.16);
      }
      if(e.phase==='impact')g.ring(0,.12,0,r*(.3+.7*ease),.055,l,0,tau,24);
    }else if(key==='altar'){
      rim(g,r,c,.3);g.tube(0,.18,0,.38,.52,.35,'#b77a31',8);g.ring(0,.37,0,.49,.055,l,0,tau,16);
      for(let j=-1;j<=1;j++){
        const x=j*.155;segment(g,x,.35,0,x*1.39,.884,0,.043,'#9b3721');
        glint(g,x*1.39,.889,0,.087,l,'#ff8845');
      }
      for(let j=0;j<(quiet?1:3);j++){const y=.55+j*.24+u*.18;g.ring(0,y,0,.15+j*.04,.025,j%2?c:l,u+j,u+j+4.2,12);}
      if(e.phase==='impact')g.ring(0,.07,0,r*(.2+.8*ease),.055,l,0,tau,24);
    }
    if(e.phase!=='place'&&!ownHit.has(key)&&hits.length){
      const limit=quiet?1:4;
      for(let j=0;j<Math.min(limit,hits.length);j++){
        const [x,z]=local(e,hits[j],yaw);
        // Keep narrowly aimed attacks in their original lane.
        if(lines.has(key)&&Math.abs(x)>1.24)continue;
        strikeSeal(g,x,z,key,u,c,l,quiet,yaw);
      }
    }
    g.pop();g.opacity=alpha;return true;
  }
  const fieldHit={x:0,z:0},fieldView={skill:'',type:'',x:0,z:0,yaw:0,r:0,phase:'place',hits:[]};
  function field(g,f,b,t,quiet,a=0){
    const key=f.skill||f.source;if(!fields.has(key)||f.single)return false;
    if(key==='mine'){chargeBody(g,f,t,quiet,a);return true}
    const at=f.follow?b.p:f.target?b.enemies.find(e=>e.id===f.target):f;if(!at)return false;
    const alpha=g.opacity;g.opacity=alpha*.48;
    fieldView.skill=key;fieldView.type=f.pose;fieldView.x=at.x;fieldView.z=at.z;fieldView.r=f.r;
    fieldView.hits.length=0;if(key==='brand'){fieldHit.x=at.x;fieldHit.z=at.z;fieldView.hits.push(fieldHit);}
    // Orbit travels continuously. Other persistent poses breathe between two
    // limits instead of jumping back to the first frame at a global time seam.
    fieldView.spin=quiet?0:t*1.65;
    render(g,fieldView,quiet?.4:.43+.32*Math.sin(t*2.4),quiet);g.opacity=alpha;return true;
  }
  Object.assign(globalThis,{SkillVFX:{styles,colors,render,field}});
})();
