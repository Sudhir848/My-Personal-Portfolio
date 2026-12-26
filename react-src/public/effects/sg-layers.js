/* SG — Hidden World 3.19. Portfolio project screenshot layout on 3.18.
 * Original professional content remains in the original DOM and projects.json. No WebGL, no telemetry. */
(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.getElementById('welcome-section');
  if (!hero || document.getElementById('rf-stage')) return;
  const source = document.currentScript?.src || new URL('effects/sg-layers.js', document.baseURI).href;
  const assets = new URL('hidden-world/', source);
  // Refresh the companion public stylesheet if an earlier version is still cached.
  for (const link of document.querySelectorAll('link[rel~="stylesheet"][href]')) {
    const url = new URL(link.href, document.baseURI);
    if (url.origin === new URL(source).origin && url.pathname.endsWith('/effects/sg-layers.css')) {
      if (url.searchParams.get('sg-ui') !== '3.19') {
        url.searchParams.set('sg-ui', '3.19'); link.href = url.href;
      }
    }
  }
  // Native form fields can match :focus-visible even after a mouse click.
  document.addEventListener('pointerdown', () => root.classList.add('hw-pointer-input'), true);
  document.addEventListener('keydown', e => {
    if (!e.ctrlKey && !e.metaKey && !e.altKey && ['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' ','Home','End'].includes(e.key)) root.classList.remove('hw-pointer-input');
  }, true);

  const chapterData = [
    ['welcome-section','Welcome','The valley','Explore the Hidden World.'],
    ['about','About me','The study','Get to know the person behind the portfolio.'],
    ['skills','Skills and technologies','The workshop','Explore technologies I have used.'],
    ['experience','Experience','Records','Read my existing professional experience.'],
    ['academic-foundation','Academic foundation','Library','Explore my academic background.'],
    ['projects','Featured projects','Project archive','Browse the original project archive.'],
    ['resume','Résumés','Document desk','Choose the résumé relevant to your role.'],
    ['contact','Contact','The outlook','Get in touch.']
  ];
  const chapters = chapterData.map(([id,label,scene,description])=>({el:document.getElementById(id),id,label,scene,description})).filter(c=>c.el);
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
  const btn=(cls,text)=>{const e=make('button',cls,text);e.type='button';return e;};
  const anchor=(cls,text,hash)=>{const e=make('a',cls,text);e.href='#'+hash;return e;};
  // Local decorative layers, aligned to the same 1280 x 720 artwork as the click targets.
  // The river paths stop at the bridges, so their reflections never animate over the wood.
  function ambient(kind, heroLayer=false){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','hw-ambient');svg.setAttribute('viewBox','0 0 1280 720');
    svg.setAttribute('preserveAspectRatio',heroLayer?'xMidYMid slice':'none');
    svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    const id=heroLayer?'hw-hero':'hw-room';
    const defs=`<defs><radialGradient id="${id}-mist"><stop stop-color="#b8d7e2" stop-opacity=".14"/><stop offset="1" stop-color="#b8d7e2" stop-opacity="0"/></radialGradient><radialGradient id="${id}-warm"><stop stop-color="#ffe1a3" stop-opacity=".26"/><stop offset="1" stop-color="#ffe1a3" stop-opacity="0"/></radialGradient><radialGradient id="${id}-screen"><stop stop-color="#70d8ee" stop-opacity=".16"/><stop offset="1" stop-color="#70d8ee" stop-opacity="0"/></radialGradient></defs>`;
    const ellipse=(x,y,rx,ry,gradient)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-${gradient})"/>`;
    if(kind==='valley'){
      const paths=['M648 280 Q608 305 609 331 Q612 345 618 351','M643 392 Q675 417 661 458 Q644 494 642 525','M650 580 Q647 626 622 676 L607 713'];
      const water=paths.map(d=>`<path d="${d}"/>`).join('');
      svg.innerHTML=defs+`<g class="hw-mist">${ellipse(130,227,180,48,'mist')}${ellipse(1110,182,230,58,'mist')}</g><g class="hw-river" fill="none" stroke="#a4d9e4" stroke-linecap="round" stroke-width="2" stroke-dasharray="5 37 12 44" opacity=".30">${water}</g><g class="hw-river hw-river-secondary" fill="none" stroke="#91c8d9" stroke-linecap="round" stroke-width="1.4" stroke-dasharray="9 29 3 57" opacity=".18" transform="translate(7 0)">${water}</g><g class="hw-warm">${[[454,322],[502,322],[765,321],[819,321],[414,479],[477,479],[806,472],[877,472],[640,251]].map(([x,y])=>ellipse(x,y,19,14,'warm')).join('')}</g>`;
    }else{
      const monitor=['workshop','projects','outlook'].includes(kind);
      svg.innerHTML=defs+`<g class="hw-room-light">${ellipse(447,348,102,90,'warm')}</g>`+(monitor?`<g class="hw-screen-light">${ellipse(642,315,115,61,'screen')}</g>`:'');
    }
    return svg;
  }
  const updateVisibility=()=>root.classList.toggle('hw-tab-hidden',document.hidden);
  document.addEventListener('visibilitychange',updateVisibility);updateVisibility();
  let worldActive=false, quick=reduce.matches, manualPause=false, reveal=false, w=1,h=1,position=0,target=0,current=-1,percent=0,frame=0,scrollPending=false,last=0,dirty=true;
  // Chapter and archive semantics inherited from Phase 5; the old scene is no longer initialized.
  root.classList.add('sg-layers','sg-refraction','hw-theme');
  root.dataset.sgPhase='hidden-world';root.dataset.sgRevision='3.19';root.dataset.sgRenderer='rendered-3d';
  const stage=make('div');stage.id='rf-stage';stage.setAttribute('aria-hidden','true');
  document.body.prepend(stage);stage.append(ambient('valley',true));stage.style.backgroundImage=`url('${new URL('rendered/valley.webp',assets).href}')`;
  const skip=anchor('rf-skip','Skip to portfolio content','about');document.body.prepend(skip);
  const brand=document.getElementById('brand-logo');if(brand){const originalLogo=new URL('../images/logo.png',source).href;const fallback=()=>{if(brand.src!==originalLogo)brand.src=originalLogo;};brand.addEventListener('error',fallback);if(brand.complete&&!brand.naturalWidth)fallback();}
  const greeting=hero.querySelector('#greeting-message');
  if(greeting&&!greeting.textContent.trim()){const hours=new Date().getHours();greeting.textContent=hours<12?'Good Morning!':hours<18?'Good Afternoon!':'Good Evening!';}
  const name=hero.querySelector('#welcome-name');if(name&&!name.textContent.trim())name.textContent=name.dataset.originalText||'';
  const eyebrow=make('p','rf-eyebrow rf-scene-ui','Hidden World / An interactive portfolio');hero.prepend(eyebrow);
  const tagline=make('p','rf-tagline rf-scene-ui','There’s more to discover.');
  const actions=make('div','rf-actions rf-scene-ui');actions.append(anchor('rf-action primary','Explore portfolio ↓','about'),anchor('rf-action','View résumés','resume'));hero.append(tagline,actions);
  const arrow=hero.querySelector('#down-arrow');if(arrow){arrow.tabIndex=0;arrow.setAttribute('role','button');arrow.setAttribute('aria-label','Explore About me');arrow.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();arrow.click();}});}
  hero.append(make('span','rf-scroll-note rf-scene-ui','Scroll for the standard portfolio'));
  chapters.slice(1).forEach((c,i)=>{const e=make('span','rf-label',`${String(i+2).padStart(2,'0')} / ${c.scene}`);e.setAttribute('aria-hidden','true');c.el.prepend(e);});
  const rail=make('aside','rf-rail rf-scene-ui');rail.setAttribute('aria-label','Portfolio navigation');
  const title=make('div','rf-rail-title','Portfolio');const sceneTitle=make('strong','',chapters[0].scene);title.append(sceneTitle);
  const meter=make('div','rf-meter');meter.setAttribute('aria-hidden','true');const pct=make('span','','00%');const track=make('div','rf-meter-track');track.append(make('span'));meter.append(pct,track);
  const railBottom=make('div','rf-rail-bottom');const lens=btn('','Explore world');lens.setAttribute('aria-pressed','false');const description=make('p','',chapters[0].description);const discovery=anchor('','Open project archive','projects');railBottom.append(lens,description,discovery);rail.append(title,meter,railBottom);document.body.append(rail);
  const controls=make('div','rf-controls');controls.setAttribute('role','group');controls.setAttribute('aria-label','Portfolio viewing options');
  const mode=btn('rf-mode','Quick view');const motion=btn('rf-motion','Pause motion');const resume=anchor('','Résumés','resume');controls.append(mode,motion,resume);document.body.append(controls);
  const notices=make('span','rf-notice');notices.setAttribute('role','status');controls.append(notices);
  const paused=()=>manualPause||reduce.matches;
  const motionHelp='Controls the cursor blink, scroll arrow, hover movement, animated scrolling, ambient water and light, scene transitions and journal page turns.';
  motion.title=motionHelp;motion.setAttribute('aria-description',motionHelp);
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  function updateControls(){
    const wasPaused=root.classList.contains('sg-motion-paused');
    root.classList.toggle('sg-quick',quick);root.classList.toggle('sg-explore',!quick);root.classList.toggle('sg-motion-paused',paused());
    if(wasPaused!==paused()) document.dispatchEvent(new CustomEvent('sg:motionchange',{detail:{paused:paused()}}));
    stage.hidden=quick||worldActive;mode.textContent=quick?'Full view':'Quick view';mode.setAttribute('aria-pressed',String(quick));
    motion.textContent=reduce.matches?'Motion reduced':manualPause?'Resume motion':'Pause motion';motion.disabled=reduce.matches;motion.hidden=false;motion.setAttribute('aria-pressed',String(paused()));
    root.dataset.sgMode=quick?'quick':'explore';
  }
  function go(id,focus=false,instant=false){const el=document.getElementById(id);if(!el)return;const navbar=document.getElementById('navbar');const label=el.querySelector(':scope > .rf-label');const heading=el.querySelector(':scope > h2, h2');const anchor=label?.getClientRects().length?label:heading||el;const gap=parseFloat(getComputedStyle(root).getPropertyValue('--hw-nav-gap'))||36;const offset=Math.max(0,Math.ceil(navbar?.getBoundingClientRect().bottom||0))+gap;const y=id==='welcome-section'?0:window.scrollY+anchor.getBoundingClientRect().top-offset;const previous=root.style.scrollBehavior;root.style.scrollBehavior='auto';window.scrollTo({top:Math.max(0,y),behavior:instant||paused()?'instant':'smooth'});root.style.scrollBehavior=previous;if(focus){el.tabIndex=-1;el.focus({preventScroll:true});}}
  for(const e of [skip,...actions.querySelectorAll('a:not(.primary)'),discovery,resume])e.addEventListener('click',ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();go(e.hash.slice(1),true);});
  mode.addEventListener('click',()=>{notices.textContent='';const id=chapters[Math.max(0,current)].id;quick=!quick;stop();updateControls();requestAnimationFrame(()=>{go(id,false,true);measure();position=target;dirty=true;draw();request();});});
  motion.addEventListener('click',()=>{manualPause=!manualPause;updateControls();if(paused())stop();else{dirty=true;request();}});
  reduce.addEventListener('change',()=>{if(reduce.matches){stop();}updateControls();measure();position=target;dirty=true;draw();request();});
  lens.hidden=true; rail.hidden=true;
  // The Hidden World uses static local scene art. No frame loader, render loop or WebGL.
  function prefetch(){}
  function measure(){if(worldActive)return;const y=window.scrollY,marker=y+Math.min(h*.38,280);const starts=chapters.map((c,i)=>i===0?0:c.el.getBoundingClientRect().top+y);let i=0;while(i<starts.length-1&&marker>=starts[i+1])i++;if(y+h>=root.scrollHeight-5)i=chapters.length-1;const next=starts[i+1]||root.scrollHeight;target=i===0?clamp(y/Math.max(1,starts[1]-Math.min(h*.38,280))):i===chapters.length-1?i:i+clamp((marker-starts[i])/Math.max(1,next-starts[i]));percent=clamp(y/Math.max(1,root.scrollHeight-h));pct.textContent=`${String(Math.round(percent*100)).padStart(2,'0')}%`;controls.style.setProperty('--rf-overall',String(percent));track.style.setProperty('--rf-progress',`${percent*100}%`);
    stage.dataset.ambientActive=String(i===0);if(i!==current){notices.textContent='';current=i;root.dataset.sgChapter=String(i+1);rail.dataset.chapter=String(i+1);sceneTitle.textContent=chapters[i].scene;description.textContent=chapters[i].description;lens.hidden=true;discovery.hidden=i===5;chapters.forEach((c,j)=>c.el.classList.toggle('sg-current',i===j));if(reduce.matches)position=i;}
    dirty=true;if(!quick){prefetch(target*8);if(reduce.matches)draw();else if(!manualPause)request();}}
  function resize(){w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);measure();}
  function onScroll(){if(scrollPending)return;scrollPending=true;requestAnimationFrame(()=>{scrollPending=false;measure();});}
  function draw(){} function request(){}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',resize,{passive:true});
  const projects=document.getElementById('projectsContainer');if(projects){
    const decorate=()=>{const tiles=projects.querySelectorAll('.project-tile');tiles.forEach((tile,i)=>tile.dataset.sgArchiveIndex=`${String(i+1).padStart(2,'0')} / ${String(tiles.length).padStart(2,'0')}`);};decorate();new MutationObserver(decorate).observe(projects,{childList:true});
    projects.addEventListener('pointermove',e=>{if(paused()||!fine.matches)return;const tile=e.target.closest('.project-tile');if(!tile)return;const r=tile.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);tile.style.setProperty('--sg-x',`${x*100}%`);tile.style.setProperty('--sg-y',`${y*100}%`);tile.style.setProperty('--sg-dx',`${(x-.5)*-8}px`);tile.style.setProperty('--sg-dy',`${(y-.5)*-8}px`);},{passive:true});
    projects.addEventListener('pointerout',e=>{const tile=e.target.closest('.project-tile');if(tile&&(!e.relatedTarget||!tile.contains(e.relatedTarget)))for(const key of ['--sg-x','--sg-y','--sg-dx','--sg-dy'])tile.style.removeProperty(key);},{passive:true});
  }
  if('ResizeObserver'in window){const observer=new ResizeObserver(onScroll);chapters.forEach(c=>observer.observe(c.el));}
  // One connected valley, with independently inspectable objects. The ordinary portfolio remains in place.
  const places=[
    {name:'The Hidden Valley',art:'valley',caption:'Choose a building or follow a trail. Every location is open.',spots:[['Personal study',1,35.0,63.87],['Technical workshop',2,37.45,42.71],['Records & library',3,62.6,42.98],['Project archive',4,65.53,62.6],['The outlook',5,50.0,30.03]]},
    {name:'The personal study',art:'study',caption:'Look around the desk. Open the journal or inspect the photograph.',spots:[['Open journal · About me','journal',49.39,60.01],['Examine photograph','photo',63.31,53.1],['Technical workshop',2,20.19,50.28]]},
    {name:'The technical workshop',art:'workshop',caption:'Explore the computer, drawers or notebook. Each opens a different collection.',spots:[['Technology index','tools',50.0,43.97],['Technology icons','tools:icons',33.25,74.91],['Security & Networking','tools:group-0',66.75,74.91],['Malware & Reverse Engineering','tools:group-1',59.08,60.01]]},
    {name:'Records & library',art:'records',caption:'Choose a cabinet, or open an academic volume. Records preserve the original wording.',spots:[['Experience files','experience',42.1,49.4],['Academic records','education',57,49.4],['Earlier education','education:earlier',79.41,50.01],['Project archive',4,50,61.0]]},
    {name:'The project archive',art:'projects',caption:'Use the computer to browse the real projects, or open the documents on the desk.',spots:[['Open project computer','projects',50.0,42.86],['Résumé folders','resumes',66.2,59.96],['Records & library',3,32.76,74.91]]},
    {name:'The outlook',art:'outlook',caption:'Get in touch, or return to explore anywhere in the valley.',spots:[['Communication desk','contact',50.56,44.89],['View résumés','resumes',63.82,60.06],['Return to valley',0,20.22,51.15]]}
  ];
  const world=make('div','rf-world hw-world');world.id='rf-world';world.hidden=true;world.setAttribute('role','dialog');world.setAttribute('aria-modal','true');world.setAttribute('aria-labelledby','hw-title');
  const head=make('header','hw-head');const heading=make('div','hw-heading');heading.append(make('span','hw-kicker','SG / HIDDEN WORLD'));const titleEl=make('h2','','The Hidden Valley');titleEl.id='hw-title';titleEl.tabIndex=-1;heading.append(titleEl);
  const headActions=make('div','hw-head-actions');const back=btn('','← Back');const mapButton=btn('','Valley map');const worldMotion=btn('','Pause motion');const exit=btn('','Portfolio ↗');headActions.append(back,mapButton,worldMotion,exit);head.append(heading,headActions);
  const body=make('div','hw-body');const view=make('div','hw-view');const scene=make('div','hw-scene');const art=make('img','hw-art');art.alt='';art.draggable=false;const markers=make('div','hw-markers');let roomAmbient=ambient('valley');scene.append(art,roomAmbient,markers);view.append(scene);
  const prompt=make('p','hw-hint');prompt.setAttribute('aria-live','polite');const list=make('div','hw-list');const nav=make('nav','hw-nav');nav.setAttribute('aria-label','Jump to a location');const navButtons=places.map((p,i)=>{const b=btn('',p.name.replace(/^The /,''));b.title=['World map','About me','Skills and technologies','Experience and education','Projects and résumés','Contact'][i];b.addEventListener('click',()=>travel(i));nav.append(b);return b;});
  const foot=make('div','hw-footer');const progress=make('span','hw-progress');const direct=btn('hw-direct','Standard portfolio');direct.addEventListener('click',()=>exitWorld(true));foot.append(progress,direct);body.append(view,prompt,list,nav,foot);
  const inspect=make('div','hw-inspect');inspect.hidden=true;const object=make('div','hw-object');object.tabIndex=-1;const objBar=make('div','hw-object-bar');const objTitle=make('strong','');const close=btn('','← Return to scene');objBar.append(objTitle,close);const objContent=make('div','hw-object-content');object.append(objBar,objContent);inspect.append(object);world.append(head,body,inspect);document.body.append(world);
  const enter=btn('rf-enter','Explore world');controls.prepend(enter);const cta=actions.querySelector('.primary');cta.textContent='Explore my world ↗';
  const hotspot=btn('rf-entry-hotspot rf-scene-ui','Enter the Hidden World');hotspot.prepend(make('span','rf-entry-dot'));hotspot.hidden=true;hero.append(hotspot);
  let travelSerial=0,travelling=false;let place=0, history=[], visited=new Set(), discovered=new Set(), returnFocus=null, objFocus=null, savedScroll=0, savedOverflow='', moved=null, currentObject='', objectSerial=0, motionBefore=false;
  const bg=[document.querySelector('main'),document.querySelector('footer'),document.getElementById('navbar'),rail,controls,skip].filter(Boolean);let inertBefore=[];
  const artUrl=p=>new URL('rendered/'+(p==='study'?'study-aligned':p)+'.webp',assets).href;
  // Preload a bounded set of six local scene images, not a continuous video or shader.
  let scenePreloaded=false;function preloadScenes(){if(scenePreloaded)return;scenePreloaded=true;for(const p of places){const im=new Image();im.decoding='async';im.src=artUrl(p.art);}}
  function syncMotion(){worldMotion.textContent=reduce.matches?'Motion reduced':manualPause?'Resume motion':'Pause motion';worldMotion.disabled=reduce.matches;worldMotion.setAttribute('aria-pressed',String(paused()));worldMotion.title=motionHelp;worldMotion.setAttribute('aria-description',motionHelp);world.classList.toggle('hw-paused',paused());}
  function action(target){if(typeof target==='number')travel(target);else openObject(target);}
  // Marker positions are separate from the original object anchors.
  const markerPositions=[[[26,65],[29,42],[71,42],[75,64],[59,29]],[[40,67],[69,52],[13,50]],[[63,40],[25,78],[75,78],[69,60]],[[35,47],[65,47],[88,50],[50,69]],[[65,40],[74,60],[24,77]],[[64,43],[73,60],[12,51]]];
  function renderPlace(){
    const p=places[place];titleEl.textContent=p.name;art.src=artUrl(p.art);body.style.setProperty('--hw-scene-art',`url('${art.src}')`);inspect.style.backgroundImage=`linear-gradient(#08131ddd,#08131dba),url('${art.src}')`;prompt.textContent=p.caption;scene.dataset.environment=p.art;const nextAmbient=ambient(p.art);roomAmbient.replaceWith(nextAmbient);roomAmbient=nextAmbient;markers.replaceChildren();list.replaceChildren();
    p.spots.forEach(([label,target,x,y],index)=>{
      const b=btn('hw-marker','');b.dataset.target=String(target);const [mx,my]=markerPositions[place][index];b.style.setProperty('--x',mx+'%');b.style.setProperty('--y',my+'%');b.setAttribute('aria-label',label);const dot=make('span','hw-marker-dot',String(index+1));dot.setAttribute('aria-hidden','true');b.append(dot);b.addEventListener('click',()=>action(target));markers.append(b);
      const hit=btn('hw-object-hit','');hit.tabIndex=-1;hit.setAttribute('aria-label',label);hit.style.setProperty('--x',x+'%');hit.style.setProperty('--y',y+'%');hit.addEventListener('click',()=>{b.focus({preventScroll:true});action(target);});markers.prepend(hit);
      const meanings=['','About me','Skills & technologies','Experience & education','Projects & résumés','Contact'];const l=btn('hw-discovery-link',`${index+1}. ${label}${place===0&&typeof target==='number'?' · '+meanings[target]:''}`);l.dataset.target=String(target);l.addEventListener('click',()=>action(target));list.append(l);
      const highlight=()=>{b.classList.add('hw-highlight');l.classList.add('hw-highlight');};const clear=()=>{b.classList.remove('hw-highlight');l.classList.remove('hw-highlight');};for(const el of [b,l,hit]){el.addEventListener('pointerenter',highlight);el.addEventListener('pointerleave',clear);el.addEventListener('blur',clear);}
    });nav.hidden=place===0;navButtons.forEach((b,i)=>{if(i===place)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');b.classList.toggle('hw-visited',visited.has(i));});back.disabled=!history.length;mapButton.disabled=place===0;progress.textContent=`${visited.size} / ${places.length} locations visited · ${discovered.size} discoveries`;root.dataset.sgLocation=String(place);
  }
  function resetInteraction(){markers.inert=false;list.inert=false;nav.inert=false;body.inert=false;head.inert=false;travelling=false;}
  function cancelSceneMotion(){for(const el of [art,scene,object,...objContent.querySelectorAll('.hw-turn-leaf'),...world.querySelectorAll('.hw-camera-flight')])el.getAnimations().forEach(a=>a.cancel());world.querySelectorAll('.hw-camera-flight').forEach(el=>el.remove());}
  // A short, target-anchored image transition; navigation is never gated on an animation.
  function cameraFlight(host,src,spot,rect=null){
    if(paused()||!src||typeof art.animate!=='function')return;
    const shot=make('img','hw-camera-flight');shot.alt='';shot.draggable=false;shot.setAttribute('aria-hidden','true');shot.src=src;
    const [x,y]=spot?spot.slice(2,4):[50,50];shot.style.transformOrigin=`${x}% ${y}%`;
    if(rect){const bounds=host.getBoundingClientRect();Object.assign(shot.style,{left:`${rect.left-bounds.left}px`,top:`${rect.top-bounds.top}px`,width:`${rect.width}px`,height:`${rect.height}px`,right:'auto',bottom:'auto'});host.prepend(shot);}else host.insertBefore(shot,markers);
    const a=shot.animate([{opacity:1,transform:'scale(1)'},{opacity:.85,transform:'scale(1.13)',offset:.42},{opacity:0,transform:'scale(1.27)'}],{duration:340,easing:'cubic-bezier(.22,.65,.3,1)',fill:'both'});
    const cleanup=()=>shot.remove();a.onfinish=cleanup;a.oncancel=cleanup;
  }
  function travel(next,record=true){
    if(!worldActive||next===place||!places[next])return;
    const oldArt=art.src,spot=places[place].spots.find(v=>v[1]===next);
    closeObject(false);++travelSerial;cancelSceneMotion();resetInteraction();
    if(record)history.push(place);place=next;visited.add(place);renderPlace();
    // Scene changes are committed synchronously. Animations never hold navigation or markers hostage.
    if(!paused()){cameraFlight(scene,oldArt,spot);if(art.animate)art.animate([{opacity:.65},{opacity:1}],{duration:300,easing:'ease-out'});}
    titleEl.focus({preventScroll:true});body.scrollTop=0;
  }
  back.addEventListener('click',()=>{if(history.length)travel(history.pop(),false);});mapButton.addEventListener('click',()=>travel(0));exit.addEventListener('click',()=>exitWorld(true));worldMotion.addEventListener('click',()=>{manualPause=!manualPause;syncMotion();updateControls();if(paused())cancelSceneMotion();});reduce.addEventListener('change',()=>{syncMotion();if(paused())cancelSceneMotion();});
  function openWorld(){if(worldActive)return;preloadScenes();worldActive=true;returnFocus=document.activeElement;savedScroll=scrollY;savedOverflow=document.body.style.overflow;stop();stage.hidden=true;root.classList.add('rf-world-open');document.body.style.overflow='hidden';inertBefore=bg.map(el=>el.inert);bg.forEach(el=>el.inert=true);world.hidden=false;resetInteraction();place=0;history=[];visited.add(0);syncMotion();renderPlace();titleEl.focus({preventScroll:true});}
  function exitWorld(toQuick=false,id=null){if(!worldActive)return;++travelSerial;cancelSceneMotion();closeObject(false);resetInteraction();worldActive=false;world.hidden=true;root.classList.remove('rf-world-open');bg.forEach((el,i)=>el.inert=inertBefore[i]);document.body.style.overflow=savedOverflow;if(toQuick)quick=true;updateControls();if(id)go(id,true,true);else window.scrollTo({top:savedScroll,behavior:'instant'});measure();if(!id&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
  enter.addEventListener('click',openWorld);cta.addEventListener('click',e=>{e.preventDefault();openWorld();});hotspot.addEventListener('click',openWorld);
  close.addEventListener('click',()=>closeObject());
  function restoreMoved(){if(moved){moved.placeholder.replaceWith(moved.el);moved=null;}}
  function closeObject(focus=true){if(inspect.hidden){resetInteraction();return;}++objectSerial;cancelSceneMotion();restoreMoved();inspect.hidden=true;objContent.replaceChildren();currentObject='';delete root.dataset.sgDiscovery;resetInteraction();markers.querySelectorAll('.hw-highlight').forEach(el=>el.classList.remove('hw-highlight'));list.querySelectorAll('.hw-highlight').forEach(el=>el.classList.remove('hw-highlight'));if(focus){const target=objFocus?.isConnected&&!objFocus.closest('[hidden],[inert]')?objFocus:titleEl;target.focus({preventScroll:true});}objFocus=null;}
  function setObject(name,type){object.getAnimations().forEach(a=>a.cancel());objTitle.textContent=name;object.dataset.type=type;objContent.replaceChildren();objContent.scrollTop=0;}
  function openObject(key){if(!worldActive)return;const [kind,sub]=key.split(':');const entering=inspect.hidden;const rect=scene.getBoundingClientRect();const spot=places[place].spots.find(v=>v[1]===key);if(entering){cancelSceneMotion();objFocus=document.activeElement;}restoreMoved();++objectSerial;inspect.hidden=false;head.inert=true;body.inert=true;currentObject=kind;root.dataset.sgDiscovery=kind;discovered.add(kind);progress.textContent=`${visited.size} / ${places.length} locations visited · ${discovered.size} discoveries`;
    if(kind==='journal')journal(0);else if(kind==='photo')photo();else if(kind==='tools')tools(sub||'all');else if(kind==='experience')records('experience');else if(kind==='education')records('education',sub||'all');else if(kind==='projects')projectIndex();else if(kind==='resumes')resumes();else if(kind==='contact')contact();
    close.focus({preventScroll:true});if(!paused()&&object.animate){if(entering)cameraFlight(inspect,art.src,spot,rect);object.getAnimations().forEach(a=>a.cancel());object.animate([{opacity:0,transform:'translateY(8px) scale(.985)'},{opacity:1,transform:'none'}],{duration:240,delay:entering?95:0,easing:'ease-out',fill:'backwards'});}}
  function originalLink(id,label){const b=btn('hw-original',label||'Read original section ↗');b.addEventListener('click',()=>exitWorld(true,id));return b;}
  function copy(el){const c=el.cloneNode(true);[c,...c.querySelectorAll('*')].forEach(n=>{if(n.removeAttribute){n.removeAttribute('id');n.classList.remove('hidden','animate-fadein','bounce');}});return c;}
  function missing(id){objContent.append(make('p','','This item could not be loaded. You can still use the original portfolio.'),originalLink(id));}
  // Group pairs of original sentences into fuller journal pages. Preserve all source text and links.
  function bioPages(){const src=document.getElementById('about-text');if(!src)return [];const walker=document.createTreeWalker(src,NodeFilter.SHOW_TEXT);let node,offset=0,nodes=[];while(node=walker.nextNode()){nodes.push({node,start:offset,end:offset+node.length});offset+=node.length;}if(!nodes.length)return[];const full=src.textContent;const sentenceBounds=[0,...Array.from(full.matchAll(/\.\s+(?=[A-Z])/g),m=>m.index+1),full.length];const bounds=sentenceBounds.filter((_,i)=>i%2===0||i===sentenceBounds.length-1);const pos=(i,final=false)=>{const q=nodes.find(v=>i>=v.start&&i<v.end)||nodes[nodes.length-1];return [q.node,Math.min(q.node.length,Math.max(0,i-q.start))];};return bounds.slice(1).map((end,i)=>{const r=document.createRange();r.setStart(...pos(bounds[i]));r.setEnd(...pos(end,true));return r.cloneContents();}).filter(f=>f.textContent.trim());}
  function photoNode(){const original=document.querySelector('#about picture');if(!original)return make('div','hw-empty','Photograph unavailable');const p=copy(original);const im=p.querySelector('img');if(im){p.querySelectorAll('source').forEach(n=>n.remove());im.classList.remove('profile-pic','zoomed','bounce');im.loading='eager';im.decoding='async';im.alt=original.querySelector('img')?.alt||'Profile Picture';}return p;}
  function journal(page){
    setObject('Personal journal · About me','journal');const pages=bioPages();if(!pages.length){missing('about');return;}
    page=clamp(page,0,pages.length-1);let turning=false;
    const spread=make('div','hw-book');const left=make('div','hw-book-left');left.append(make('p','hw-paper-kicker','PERSONAL JOURNAL'),photoNode(),make('h3','','Sudhir Gunaseelan'),make('p','','About me'));
    const right=make('div','hw-book-right');const paper=make('div','hw-page-paper');const kicker=make('p','hw-paper-kicker');const text=make('div','hw-bio');paper.append(kicker,text);right.append(paper);
    const paging=make('div','hw-paging');const prev=btn('','← Previous page');const next=btn('','Turn page →');paging.append(prev,next);right.append(paging);spread.append(left,right);objContent.append(spread,originalLink('about','Read full biography ↗'));
    function write(){kicker.textContent=`PAGE ${page+1} / ${pages.length}`;text.replaceChildren(pages[page].cloneNode(true));prev.disabled=turning||page===0;next.disabled=turning||page===pages.length-1;}
    async function turn(delta){
      if(turning||page+delta<0||page+delta>=pages.length)return;
      if(paused()||!Element.prototype.animate){page+=delta;write();return;}
      turning=true;prev.disabled=next.disabled=true;const beforeHeight=right.getBoundingClientRect().height;right.style.minHeight=beforeHeight+'px';
      const serial=objectSerial;const leaf=make('div','hw-turn-leaf');leaf.setAttribute('aria-hidden','true');leaf.inert=true;
      const front=make('div','hw-turn-front');const back=make('div','hw-turn-back');const old=paper.cloneNode(true);front.append(old);back.append(make('span','hw-turn-back-lines'));leaf.append(front,back);right.append(leaf);
      const mobile=matchMedia('(max-width:767px)').matches;
      if(delta>0){page+=delta;write();}else{front.replaceChildren();front.append(make('span','hw-turn-back-lines'));back.replaceChildren();const incoming=paper.cloneNode(true);incoming.querySelector('.hw-paper-kicker').textContent=`PAGE ${page} / ${pages.length}`;incoming.querySelector('.hw-bio').replaceChildren(pages[page-1].cloneNode(true));back.append(incoming);}
      // Physical leaf rotates about the book's spine. Reverse is the same leaf in reverse.
      const angles=delta>0?[0,-180]:[-180,0];
      if(delta<0){const tmp=front.firstChild;front.replaceChildren(back.firstChild);back.append(tmp);}
      const animation=leaf.animate([{transform:`rotateY(${angles[0]}deg)`},{transform:`rotateY(${angles[1]}deg)`}],{duration:mobile?540:720,easing:'cubic-bezier(.42,0,.28,1)',fill:'both'});
      try{await animation.finished;}catch{}finally{leaf.remove();if(serial===objectSerial&&spread.isConnected){if(delta<0)page+=delta;turning=false;right.style.minHeight='';write();(delta>0?(next.disabled?prev:next):(prev.disabled?next:prev)).focus({preventScroll:true});}}
    }
    prev.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));write();
  }
  function focusObject(){objContent.scrollTop=0;const h=objContent.querySelector('h3,.hw-paper-kicker');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}else close.focus({preventScroll:true});objContent.scrollTop=0;}
  function photo(){setObject('Photograph · About me','photo');const frame=make('figure','hw-photo-frame');frame.append(photoNode(),make('figcaption','','Sudhir Gunaseelan'));const b=btn('','Open personal journal →');b.addEventListener('click',()=>{openObject('journal');});objContent.append(frame,b,originalLink('about'));}
  // The original skills DOM is the only source of skill names, order and groups.
  function skillHeading(){return document.querySelector('#skills h2')?.textContent.trim()||'Skills';}
  function originalToolSections(){
    const section=document.getElementById('skills');if(!section)return [];
    const items=[...section.querySelectorAll('.skills-list .skill-item')].map(el=>{
      const icon=el.querySelector('img,svg');return {name:icon?.getAttribute('alt')||icon?.getAttribute('aria-label')||'',icon};
    }).filter(t=>t.name);
    const groups=[{key:'icons',label:'',items}];
    section.querySelectorAll('.skills-chip-group').forEach((g,i)=>{
      const label=g.querySelector('.skills-chip-heading')?.textContent.trim()||'';
      const items=[...g.querySelectorAll('span:not(.skills-chip-heading)')].map(el=>({name:el.textContent.trim(),icon:null})).filter(t=>t.name);
      groups.push({key:'group-'+i,label,items});
    });return groups;
  }
  let skillIconSerial=0;
  function skillIcon(icon){
    if(!icon)return null;
    const c=icon.cloneNode(true);c.removeAttribute('id');
    if(c.tagName.toLowerCase()==='img'){c.loading='lazy';c.alt='';c.addEventListener('error',()=>c.hidden=true);}
    else {const prefix='hw-skill-'+(++skillIconSerial)+'-';const ids=new Map();c.querySelectorAll('[id]').forEach(n=>{const id=n.id;ids.set(id,prefix+id);n.id=prefix+id;});[c,...c.querySelectorAll('*')].forEach(n=>[...n.attributes].forEach(a=>{let value=a.value;for(const [old,next] of ids){value=value.replaceAll('url(#'+old+')','url(#'+next+')');if(value==='#'+old)value='#'+next;}if(value!==a.value)n.setAttribute(a.name,value);}));c.setAttribute('aria-hidden','true');}
    return c;
  }
  // Each scene object has its own view; originalToolSections() supplies all content.
  function tools(group='all'){
    const sections=originalToolSections();if(!sections.length){setObject(skillHeading(),'tools-index');missing('skills');return;}
    const selected=sections.find(s=>s.key===group);if(!selected)group='all';
    const label=g=>g.label||'Technology icons';
    const heading=group==='all'?skillHeading():label(selected);
    const type=group==='all'?'tools-index':group==='icons'?'tools-drawer':group==='group-0'?'tools-files':'tools-notebook';
    setObject(heading,type);object.dataset.collection=group;
    const card=(g,t,i,cls)=>{const b=btn('hw-tool '+cls,'');b.dataset.skillName=t.name;b.setAttribute('aria-label','Inspect '+t.name);b.addEventListener('click',()=>toolDetail(g.key,i,group));const icon=skillIcon(t.icon);if(icon)b.append(icon);b.append(make('span','hw-tool-name',t.name));return b;};
    const indexButton=()=>{const b=btn('hw-index-back','← Technology index');b.addEventListener('click',()=>{tools('all');focusObject();});return b;};
    if(group==='all'){
      const screen=make('div','hw-index-screen');screen.append(make('p','hw-kicker','TECHNOLOGY INDEX'),make('h3','',skillHeading()));
      sections.forEach(g=>{const row=make('section','hw-index-row');const open=btn('hw-index-open','');open.append(make('span','',label(g)),make('span','hw-index-count',`${g.items.length} entries · Open →`));open.addEventListener('click',()=>{tools(g.key);focusObject();});const names=make('p','hw-index-names',g.items.map(t=>t.name).join(' · '));row.append(open,names);screen.append(row);});objContent.append(screen);
    }else if(group==='icons'){
      const drawer=make('div','hw-physical-drawer');const front=make('div','hw-drawer-front');front.append(make('span','','Technology icons'),make('span','hw-drawer-handle'));const grid=make('div','hw-tool-grid hw-drawer-grid');grid.dataset.skillGroup=group;selected.items.forEach((t,i)=>grid.append(card(selected,t,i,'hw-drawer-item')));drawer.append(front,grid);objContent.append(drawer,indexButton());
    }else if(group==='group-0'){
      const cabinet=make('div','hw-security-files');cabinet.append(make('h3','',selected.label));const list=make('div','hw-security-list');list.dataset.skillGroup=group;selected.items.forEach((t,i)=>{const b=card(selected,t,i,'hw-security-file');b.prepend(make('span','hw-file-glyph','▤'));b.append(make('span','hw-file-arrow','→'));list.append(b);});cabinet.append(list);objContent.append(cabinet,indexButton());
    }else{
      const notebook=make('div','hw-technical-notebook');const split=Math.ceil(selected.items.length/2);for(const [j,entries] of [selected.items.slice(0,split),selected.items.slice(split)].entries()){const paper=make('div','hw-notebook-page');paper.append(make('p','hw-paper-kicker',String(j+1).padStart(2,'0')));if(j===0)paper.append(make('h3','',selected.label));const list=make('div','hw-notebook-list');list.dataset.skillGroup=group;entries.forEach((t,i)=>list.append(card(selected,t,i+j*split,'hw-notebook-entry')));paper.append(list);notebook.append(paper);}objContent.append(notebook,indexButton());
    }
    objContent.append(originalLink('skills'));
  }
  function toolDetail(key,index,group){const g=originalToolSections().find(s=>s.key===key),t=g?.items[index];if(!t)return;setObject(t.name,'tool-detail');const back=btn('','← Back to collection');back.addEventListener('click',()=>{tools(group);focusObject();});const display=make('div','hw-skill-inspection');const icon=skillIcon(t.icon);if(icon)display.append(icon);display.append(make('h3','',t.name));if(g.label)display.append(make('p','',g.label));objContent.append(back,display,originalLink('skills'));focusObject();}
  function recordNodes(type,subset){return type==='experience'?[...document.querySelectorAll('#experience .experience-card')]:[...document.querySelectorAll(subset==='earlier'?'#academic-foundation .earlier-education-card':'#academic-foundation .academic-card,#academic-foundation .earlier-education-card')];}
  function records(type,subset='all'){const education=type==='education';const section=education?'academic-foundation':'experience';setObject(education?'Library · Academic records':'Cabinet · Professional experience','records');const nodes=recordNodes(type,subset);if(!nodes.length){missing(section);return;}objContent.append(make('p','hw-object-note','Select a record to open its original details, dates and available documents.'));const shelf=make('div','hw-records');nodes.forEach((n,i)=>{const b=btn('hw-file','');b.append(make('span','hw-file-tab',education?'ACADEMIC RECORD':'EXPERIENCE FILE'),make('strong','',n.querySelector('h3')?.textContent.trim()||'Record'),make('span','hw-file-meta',n.querySelector('.experience-org,.academic-school,.academic-location')?.textContent.trim()||''),make('span','hw-file-meta',n.querySelector('.experience-date,.academic-date')?.textContent.trim()||''),make('span','hw-file-open','Open record →'));b.addEventListener('click',()=>recordDetail(type,subset,i));shelf.append(b);});objContent.append(shelf,originalLink(section));}
  function recordDetail(type,subset,index){const nodes=recordNodes(type,subset),n=nodes[index];if(!n)return;setObject(type==='education'?'Academic record':'Experience file','record');const top=make('div','hw-record-nav');const back=btn('','← Back to records');back.addEventListener('click',()=>{records(type,subset);focusObject();});const prev=btn('','← Previous');prev.disabled=index===0;prev.addEventListener('click',()=>recordDetail(type,subset,index-1));const next=btn('','Next record →');next.disabled=index===nodes.length-1;next.addEventListener('click',()=>recordDetail(type,subset,index+1));top.append(back,prev,next);const sheet=make('div','hw-record-sheet');sheet.append(copy(n));objContent.append(top,sheet,originalLink(type==='education'?'academic-foundation':'experience'));focusObject();}
  const projectLabels={'cybersecurity':'Cybersecurity','network-systems':'Networking / Systems','ai-ml':'AI / ML / Data','database':'Databases','web-dev':'Web / Frontend','systems-cpp':'C++ / Systems','game-dev':'Games / UI','robotics':'Robotics'};let projectData=null,projectPromise=null,projectFilter='all',projectSearch='';
  function getProjects(){if(projectData)return Promise.resolve(projectData);if(!projectPromise)projectPromise=fetch(new URL('data/projects.json',document.baseURI)).then(r=>{if(!r.ok)throw Error('Projects unavailable');return r.json();}).then(rows=>{if(!Array.isArray(rows))throw Error('Invalid archive');projectData=rows;return rows;}).catch(e=>{projectPromise=null;throw e;});return projectPromise;}
  function projectImage(p){const img=make('img','hw-project-image');img.alt=p.image_alt||p.title||'';img.loading='lazy';img.src=p.image_webp||p.image_fallback||'';img.addEventListener('error',()=>{if(p.image_fallback&&img.getAttribute('src')!==p.image_fallback){img.src=p.image_fallback;}else img.hidden=true;});return img;}
  async function projectIndex(){setObject('Project computer · Featured projects','terminal');const token=++objectSerial;const status=make('p','hw-object-note','Opening the project archive…');status.setAttribute('role','status');objContent.append(status);let rows;try{rows=await getProjects();}catch{if(token===objectSerial&&currentObject==='projects'){objContent.replaceChildren();missing('projects');}return;}if(token!==objectSerial||currentObject!=='projects'||inspect.hidden)return;objContent.replaceChildren();const bar=make('div','hw-terminal-bar');const label=make('label','','Category');const select=make('select','');select.setAttribute('aria-label','Filter projects by category');const order=Object.keys(projectLabels);const categories=[...new Set(rows.flatMap(r=>r.categories||[]))].sort((a,b)=>(order.includes(a)?order.indexOf(a):999)-(order.includes(b)?order.indexOf(b):999));const values=['all',...categories];values.forEach(v=>{const opt=make('option','',v==='all'?'All Projects':projectLabels[v]||v);opt.value=v;select.append(opt);});select.value=values.includes(projectFilter)?projectFilter:'all';label.append(select);const search=make('input','');search.type='search';search.placeholder='Search project titles';search.setAttribute('aria-label','Search project titles');search.value=projectSearch;bar.append(label,search);const count=make('p','hw-object-note');count.setAttribute('aria-live','polite');const grid=make('div','hw-project-list');objContent.append(bar,count,grid,originalLink('projects'));function render(){projectFilter=select.value;projectSearch=search.value;const filtered=rows.map((p,i)=>({p,i})).filter(({p})=>(projectFilter==='all'||p.categories?.includes(projectFilter))&&p.title.toLowerCase().includes(projectSearch.trim().toLowerCase()));count.textContent=`${filtered.length} / ${rows.length} original projects`;grid.replaceChildren();filtered.forEach(({p,i})=>{const b=btn('hw-project-file','');b.append(projectImage(p),make('span','hw-project-file-id',`PROJECT ${String(i+1).padStart(2,'0')}`),make('strong','',p.title),...(p.overlay&&p.overlay!==p.title?[make('span','hw-original-overlay','')]:[]),make('span','hw-file-open','Inspect project →'));const overlay=b.querySelector('.hw-original-overlay');if(overlay)overlay.append(descriptionFragment(p.overlay));b.addEventListener('click',()=>projectDetail(i));grid.append(b);});if(!filtered.length)grid.append(make('p','','No matching projects.'));}select.addEventListener('change',render);search.addEventListener('input',render);render();}
  // Only benign markup from the locally authored project JSON is copied; no script, event handlers or inline styles.
  function descriptionFragment(html){const d=new DOMParser().parseFromString(html||'','text/html');const allowed=new Set(['P','SPAN','STRONG','B','EM','I','BR','UL','OL','LI','CODE','A']);const frag=document.createDocumentFragment();function append(src,dest){if(src.nodeType===3){dest.append(document.createTextNode(src.nodeValue));return;}if(src.nodeType!==1||['SCRIPT','STYLE','IFRAME','OBJECT'].includes(src.tagName))return;let child=dest;if(allowed.has(src.tagName)){child=document.createElement(src.tagName.toLowerCase());if(src.tagName==='A'){const href=src.getAttribute('href');if(href&&/^https?:\/\//i.test(href)){child.href=href;child.target='_blank';child.rel='noopener noreferrer';}}dest.append(child);}for(const n of src.childNodes)append(n,child);}for(const n of d.body.childNodes)append(n,frag);return frag;}
  function projectDetail(i){const p=projectData?.[i];if(!p)return;setObject('Project computer · Inspect project','terminal-detail');const nav=make('div','hw-record-nav');const b=btn('','← Archive index');b.addEventListener('click',projectIndex);const prev=btn('','← Previous project');prev.disabled=i===0;prev.addEventListener('click',()=>projectDetail(i-1));const next=btn('','Next project →');next.disabled=i===projectData.length-1;next.addEventListener('click',()=>projectDetail(i+1));nav.append(b,prev,next);const detail=make('div','hw-project-detail');detail.append(make('p','hw-kicker',`PROJECT ${String(i+1).padStart(2,'0')} / ${projectData.length}`),make('h3','',p.title),make('p','hw-file-meta',(p.categories||[]).map(c=>projectLabels[c]||c).join(' · ')));const picture=projectImage(p);picture.loading='eager';const frame=make('div','hw-project-preview');frame.append(picture);const zoom=btn('','Enlarge original image');zoom.setAttribute('aria-pressed','false');zoom.addEventListener('click',()=>{const expanded=frame.classList.toggle('hw-enlarged');zoom.textContent=expanded?'Reduce image':'Enlarge original image';zoom.setAttribute('aria-pressed',String(expanded));});frame.append(zoom);const desc=make('div','hw-project-description');desc.append(descriptionFragment(p.description_html));detail.append(frame,desc);const links=make('div','hw-record-nav');for(const [href,label] of [[p.demo,'Visit site'],[p.source,'Visit source']])if(href&&/^https?:\/\//i.test(href)){const a=make('a','hw-link',label+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}if(links.children.length)detail.append(links);objContent.append(nav,detail,originalLink('projects'));focusObject();}
  function resumes(){setObject('Document desk · Résumés','records');const nodes=[...document.querySelectorAll('#resume a.resume-button')];if(!nodes.length){missing('resume');return;}objContent.append(make('p','hw-object-note',document.querySelector('#resume .resume-subtitle')?.textContent.trim()||'Choose a résumé.'));const folders=make('div','hw-records');nodes.forEach(n=>{const a=make('a','hw-file');a.href=n.getAttribute('href');a.target=n.target||'_blank';a.rel='noopener noreferrer';a.append(make('span','hw-file-tab','RÉSUMÉ'),make('strong','',n.textContent.trim()),make('span','hw-file-open','Open original document ↗'));folders.append(a);});objContent.append(folders,originalLink('resume'));}
  function contact(){setObject('Communication desk · Contact','contact');const el=document.getElementById('contact');if(!el){missing('contact');return;}const placeholder=document.createComment('Hidden World original contact location');el.before(placeholder);moved={el,placeholder};const wrap=make('div','rf-world-panel-content hw-contact');wrap.append(el);objContent.append(wrap,originalLink('contact'));}
  document.addEventListener('keydown',e=>{if(!worldActive)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(!inspect.hidden)closeObject();else exitWorld(true);}else if(e.key==='Tab'){const host=inspect.hidden?world:inspect;const f=[...host.querySelectorAll('button:not(:disabled),a[href],input,textarea,select,summary,[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.closest('[inert],[hidden]'));if(!f.length)return;if(e.shiftKey&&(document.activeElement===f[0]||!f.includes(document.activeElement))){e.preventDefault();f.at(-1).focus();}else if(!e.shiftKey&&(document.activeElement===f.at(-1)||!f.includes(document.activeElement))){e.preventDefault();f[0].focus();}}},true);
  updateControls();resize();
  // The head bootstrap keeps the old layout hidden until the new DOM and theme are ready.
  root.classList.remove('hw-starting');
})();
