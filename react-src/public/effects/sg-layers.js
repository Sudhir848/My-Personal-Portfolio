/* SG / Through the Layers — Phase 3. Native WebGL with the prior Canvas fallback. No telemetry or network calls. */
(() => {
  'use strict';
  const root=document.documentElement;
  const chapterData=[['welcome-section','Welcome'],['about','About'],['skills','Skills'],['experience','Experience'],['academic-foundation','Education'],['projects','Projects'],['resume','Résumés'],['contact','Contact']];
  const chapters=chapterData.map(([id,label])=>({el:document.getElementById(id),label})).filter(c=>c.el);
  const hero=document.getElementById('welcome-section');
  if(!hero||!chapters.length||document.getElementById('sg-spatial-scene'))return;
  const canvas=document.createElement('canvas');canvas.id='sg-spatial-scene';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(!ctx)return;
  document.body.prepend(canvas);root.classList.add('sg-layers');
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
  const motion=document.createElement('button');motion.type='button';motion.className='sg-motion';hero.append(motion);
  const paused=()=>reduce.matches||manualPause;
  function motionState(){const off=paused();motion.textContent=reduce.matches?'Motion reduced':off?'Resume motion':'Pause motion';motion.disabled=reduce.matches;root.classList.toggle('sg-motion-paused',off);if(off){cancelAnimationFrame(frame);frame=0;draw();}else request();}
  motion.addEventListener('click',()=>{manualPause=!manualPause;motionState();});reduce.addEventListener('change',motionState);
  function resize(){ratio=Math.min(window.devicePixelRatio||1,1.5);w=window.innerWidth;h=window.innerHeight;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);measure();draw();}
  function measure(){const y=window.scrollY, marker=y+Math.min(h*.40,300), starts=chapters.map(c=>c.el.getBoundingClientRect().top+y);let i=0;while(i<starts.length-1&&marker>=starts[i+1])i++;if(y+ h>=document.documentElement.scrollHeight-8)i=chapters.length-1;target=i+Math.min(1,Math.max(0,(marker-starts[i])/(Math.max(1,(starts[i+1]||document.documentElement.scrollHeight)-starts[i]))));if(i===chapters.length-1)target=i;
    progress.firstChild.style.transform=`scaleX(${Math.max(0,Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-h)))})`;
    if(i!==current){chapters.forEach((c,j)=>{c.el.classList.toggle('sg-current',j===i);if(j===i)links[j].setAttribute('aria-current','location');else links[j].removeAttribute('aria-current');});current=i;}
  }
  // All geometry is decorative. Chamfered planes suggest depth without representing skills or security events.
  const outline=[[-1,-.66],[.64,-.66],[1,-.30],[1,.48],[.78,.66],[-.64,.66],[-1,.30],[-1,-.42]];
  // Independent WebGL renderer. Original Canvas 2D remains the offline fallback.
  function makeWebGL(){
    const c=document.createElement('canvas');c.id='sg-webgl-scene';c.setAttribute('aria-hidden','true');
    let gl;try{gl=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});}catch(e){return null;}if(!gl)return null;
    const vertex=`attribute vec3 p;attribute vec3 n;attribute float edge;uniform vec3 rot,offset;uniform float aspect,zoom;varying vec3 N,P;varying float E;
    vec3 spin(vec3 v){float a=rot.x,b=rot.y,d=rot.z;v=vec3(v.x,v.y*cos(a)-v.z*sin(a),v.y*sin(a)+v.z*cos(a));v=vec3(v.x*cos(b)+v.z*sin(b),v.y,-v.x*sin(b)+v.z*cos(b));return vec3(v.x*cos(d)-v.y*sin(d),v.x*sin(d)+v.y*cos(d),v.z);}
    void main(){vec3 v=spin(p)+offset;N=spin(n);P=v;E=edge;float z=5.8-v.z;gl_Position=vec4(v.x*zoom/aspect,v.y*zoom,1.025*z-.405,z);}`;
    const fragment=`precision mediump float;varying vec3 N,P;varying float E;uniform float time,opacity,chapter;void main(){vec3 normal=normalize(N);if(!gl_FrontFacing)normal=-normal;vec3 view=normalize(vec3(0.,0.,5.8)-P);float rim=pow(1.-abs(dot(normal,view)),2.);float light=max(0.,dot(normal,normalize(vec3(-.6,.8,1.))));float spec=pow(max(0.,dot(normal,normalize(view+normalize(vec3(-.6,.8,1.))))),24.);float sweep=pow(.5+.5*cos(P.z*3.5-P.y*1.7-time*.8+chapter),12.);vec3 graphite=vec3(.055,.075,.09);vec3 cyan=vec3(.071,.765,1.);vec3 col=graphite+cyan*(.06+light*.14+rim*.2+spec*.33+sweep*.12);col=mix(col,cyan*(.52+light*.28+sweep*.20),E*.82);gl_FragColor=vec4(col,opacity*(.40+E*.48+rim*.1));}`;
    function compile(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
    try{const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment),program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);
      const loc={};for(const key of ['rot','offset','aspect','zoom','time','opacity','chapter'])loc[key]=gl.getUniformLocation(program,key);
      const vertices=[];function tri(a,b,d,e){const u=b.map((v,i)=>v-a[i]),v=d.map((x,i)=>x-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(x=>x/l);for(const p of [a,b,d])vertices.push(...p,...n,e);}
      function quad(a,b,d,e,edge){tri(a,b,d,edge);tri(a,d,e,edge);}
      // Chamfered, open-centered extruded frames with beveled rims; angular forms echo the SG mark.
      const poly=[[-1,-.66],[.64,-.66],[1,-.30],[1,.48],[.78,.66],[-.64,.66],[-1,.30],[-1,-.42]];
      const pt=(i,s,z)=>[poly[i%8][0]*s,poly[i%8][1]*s,z];
      for(let i=0;i<8;i++){let j=i+1;for(const sign of [-1,1]){let z=sign*.065,b=sign*.10;quad(pt(i,.97,z),pt(j,.97,z),pt(j,.92,b),pt(i,.92,b),1);quad(pt(i,.92,b),pt(j,.92,b),pt(j,.70,b),pt(i,.70,b),.12);quad(pt(i,.70,b),pt(j,.70,b),pt(j,.66,z),pt(i,.66,z),.85);}quad(pt(i,.97,-.065),pt(j,.97,-.065),pt(j,.97,.065),pt(i,.97,.065),.22);quad(pt(i,.66,.065),pt(j,.66,.065),pt(j,.66,-.065),pt(i,.66,-.065),.35);}
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);for(const [name,count,start] of [['p',3,0],['n',3,12],['edge',1,24]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,count,gl.FLOAT,false,28,start);}
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
      document.body.prepend(c);canvas.style.display='none';root.dataset.sgRenderer='webgl';let lost=false;
      c.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;c.style.display='none';canvas.style.display='block';root.dataset.sgRenderer='canvas';draw();});
      c.addEventListener('webglcontextrestored',()=>{/* keep stable fallback until page reload */});
      return {draw(t,ch,mx,my,heroVisible){if(lost)return false;const d=Math.min(devicePixelRatio||1,w<768?1:1.35,Math.sqrt(2200000/Math.max(1,w*h))),cw=Math.max(1,Math.round(w*d)),hh=Math.max(1,Math.round(h*d));if(c.width!==cw||c.height!==hh){c.width=cw;c.height=hh;}gl.viewport(0,0,cw,hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(loc.aspect,w/h);gl.uniform1f(loc.zoom,w<768?Math.min(3.0,4.4*w/h):4.6);gl.uniform1f(loc.time,t);gl.uniform1f(loc.chapter,ch);
        const count=w<768?6:9;const later=1-heroVisible;const angle=.28+ch*.48+mx*.28+Math.sin(t*.25)*.11;const pitch=-.16+Math.sin(ch*.9)*.27+my*.2;const spread=.33+.17*Math.sin(ch*.8);const side=w<768?0:later*Math.sin(ch*.95)*1.35;const opacity=.65+heroVisible*.30;
        for(let i=0;i<count;i++){const z=(i-(count-1)/2)*spread;const phase=i*.14+ch*.5;const x=side+z*Math.sin(angle)*.72+Math.sin(phase)*later*.24;const y=z*Math.sin(pitch)*.5+later*Math.cos(phase)*.22;gl.uniform3f(loc.rot,pitch,angle+i*.035,.06+Math.sin(ch*.68)*.24+i*.045);gl.uniform3f(loc.offset,x,y,z*Math.cos(angle)*.83+Math.sin(ch*.55)*.35);gl.uniform1f(loc.opacity,opacity*(.62+i/count*.38));gl.drawArrays(gl.TRIANGLES,0,vertices.length/7);}return true;}};
    }catch(e){return null;}
  }
  const webgl=makeWebGL();if(!webgl)root.dataset.sgRenderer='canvas';

  function project(x,y,z,ay,ax,scale,cx,cy){const ca=Math.cos(ay),sa=Math.sin(ay),cb=Math.cos(ax),sb=Math.sin(ax);const X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cb-Z*sb,D=y*sb+Z*cb;const f=5/(5-D);return [cx+X*f*scale,cy+Y*f*scale];}
  function path(points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
  const mix=(a,b,t)=>a+(b-a)*t;
  function draw(){const off=paused(),small=w<768,t=off?0:clock,chapter=off?0:position;
    const heroRect=hero.getBoundingClientRect(), heroVisible=Math.max(0,Math.min(1,heroRect.bottom/h));
    if(webgl?.draw(t,chapter,off?0:mx,off?0:my,heroVisible))return;
    ctx.clearRect(0,0,w,h);
    const scale=Math.min(w*(small?.40:.27),h*.43), cx=w*.5+(small?0:(1-heroVisible)*Math.min(w*.30,400)*Math.cos(chapter*.85)),cy=h*(small?.52:.5);
    const ay=.36+Math.sin(t*.20)*.15+mx*.13+chapter*.29,ax=-.19+Math.sin(chapter*.9)*.22+my*.10;
    const bloom=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(100,scale*1.9));bloom.addColorStop(0,'rgba(18,195,255,.095)');bloom.addColorStop(1,'rgba(18,195,255,0)');ctx.fillStyle=bloom;ctx.fillRect(0,0,w,h);
    // Slightly offset solid and open planes; the stack changes spacing and angle by chapter.
    const count=small?7:10, gap=.22+Math.sin(chapter*.7)*.055;
    const planes=Array.from({length:count},(_,i)=>{const z=(i-(count-1)/2)*gap;const s=1+Math.sin(i*.65+chapter)*.055;return {i,z,s,points:outline.map(([x,y])=>project(x*s,y*s,z,ay,ax,scale,cx,cy))};});
    for(const p of planes){const a=(.12+p.i/count*.15)*(.40+heroVisible*.60);path(p.points);ctx.fillStyle=`rgba(17,37,46,${a*.65})`;ctx.fill();ctx.strokeStyle=`rgba(18,195,255,${a})`;ctx.lineWidth=p.i===count-1?1.6:.8;ctx.stroke();
      if(p.i===count-1||p.i%3===0){const inner=outline.map(([x,y])=>project(x*p.s*.91,y*p.s*.91,p.z,ay,ax,scale,cx,cy));path(inner);ctx.strokeStyle=`rgba(122,225,255,${a*.65})`;ctx.lineWidth=.7;ctx.stroke();}
    }
    // Four edge traces and light pulses make the change in depth legible.
    for(const j of [0,2,4,6]){ctx.beginPath();planes.forEach((p,i)=>i?ctx.lineTo(...p.points[j]):ctx.moveTo(...p.points[j]));ctx.strokeStyle='rgba(18,195,255,.25)';ctx.lineWidth=.8;ctx.stroke();const pulse=(t*.31+j*.19)%1,ix=pulse*(planes.length-1),i=Math.floor(ix),f=ix-i,a=planes[i].points[j],b=planes[Math.min(i+1,planes.length-1)].points[j];const x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);ctx.fillStyle='#91e7ff';ctx.shadowColor='#12c3ff';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
    // Quiet calibration marks, not fake scan readings.
    ctx.strokeStyle='rgba(18,195,255,.12)';ctx.lineWidth=.7;const step=small?32:45;
    for(let x=cx%step;x<w;x+=step){for(const y of [h*.18,h*.82]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+4);ctx.stroke();}}
  }
  function tick(now){frame=0;if(paused()||document.hidden)return;const dt=last?Math.min(50,now-last):16;last=now;clock+=dt/1000;position=mix(position,target,.055);mx=mix(mx,px,.065);my=mix(my,py,.065);draw();request();}
  function request(){if(!frame&&!paused()&&!document.hidden)frame=requestAnimationFrame(tick);}
  let pending=false;function onScroll(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;measure();});}
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('pointermove',e=>{if(!paused()&&fine.matches){px=e.clientX/w-.5;py=e.clientY/h-.5;}},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0;}else{measure();request();}});
  const projects=document.getElementById('projectsContainer');projects?.addEventListener('pointermove',e=>{if(paused()||!fine.matches)return;const tile=e.target.closest('.project-tile');if(!tile)return;const r=tile.getBoundingClientRect();tile.style.setProperty('--sg-x',`${(e.clientX-r.left)/r.width*100}%`);tile.style.setProperty('--sg-y',`${(e.clientY-r.top)/r.height*100}%`);},{passive:true});
  if('ResizeObserver' in window){const observer=new ResizeObserver(onScroll);chapters.forEach(c=>observer.observe(c.el));}
  resize();position=target;motionState();
})();
