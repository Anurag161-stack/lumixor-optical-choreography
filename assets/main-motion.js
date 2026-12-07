/* LUMIXOR V13 — Anime.js drives the primary product story, 3D scroll state,
   optical callouts, chapter rail, application transitions and micro-interactions. */
(() => {
  'use strict';
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const A = window.anime || null;
  const track = $('.track');
  const frame = $('#fr');
  const rail = $('#story-rail');
  const fill = $('#story-rail-fill');
  const steps = $$('.story-step');
  const sweep = $('#product-sweep');
  const chapters = [0.025,0.14,0.385,0.525,0.715];
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const progress=()=>{
    const max=Math.max(1,(track?.offsetHeight||innerHeight*7)-innerHeight);
    return clamp((window.scrollY||0)/max);
  };

  // Shared scroll state: Anime.js ScrollObserver is the authoritative progress
  // driver for the fixed 820vh product stage. The Three.js renderer consumes it.
  const storyState = window.LUMIXOR_SCROLL_STATE = { progress: progress() };
  let scrollDriver=null, railDriver=null, lastStep=-1, lastCaption=-1, appAnim=null, appBgAnim=null;
  const reducedFallback=()=>{storyState.progress=progress();};
  if(A?.animate && A?.onScroll && track && !reduced.matches){
    try{
      scrollDriver=A.animate(storyState,{
        progress:[0,1],duration:1000,ease:'linear',
        autoplay:A.onScroll({target:track,enter:'top top',leave:'bottom bottom',sync:true})
      });
    }catch(_){reducedFallback();}
  }else{reducedFallback();}

  function intro(){
    if(reduced.matches){document.documentElement.classList.remove('anime-enhanced');return;}
    if(!A?.createTimeline || !A?.animate){return;}
    document.documentElement.classList.add('anime-enhanced');
    try{
      const tl=A.createTimeline({autoplay:false,defaults:{ease:'out(4)'}});
      if(!frame?.classList.contains('nogl')){
        tl.add('#gl',{opacity:[0,1],filter:['blur(7px)','blur(0px)'],scale:[1.018,1],duration:1450,ease:'out(4)'},0);
      }
      tl.add('.logo',{opacity:[0,1],x:[-18,0],duration:680},0)
        .add('.nav a, .nav .br',{opacity:[0,1],y:[-12,0],delay:A.stagger(75),duration:620},80)
        .add('#eb',{opacity:[0,1],y:[14,0],letterSpacing:['.28em','.22em'],duration:620},80)
        .add('h1 .ln i',{opacity:[0,1],y:['112%','0%'],delay:A.stagger(165),duration:980,ease:'out(5)'},180)
        .add('.lede',{opacity:[0,1],y:[22,0],duration:760},560)
        .add('.chips li',{opacity:[0,1],y:[18,0],delay:A.stagger(92),duration:600},760)
        .add('.bar',{opacity:[0,1],x:[-12,0],duration:650},820)
        .add('.drag-hint',{opacity:[0,1],y:[10,0],duration:650},980)
        .add('.story-rail',{opacity:[0,1],x:[18,0],duration:720},600);
      if(sweep){
        tl.add(sweep,{x:[0,innerWidth*1.7],opacity:[0,.48,0],duration:1650,ease:'inOut(3)'},340);
      }
      tl.play();
    }catch(_){document.documentElement.classList.remove('anime-enhanced');}
  }

  function currentChapter(p){let i=0;for(let n=0;n<chapters.length;n++){if(p>=chapters[n])i=n;}return i;}
  function updateRail(){
    const p=progress();
    if(!scrollDriver || reduced.matches)storyState.progress=p;
    if(fill && (!railDriver || reduced.matches))fill.style.transform=`scaleY(${p})`;
    const i=currentChapter(p);
    if(i!==lastStep){
      lastStep=i;
      steps.forEach((b,n)=>{b.classList.toggle('is-active',n===i);b.setAttribute('aria-current',n===i?'step':'false')});
    }
    frame?.classList.toggle('is-applications',p>=.84);
    updateCaption(p);
  }

  function updateCaption(p){
    const ranges=[];
    const index=ranges.findIndex(([a,b])=>p>=a&&p<=b);
    if(index===lastCaption)return;
    lastCaption=index;
    if(index<0)return;
    const cap=$$('.cap')[index];
    if(!cap)return;
    const targets=$$('em, h2, p',cap);
    if(A?.animate&&!reduced.matches){
      try{A.animate(targets,{opacity:[0,1],y:[18,0],delay:A.stagger(80,{start:25}),duration:680,ease:'out(4)'});}catch(_){ }
    }
  }

  steps.forEach(button=>button.addEventListener('click',()=>{
    const p=Number(button.dataset.storyStep||0);
    const max=Math.max(1,(track?.offsetHeight||innerHeight*7)-innerHeight);
    window.scrollTo({top:p*max,behavior:reduced.matches?'auto':'smooth'});
  }));

  // A second Anime.js ScrollObserver paints the chapter rail in exact sync with scroll.
  if(fill && A?.animate && A?.onScroll && track && !reduced.matches){
    try{railDriver=A.animate(fill,{scaleY:[0,1],ease:'linear',autoplay:A.onScroll({target:track,enter:'top top',leave:'bottom bottom',sync:true})});}
    catch(_){fill.style.transform=`scaleY(${progress()})`;}
  }else if(fill){fill.style.transform=`scaleY(${progress()})`;}

  window.addEventListener('scroll',updateRail,{passive:true});
  window.addEventListener('resize',()=>{if(reduced.matches)reducedFallback();updateRail();},{passive:true});
  updateRail();
  intro();

  // One refined component spotlight replaces the crowded wall of simultaneous labels.
  // The projected leader follows the selected 3D anchor; only the active part is announced.
  let focusCardAnim=null,focusLineAnim=null,lastFocusKey='';
  window.addEventListener('lumixor:focuspart',event=>{
    const card=$('#component-spotlight'),line=$('#component-spotlight-line');
    const detail=event.detail||{};
    if(!card)return;
    if(detail.key===lastFocusKey)return;lastFocusKey=detail.key||'';
    if(reduced.matches||!A?.animate){card.classList.add('is-settled');return;}
    if(focusCardAnim?.pause)focusCardAnim.pause();
    if(focusLineAnim?.pause)focusLineAnim.pause();
    try{
      focusCardAnim=A.animate(card,{opacity:[.45,1],y:[8,0],scale:[.988,1],duration:420,ease:'out(4)'});
      if(line)focusLineAnim=A.animate(line,{opacity:[.15,.72],duration:360,ease:'out(3)'});
    }catch(_){card.classList.add('is-settled');}
  });
  window.addEventListener('lumixor:focuspartreset',()=>{lastFocusKey='';if(focusCardAnim?.pause)focusCardAnim.pause();if(focusLineAnim?.pause)focusLineAnim.pause();});

  // A carefully staggered transition brings every application selection into focus.
  window.addEventListener('lumixor:applicationchange',event=>{
    const panel=$('#pn');if(!panel||reduced.matches)return;
    if(appAnim?.pause)appAnim.pause();if(appBgAnim?.pause)appBgAnim.pause();
    if(A?.createTimeline){
      try{
        const content=[$('.panel-kicker'),$('#pt'),$('#pd'),...$$('#pf li'),$('#vd')].filter(Boolean);
        appAnim=A.createTimeline({autoplay:false,defaults:{ease:'out(4)'}})
          .add(panel,{opacity:[.78,1],scale:[.988,1],duration:540},0)
          .add(content,{opacity:[0,1],y:[18,0],delay:A.stagger(92,{start:45}),duration:680},55);
        appAnim.play();
      }catch(_){ }
    }else if(A?.animate){
      try{appAnim=A.animate([$('.panel-kicker'),$('#pt'),$('#pd'),...$$('#pf li'),$('#vd')].filter(Boolean),{opacity:[0,1],y:[18,0],delay:A.stagger(72,{start:30}),duration:650,ease:'out(4)'});}catch(_){ }
    }
    const active=$('.bgs .bg.on');
    if(active&&A?.animate){
      try{appBgAnim=A.animate(active,{scale:[1.075,1],filter:['blur(7px) saturate(.9)','blur(0px) saturate(1.08)'],duration:1050,ease:'out(3)'});}catch(_){ }
    }
  });

  // Navigation and selector micro-interactions use spring easing, with no idle loops.
  const spring=A?.spring?A.spring({stiffness:120,damping:15,mass:1}):'out(4)';
  $$('.nav a, .ml-nav a, .sel button').forEach(el=>{
    el.addEventListener('pointerenter',()=>{if(reduced.matches||!A?.animate)return;try{A.animate(el,{y:-2,duration:260,ease:spring});}catch(_){}});
    el.addEventListener('pointerleave',()=>{if(reduced.matches||!A?.animate)return;try{A.animate(el,{y:0,duration:320,ease:spring});}catch(_){}});
  });

  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateRail();});
  reduced.addEventListener?.('change',event=>{
    if(event.matches){document.documentElement.classList.remove('anime-enhanced');try{scrollDriver?.pause?.();railDriver?.pause?.();}catch(_){}reducedFallback();updateRail();}
    else{try{scrollDriver?.play?.();railDriver?.play?.();}catch(_){}updateRail();}
  });
})();
