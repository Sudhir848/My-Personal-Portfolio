/* SG / Through the Layers. Decorative perspective-projected geometry; no telemetry, no network calls. */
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
  function project(x,y,z,ay,ax,scale,cx,cy){const ca=Math.cos(ay),sa=Math.sin(ay),cb=Math.cos(ax),sb=Math.sin(ax);const X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cb-Z*sb,D=y*sb+Z*cb;const f=5/(5-D);return [cx+X*f*scale,cy+Y*f*scale];}
  function path(points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
  const mix=(a,b,t)=>a+(b-a)*t;
  function draw(){ctx.clearRect(0,0,w,h);const off=paused(),small=w<768,t=off?0:clock,chapter=off?0:position;
    const heroRect=hero.getBoundingClientRect(), heroVisible=Math.max(0,Math.min(1,heroRect.bottom/h));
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
