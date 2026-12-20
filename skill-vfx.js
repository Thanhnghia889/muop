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
    g.tri([x-w,y+h,z],[x+w,y+h,z],[x,y,z],c);
    g.tri([x,y+h,z+.015],[x+w,y+h,z+.015],[x,y,z+.015],l);
    g.box(x,y+h+.04,z,w*3,.07,.1,l);g.box(x,y+h+.17,z,.07,.22,.09,c);
  }
  function bolt(g,x,y,z,X,Y,Z,w,c,l,phase){
    let px=x,py=y,pz=z;
    const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),nx=len>.001?dz/len:1,nz=len>.001?-dx/len:0;
    const amplitude=Math.min(.28,(len>.001?len:Math.abs(Y-y))*.07+.08);
    for(let j=1;j<=5;j++){
      const q=j/5,bend=j===5?0:Math.sin(j*2.7+phase)*amplitude;
      const ax=x+(X-x)*q+nx*bend,ay=y+(Y-y)*q,az=z+(Z-z)*q+nz*bend;
      segment(g,px,py,pz,ax,ay,az,w,c);segment(g,px,py+.01,pz,ax,ay+.01,az,w*.35,l);
      px=ax;py=ay;pz=az;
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
    g.tri([x-w,.08,z],[x+lean,h,z],[x+w,.08,z],c);
    g.tri([x-w*.4,.1,z+.01],[x+lean*.6,h*.66,z+.01],[x+w*.4,.1,z+.01],l);
  }
  function local(e,h,yaw){
    const x=h.x-e.x,z=h.z-e.z,s=Math.sin(yaw),c=Math.cos(yaw);
    return [x*c-z*s,x*s+z*c];
  }
  function contact(g,x,z,u,c,l,quiet){
    g.ring(x,.075,z,.18+.24*u,.035,l,0,tau,10);
    if(!quiet)for(let j=0;j<3;j++){
      const a=j*tau/3,d=.18+.24*u;
      segment(g,x+Math.sin(a)*d,.22+.3*Math.sin(Math.PI*u),z+Math.cos(a)*d,x+Math.sin(a)*(d+.1),.3+.3*Math.sin(Math.PI*u),z+Math.cos(a)*(d+.1),.025,c);
    }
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
      if(!quiet)g.tri([side,height,start],[side+i*.123,height,tail+.21],[side,height,tail+.34],'#ffb545');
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
    }else if(key==='moon'||key==='crescent'||key==='fan'){
      const rear=key==='crescent',fan=key==='fan',center=rear?Math.PI:0,half=fan?Math.PI/4:Math.PI/2;
      rim(g,r,c,.28,center-half,center+half);
      if(fan){
        for(let j=0;j<(quiet?3:5);j++){const a=-half+2*half*j/(quiet?2:4),d=r*(.45+.55*ease);segment(g,0,.12,0,Math.sin(a)*d,.18,Math.cos(a)*d,.035,c);}
        g.ring(0,.2,0,r*(.3+.7*ease),.14,l,-half,half,20);
      }else for(let j=0;j<(rear?1:3);j++){
        const radius=r*(.98-j*.17),a=center-half+u*.23,end=center-half+Math.PI*ease;
        g.ring(0,.17+j*.08,0,radius,.1+j*.025,j%2?c:l,a,center+half-.02,24);
        diamond(g,Math.sin(end)*radius,.23+j*.08,Math.cos(end)*radius,.08,c,l);
      }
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
      rim(g,r,c,.6);g.ring(0,.045,0,r*.88,.035,l,0,tau,32);
      for(let j=0;j<Math.min(quiet?4:12,hits.length);j++){
        const [x,z]=local(e,hits[j],yaw);
        if(key==='clap'){bolt(g,x-.7,.8,z,x,.3,z,.065,c,l,u*2);bolt(g,x+.7,.8,z,x,.3,z,.065,c,l,u*2+1);}
        else bolt(g,x,.12,z,x,.8+(quiet?.8:2.3)*(1-u*.35),z,.06,c,l,quiet?0:u*3+j);
      }
      if(!quiet)for(let j=0;j<6;j++){const a=j*tau/6,d=r*(.32+.4*ease);diamond(g,Math.sin(a)*d,.08,Math.cos(a)*d,.08,c,l);}
    }else if(key==='meteor'||key==='bladefall'){
      rim(g,r,c,.55);g.ring(0,.06,0,Math.max(.09,r*ease),.08,l,0,tau,24);
      for(let j=0;j<(quiet?3:6);j++){
        const a=j*tau/6,d=r*(.18+.57*ease),y=.12+(quiet?.1:Math.sin(Math.PI*u)*.8);
        if(key==='bladefall'){g.push(Math.sin(a)*r*.36,-u*.14,Math.cos(a)*r*.36,.15,0,j*.06);blade(g,0,0,0,.9,.09,c,l);g.pop();}
        else{g.push(Math.sin(a)*d,y,Math.cos(a)*d,u,j*.7,u*.4);g.box(0,0,0,.2,.27,.2,c);g.pop();}
      }
    }else if(key==='ice'||key==='shard'||key==='snow'){
      rim(g,r,l,.48);
      for(let j=0;j<n;j++){
        const a=j*tau/n+(key==='ice'?u*.18:0),d=r*(key==='shard'?.2+.72*ease:key==='snow'?.35+.55*ease:.78);
        const h=key==='ice'?.3+.85*swell:key==='snow'?.5+.3*Math.sin(j+u*2):.25+.65*swell;
        g.push(Math.sin(a)*d,.05,Math.cos(a)*d,key==='snow'?.45:0,a);g.tri([-.16,0,0],[0,h,0],[.16,0,0],c);g.tri([0,0,.12],[0,h,0],[.16,0,0],l);g.pop();
      }
      if(key==='snow')g.ring(0,.12,0,r*(.25+.7*ease),.22,l,-2.2,2.2,24);
      else g.ring(0,.08,0,Math.max(.06,r*(key==='shard'?ease:.3+.6*ease)),.04,c,0,tau,24);
    }else if(key==='fire'||key==='spark'||key==='brand'||key==='mine'){
      if(key==='mine'&&e.phase==='place'){
        rim(g,r,c,.3);
        g.tube(0,.12,0,.32,.27,.22,'#75482f',8);g.ring(0,.24,0,.3,.045,l,0,tau,12);
        const tip=.48+.045*swell;
        segment(g,0,.24,0,.15,tip,.08,.035,c);diamond(g,.15,tip,.08,.055+.03*swell,c,l);
      }else{
        rim(g,r,c,.35);const count=key==='spark'?(quiet?4:8):n;
        for(let j=0;j<count;j++){const a=j*tau/count,d=r*(.18+.72*ease),h=(key==='fire'?1.05:.58)*swell+.12;g.push(0,0,0,0,a+u*.12);flame(g,0,d,h,.13,c,l,.2*u);g.pop();}
        if(key==='fire')petals(g,r*.7,.18+.45*swell,quiet?4:6,c,l,u*.1);
        else if(key==='brand')g.ring(0,.15,0,r*(.2+.8*ease),.1,l,0,tau,24);
        else if(key==='mine')for(let j=0;j<4;j++){const a=j*Math.PI/2;segment(g,0,.07,0,Math.sin(a)*r,.07,Math.cos(a)*r,.055,l);}
      }
    }else if(key==='gale'||key==='push'||key==='roar'||key==='tide'||key==='echo'){
      rim(g,r,c,.3);const inward=key==='gale',count=key==='echo'?3:key==='roar'?2:quiet?2:3;
      for(let j=0;j<count;j++){const q=Math.max(.06,Math.min(.99,(inward?1-ease:ease)*(.98-j*.19)+j*.05));g.ring(0,.08+j*.05,0,r*q,.04+(key==='push'?.04:0),j%2?c:l,key==='tide'?u*.4:0,(key==='tide'?u*.4:0)+tau,26);}
      if(key==='gale')for(let j=0;j<n;j++){const a=j*tau/n+u*1.3,d=r*(.92-.75*ease);g.push(Math.sin(a)*d,.15,Math.cos(a)*d,0,a);g.tri([-.1,0,.2],[0,.12,-.3],[.1,0,.2],l);g.pop();}
      if(key==='tide')for(let j=0;j<n;j++){const a=j*tau/n;segment(g,Math.sin(a)*r*.67,.06,Math.cos(a)*r*.67,Math.sin(a+u*.25)*r*.57,.8*swell+.1,Math.cos(a+u*.25)*r*.57,.045,c);}
      if(key==='roar'){g.push(0,.8,0,Math.PI/2,-yaw);g.ring(0,0,0,.25+.35*ease,.04,l,-1.8,1.8,16);g.pop();}
    }else if(key==='mirror'||key==='shield'||key==='bane'||key==='oath'||key==='rescue'){
      rim(g,r,c,.35);
      if(key==='rescue'){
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
        const a=j*tau/n;segment(g,Math.sin(a)*r*.9,.03,Math.cos(a)*r*.9,Math.sin(a+.25)*r*.52,.5+.6*swell,Math.cos(a+.25)*r*.52,.075,c);
        segment(g,Math.sin(a+.25)*r*.52,.5+.6*swell,Math.cos(a+.25)*r*.52,Math.sin(a+.5)*r*.28,.7+.6*swell,Math.cos(a+.5)*r*.28,.035,l);
      }else{
        const size=key==='lotus'?Math.min(1.4,r*.5):r*(.3+.55*ease);petals(g,size,.2+.6*swell,key==='lotus'?6:4,c,l,quiet?0:u*.2);
        if(key==='lotus')petals(g,size*.6,.45+.65*swell,4,l,c,Math.PI/4);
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
      if(e.phase==='impact')g.ring(0,.12,0,r*(.3+.7*ease),.055,l,0,tau,24);
    }else if(key==='altar'){
      rim(g,r,c,.3);g.tube(0,.18,0,.38,.52,.35,'#b77a31',8);g.ring(0,.37,0,.49,.055,l,0,tau,16);
      for(let j=0;j<(quiet?1:3);j++){const y=.55+j*.24+u*.18;g.ring(0,y,0,.15+j*.04,.025,j%2?c:l,u+j,u+j+4.2,12);}
      if(e.phase==='impact')g.ring(0,.07,0,r*(.2+.8*ease),.055,l,0,tau,24);
    }
    g.pop();g.opacity=alpha;return true;
  }
  const fieldHit={x:0,z:0},fieldView={skill:'',type:'',x:0,z:0,yaw:0,r:0,phase:'place',hits:[]};
  function field(g,f,b,t,quiet){
    const key=f.skill||f.source;if(!fields.has(key)||f.single)return false;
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
