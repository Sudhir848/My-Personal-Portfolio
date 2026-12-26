/* SG / Through the Layers — Phase 4. Continuous spatial journey with native WebGL and Canvas fallback. No telemetry or network calls. */
(() => {
  'use strict';
  const root=document.documentElement;
  const chapterData=[['welcome-section','Welcome'],['about','About'],['skills','Skills'],['experience','Experience'],['academic-foundation','Education'],['projects','Projects'],['resume','Résumés'],['contact','Contact']];
  const chapters=chapterData.map(([id,label])=>({el:document.getElementById(id),label})).filter(c=>c.el);
  const hero=document.getElementById('welcome-section');
  if(!hero||!chapters.length||document.getElementById('sg-spatial-scene'))return;
  const canvas=document.createElement('canvas');canvas.id='sg-spatial-scene';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(!ctx)return;
  document.body.prepend(canvas);root.classList.add('sg-layers');root.dataset.sgPhase='4';
  const progress=document.createElement('div');progress.className='sg-progress';progress.setAttribute('aria-hidden','true');progress.append(document.createElement('span'));document.body.append(progress);
  const nav=document.createElement('nav');nav.className='sg-chapter-nav';nav.setAttribute('aria-label','Portfolio chapters');
  const navTitle=document.createElement('p');navTitle.textContent='SG / CHAPTERS';nav.append(navTitle);
  const links=chapters.map((chapter,i)=>{
    const n=String(i+1).padStart(2,'0');
    const label=document.createElement('span');label.className='sg-chapter-label';label.setAttribute('aria-hidden','true');label.textContent=`${n} / ${chapter.label}`;
    if(chapter.el===hero){label.id='sg-hero-label';label.textContent='SG / 01 — 08';}
    chapter.el.append(label);
    const a=document.createElement('a');a.href='#'+chapter.el.id;a.textContent=`${n} ${chapter.label}`;nav.append(a);
    return a;
  });document.body.append(nav);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
  let manualPause=false, w=1,h=1,ratio=1,frame=0,last=0,clock=0,current=-1,target=0,position=0,px=0,py=0,mx=0,my=0;
  const motion=document.createElement('button');motion.type='button';motion.className='sg-motion';const dock=document.createElement('div');dock.className='sg-journey-dock';const status=document.createElement('span');status.className='sg-journey-status';status.setAttribute('aria-hidden','true');dock.append(status,motion);document.body.append(dock);
  const paused=()=>reduce.matches||manualPause;
  function motionState(){const off=paused();motion.textContent=reduce.matches?'Motion reduced':off?'Resume motion':'Pause motion';motion.disabled=reduce.matches;motion.setAttribute('aria-pressed',String(off));root.classList.toggle('sg-motion-paused',off);last=0;if(off){cancelAnimationFrame(frame);frame=0;draw();}else request();}
  motion.addEventListener('click',()=>{manualPause=!manualPause;motionState();});reduce.addEventListener('change',motionState);
  function resize(){ratio=Math.min(window.devicePixelRatio||1,1.5);w=window.innerWidth;h=window.innerHeight;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);measure();draw();}
  function measure(){const y=window.scrollY, marker=y+Math.min(h*.36,280), starts=chapters.map((c,j)=>j===0?0:Math.max(0,c.el.getBoundingClientRect().top+y));let i=0;while(i<starts.length-1&&marker>=starts[i+1])i++;if(y+ h>=document.documentElement.scrollHeight-8)i=chapters.length-1;target=i+Math.min(1,Math.max(0,(marker-starts[i])/(Math.max(1,(starts[i+1]||document.documentElement.scrollHeight)-starts[i]))));if(i===0)target=Math.max(0,Math.min(1,y/Math.max(1,starts[1]-Math.min(h*.36,280))));if(i===chapters.length-1)target=i;
    progress.firstChild.style.transform=`scaleX(${Math.max(0,Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-h)))})`;
    if(i!==current){chapters.forEach((c,j)=>{c.el.classList.toggle('sg-current',j===i);if(j===i)links[j].setAttribute('aria-current','location');else links[j].removeAttribute('aria-current');});current=i;root.dataset.sgChapter=String(i+1);status.textContent=`${String(i+1).padStart(2,'0')} / ${chapters[i].label}`;navTitle.textContent=`SG / ${String(i+1).padStart(2,'0')} — ${String(chapters.length).padStart(2,'0')}`;}
  }
  // One scene, eight compositions. These are visual cues, not statements about expertise.
  // [cameraYaw, cameraPitch, distance, objectX, objectY, roll, spread, fan, aperture, light]
  const poses=[
    [.20,-.07,6.8,0,.02,-.10,.33,.065,1.00,.92], // Welcome: assembled aperture
    [-.40,.16,7.8,-1.12,.12,.14,.48,.10,.92,.65], // About: open space
    [-.76,-.12,8.3,1.30,-.12,.35,.57,.26,.95,.76], // Skills: fan
    [.32,.27,7.6,-1.24,.24,-.24,.68,.14,.90,.64], // Experience: procession
    [.66,-.19,8.6,1.18,.04,.09,.54,.08,1.12,.70], // Education: layered planes
    [-.38,.12,8.4,1.08,-.13,-.36,.62,.25,.90,.83], // Projects: exploded archive
    [.26,.02,8.7,-1.08,.07,.08,.29,.045,.96,.59], // Résumés: calm stack
    [.06,-.09,7.2,0,.13,-.04,.22,.045,.96,.85] // Contact: reassembled
  ];
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const blend=(a,b,t)=>a+(b-a)*t;
  function scenePose(ch){const n=clamp(ch,0,poses.length-1),i=Math.floor(n),u=n-i,f=u*u*(3-2*u);return poses[i].map((v,j)=>blend(v,poses[Math.min(i+1,poses.length-1)][j],f));}
  // All geometry is decorative. Chamfered planes suggest depth without representing skills or security events.
  const outline=[[-1,-.66],[.64,-.66],[1,-.30],[1,.48],[.78,.66],[-.64,.66],[-1,.30],[-1,-.42]];
  // Independent WebGL renderer. Original Canvas 2D remains the offline fallback.
  function makeWebGL(){
    const c=document.createElement('canvas');c.id='sg-webgl-scene';c.setAttribute('aria-hidden','true');
    let gl;try{gl=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});}catch(e){return null;}if(!gl)return null;
    const vertex=`attribute vec3 p;attribute vec3 n;attribute float edge;
    uniform vec3 rot,offset,camera;uniform vec2 viewAngles;uniform float aspect,zoom,scale;
    varying vec3 N,P;varying float E;
    vec3 spin(vec3 v,vec3 r){float a=r.x,b=r.y,d=r.z;v=vec3(v.x,v.y*cos(a)-v.z*sin(a),v.y*sin(a)+v.z*cos(a));v=vec3(v.x*cos(b)+v.z*sin(b),v.y,-v.x*sin(b)+v.z*cos(b));return vec3(v.x*cos(d)-v.y*sin(d),v.x*sin(d)+v.y*cos(d),v.z);}
    void main(){vec3 world=spin(p*scale,rot)+offset;vec3 v=spin(world-camera,vec3(viewAngles.y,viewAngles.x,0.));N=spin(spin(n,rot),vec3(viewAngles.y,viewAngles.x,0.));P=v;E=edge;float z=-v.z;gl_Position=vec4(v.x*zoom/aspect,v.y*zoom,1.020202*z-.4040404,z);}`;
    const fragment=`precision mediump float;varying vec3 N,P;varying float E;uniform float time,opacity,chapter,illum;
    void main(){vec3 normal=normalize(N);if(!gl_FrontFacing)normal=-normal;vec3 view=normalize(-P);vec3 key=normalize(vec3(-.48,.68,1.));float rim=pow(1.-abs(dot(normal,view)),2.4);float light=max(0.,dot(normal,key));float spec=pow(max(0.,dot(normal,normalize(view+key))),36.);float sweep=pow(.5+.5*cos(P.z*2.2-P.y*2.-time*.53+chapter*.7),18.);vec3 graphite=vec3(.065,.084,.10);vec3 cyan=vec3(.071,.765,1.);vec3 col=graphite*(.72+light*.55)+cyan*(rim*.09+spec*.24+sweep*.055);col=mix(col,cyan*(.44+light*.37+sweep*.19)+vec3(.045,.06,.07),E*.68);col*=.25+.75*illum;gl_FragColor=vec4(col,opacity*(.77+E*.23));}`;
    function compile(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
    try{const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment),program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);
      const loc={};for(const key of ['rot','offset','camera','viewAngles','scale','aspect','zoom','time','opacity','chapter','illum'])loc[key]=gl.getUniformLocation(program,key);
      const vertices=[];function tri(a,b,d,e){const u=b.map((v,i)=>v-a[i]),v=d.map((x,i)=>x-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(x=>x/l);for(const p of [a,b,d])vertices.push(...p,...n,e);}
      function quad(a,b,d,e,edge){tri(a,b,d,edge);tri(a,d,e,edge);}
      // Chamfered, open-centered extruded frames with beveled rims; angular forms echo the SG mark.
      const poly=[[-1,-.66],[.64,-.66],[1,-.30],[1,.48],[.78,.66],[-.64,.66],[-1,.30],[-1,-.42]];
      const pt=(i,s,z)=>[poly[i%8][0]*s,poly[i%8][1]*s,z];
      for(let i=0;i<8;i++){let j=i+1;for(const sign of [-1,1]){let z=sign*.036,b=sign*.055;quad(pt(i,.97,z),pt(j,.97,z),pt(j,.945,b),pt(i,.945,b),1);quad(pt(i,.945,b),pt(j,.945,b),pt(j,.82,b),pt(i,.82,b),.12);quad(pt(i,.82,b),pt(j,.82,b),pt(j,.795,z),pt(i,.795,z),.85);}quad(pt(i,.97,-.036),pt(j,.97,-.036),pt(j,.97,.036),pt(i,.97,.036),.22);quad(pt(i,.795,.036),pt(j,.795,.036),pt(j,.795,-.036),pt(i,.795,-.036),.35);}
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);for(const [name,count,start] of [['p',3,0],['n',3,12],['edge',1,24]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,count,gl.FLOAT,false,28,start);}
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
      document.body.prepend(c);canvas.style.display='none';root.dataset.sgRenderer='webgl';let lost=false;
      c.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;c.style.display='none';canvas.style.display='block';root.dataset.sgRenderer='canvas';draw();});
      c.addEventListener('webglcontextrestored',()=>{/* keep stable fallback until page reload */});
      return {draw(t,ch,mx,my,heroVisible){if(lost)return false;
        const d=Math.min(devicePixelRatio||1,w<768?1:1.35,Math.sqrt(2200000/Math.max(1,w*h))),cw=Math.max(1,Math.round(w*d)),hh=Math.max(1,Math.round(h*d));if(c.width!==cw||c.height!==hh){c.width=cw;c.height=hh;}
        gl.viewport(0,0,cw,hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(loc.aspect,w/h);
        const [yaw,pitch,dist,sx,sy,roll,spread,fan,aperture,illum]=scenePose(ch),small=w<768;
        const a=yaw+mx*.16+Math.sin(t*.17)*.055,b=pitch+my*.10;
        // Orbit camera around the shared origin; object positions are in world coordinates.
        const cam=[Math.sin(a)*dist,-Math.sin(b)*Math.cos(a)*dist,Math.cos(b)*Math.cos(a)*dist];
        gl.uniform3f(loc.camera,...cam);gl.uniform2f(loc.viewAngles,-a,-b);
        gl.uniform1f(loc.zoom,Math.min(3.95,3.65*w/h));gl.uniform1f(loc.time,t);gl.uniform1f(loc.chapter,ch);gl.uniform1f(loc.illum,illum);
        const count=small?5:7, opacity=blend(.72,.90,heroVisible),offsetX=sx*(small?.20:.88),objects=[];
        for(let i=0;i<count;i++){
          const q=i-(count-1)/2,z=q*spread,theta=q*fan;
          const x=offsetX+Math.sin(theta)*(.48+fan),y=sy+Math.sin(theta*1.2)*.16;
          const off=[x,y,z],r=[-.11+q*.025, .12+q*.035,roll+theta*.60];
          const distance=Math.hypot(cam[0]-x,cam[1]-y,cam[2]-z);objects.push({off,r,distance,scale:aperture*(1-q*.035),i});
        }
        // Draw distant frames first for stable translucent edges; opaque depth remains enabled.
        objects.sort((a,b)=>b.distance-a.distance);
        for(const o of objects){gl.uniform3f(loc.rot,...o.r);gl.uniform3f(loc.offset,...o.off);gl.uniform1f(loc.scale,o.scale);gl.uniform1f(loc.opacity,opacity*(.73+o.i/count*.27));gl.drawArrays(gl.TRIANGLES,0,vertices.length/7);}
        return true;
      }};
    }catch(e){return null;}
  }
  const webgl=makeWebGL();if(!webgl)root.dataset.sgRenderer='canvas';

  function project(x,y,z,ay,ax,scale,cx,cy){const ca=Math.cos(ay),sa=Math.sin(ay),cb=Math.cos(ax),sb=Math.sin(ax);const X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cb-Z*sb,D=y*sb+Z*cb;const f=5/(5-D);return [cx+X*f*scale,cy+Y*f*scale];}
  function path(points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
  const mix=(a,b,t)=>a+(b-a)*t;
  function draw(){const small=w<768,t=reduce.matches?0:clock,chapter=reduce.matches?0:position;
    const p=scenePose(chapter);root.style.setProperty('--sg-light-x',`${50+p[3]*16}%`);root.style.setProperty('--sg-light-y',`${46-p[4]*20}%`);
    const heroRect=hero.getBoundingClientRect(), heroVisible=Math.max(0,Math.min(1,heroRect.bottom/h));
    if(webgl?.draw(t,chapter,reduce.matches?0:mx,reduce.matches?0:my,heroVisible))return;
    ctx.clearRect(0,0,w,h);
    const [yaw,pitch,dist,sx,sy,roll,spread,fan,aperture,illum]=scenePose(chapter);
    const scale=Math.min(w*(small?.35:.23),h*.35)*aperture*6.8/dist,cx=w*.5+sx*Math.min(w*.18,180)*(small?.20:1),cy=h*.5-sy*h*.12;
    const ay=-yaw+Math.sin(t*.17)*.055+(reduce.matches?0:mx*.16),ax=pitch+(reduce.matches?0:my*.10);
    const bloom=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(100,scale*1.9));bloom.addColorStop(0,'rgba(18,195,255,.095)');bloom.addColorStop(1,'rgba(18,195,255,0)');ctx.fillStyle=bloom;ctx.fillRect(0,0,w,h);
    // Slightly offset solid and open planes; the stack changes spacing and angle by chapter.
    const count=small?5:7, gap=spread*.7;
    const planes=Array.from({length:count},(_,i)=>{const q=i-(count-1)/2,z=q*gap,s=1-q*.035,r=roll+q*fan*.60;const ox=Math.sin(q*fan)*.28;const points=outline.map(([x,y])=>project((x*Math.cos(r)-y*Math.sin(r))*s+ox,(x*Math.sin(r)+y*Math.cos(r))*s,z,ay,ax,scale,cx,cy));return {i,z,s,points};});
    for(const p of planes){const a=(.12+p.i/count*.15)*(.40+heroVisible*.60);path(p.points);ctx.fillStyle=`rgba(17,37,46,${a*.65})`;ctx.fill();ctx.strokeStyle=`rgba(18,195,255,${a})`;ctx.lineWidth=p.i===count-1?1.6:.8;ctx.stroke();
      if(p.i===count-1||p.i%3===0){const center=p.points.reduce((a,b)=>[a[0]+b[0]/p.points.length,a[1]+b[1]/p.points.length],[0,0]);const inner=p.points.map(([x,y])=>[center[0]+(x-center[0])*.91,center[1]+(y-center[1])*.91]);path(inner);ctx.strokeStyle=`rgba(122,225,255,${a*.65})`;ctx.lineWidth=.7;ctx.stroke();}
    }
    // Four edge traces and light pulses make the change in depth legible.
    for(const j of [0,2,4,6]){ctx.beginPath();planes.forEach((p,i)=>i?ctx.lineTo(...p.points[j]):ctx.moveTo(...p.points[j]));ctx.strokeStyle='rgba(18,195,255,.25)';ctx.lineWidth=.8;ctx.stroke();const pulse=(t*.31+j*.19)%1,ix=pulse*(planes.length-1),i=Math.floor(ix),f=ix-i,a=planes[i].points[j],b=planes[Math.min(i+1,planes.length-1)].points[j];const x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);ctx.fillStyle='#91e7ff';ctx.shadowColor='#12c3ff';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
    // Quiet calibration marks, not fake scan readings.
    ctx.strokeStyle='rgba(18,195,255,.12)';ctx.lineWidth=.7;const step=small?32:45;
    for(let x=cx%step;x<w;x+=step){for(const y of [h*.18,h*.82]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+4);ctx.stroke();}}
  }
  function tick(now){frame=0;if(paused()||document.hidden)return;const dt=last?Math.min(50,now-last):16;last=now;clock+=dt/1000;const ease=1-Math.exp(-dt/230);position=mix(position,target,ease);mx=mix(mx,px,ease);my=mix(my,py,ease);draw();request();}
  function request(){if(!frame&&!paused()&&!document.hidden)frame=requestAnimationFrame(tick);}
  let pending=false;function onScroll(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;measure();});}
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('pointerleave',()=>{px=0;py=0;},{passive:true});
  window.addEventListener('pointermove',e=>{if(!paused()&&fine.matches){px=e.clientX/w-.5;py=e.clientY/h-.5;}},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0;}else{measure();request();}});
  const projects=document.getElementById('projectsContainer');projects?.addEventListener('pointermove',e=>{if(paused()||!fine.matches)return;const tile=e.target.closest('.project-tile');if(!tile)return;const r=tile.getBoundingClientRect();tile.style.setProperty('--sg-x',`${(e.clientX-r.left)/r.width*100}%`);tile.style.setProperty('--sg-y',`${(e.clientY-r.top)/r.height*100}%`);},{passive:true});
  if('ResizeObserver' in window){const observer=new ResizeObserver(onScroll);chapters.forEach(c=>observer.observe(c.el));}
  resize();position=target;motionState();
})();
