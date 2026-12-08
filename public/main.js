/* alexbristow.ca, site scripts. Libraries live in /vendor. */
"use strict";
/* Progress bar and active nav link: works with or without the animation libraries */
(function(){
  var root=document.documentElement,bar=document.querySelector(".progress i"),ticking=false;
  function prog(){var h=root.scrollHeight-innerHeight;bar.style.transform="scaleX("+(h>0?Math.min(scrollY/h,1):0)+")";ticking=false}
  addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(prog)}},{passive:true});prog();
  if(!("IntersectionObserver" in window))return;
  var links={};
  document.querySelectorAll('nav a[href^="#"]:not(.name)').forEach(function(a){links[a.getAttribute("href").slice(1)]=a});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;
    for(var k in links){var on=k===e.target.id;links[k].classList.toggle("on",on);if(on)links[k].setAttribute("aria-current","true");else links[k].removeAttribute("aria-current")}
  })},{rootMargin:"-45% 0px -50% 0px"});
  document.querySelectorAll("main section[id],main > .hero2").forEach(function(s){io.observe(s)});
})();

/* Preview pop-ups and the site rail: work with or without the animation libraries */
(function(){
  var dlg=document.getElementById("dlg"),body=document.getElementById("dlgBody");
  if(!dlg||!dlg.showModal)return;
  var house='<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M10 40 60 8l50 32v32H10z" fill="var(--c)"/><rect x="28" y="46" width="16" height="16" fill="#FFD76A"/><rect x="76" y="46" width="16" height="16" fill="#FFD76A"/></svg>';
  var P=[
    {c:"c-yellow",org:"Keyin College",h:"AI tools and automation",d:"AI-powered tools, prototypes and automation for real staff and students, built into the systems they already use.",pts:["Prototype to launch","Integrated with existing Keyin systems","Automation that cuts manual work"],tags:"AI integration · Prototyping · Automation"},
    {c:"c-red",org:"Keyin College",h:"MyKeyin student app",d:"The app students use for registration, accounts and micro-credential tracking.",pts:["Features across front end and back end","APIs and database integration","Micro-credential tracking"],tags:"Full-stack · APIs · Databases"},
    {c:"c-teal",org:"Keyin Workforce",h:"Digital registration",d:"Online sign-up for micro-credential and international students, plus LMS enhancements.",pts:["Micro-credential sign-up","International student sign-up","LMS enhancements"],tags:"Workflows · Forms · LMS"},
    {c:"c-blue",org:"ClearRisk",h:"AWS-to-Salesforce document linking",d:"A service linking AWS documents to Salesforce records, plus automated Talend migrations.",pts:["4–20 file batch upload","Talend ETL across 18 related objects","Technical docs and ETL training"],tags:"AWS · Salesforce · Talend ETL"}
  ];
  var S=[
    {h:"Keyin College",u:"https://keyin.com/college",d:"The main college site for programs, admissions and student services. Hub of the overhaul."},
    {h:"Keyin International",u:"https://keyininternational.com/",d:"Recruits international students to study in Newfoundland and Labrador."},
    {h:"Keyin HSW",u:"https://hsw.keyin.com/",d:"Program site built to turn visitors into applicants."},
    {h:"Keyin EDANL",u:"https://edanl.keyin.com/",d:"Program site with clear, direct paths to apply."},
    {h:"NLDA × Keyin: Dental Office Administration",u:"https://nlda-doa.keyin.com/",d:"Landing page for a free dental workforce micro-credential, built with the NL Dental Association."},
    {h:"NLDA × Keyin: Orthodontic",u:"https://nlda-ortho.keyin.com/",d:"Landing page for an orthodontic micro-credential, built with the NL Dental Association."}
  ];
  var fixed=["<b>Structure:</b> cleaner URLs, 301s, canonicals, sitemap","<b>Search:</b> schema, titles and meta, Search Console","<b>Speed:</b> Core Web Vitals and mobile fixes","<b>Tracking:</b> GA4 and Meta Pixel verified, Clarity and New Relic added","<b>Leads:</b> clearer calls to action, tap-to-call, campus URLs"];
  function open(art,small,h,d,pts,actions){
    body.className=art?"dlg":"dlg solo";dlg.classList.toggle("narrow",!art);
    body.innerHTML=art+'<div class="bd"><small>'+small+'</small><h3 id="dlgTitle">'+h+'</h3><p>'+d+'</p><ul><li>'+pts.join("</li><li>")+'</li></ul><div class="cta">'+actions+'</div></div>';
    if(!dlg.open)dlg.showModal();
    if(window.gsap&&!matchMedia("(prefers-reduced-motion: reduce)").matches)gsap.from(body,{opacity:0,y:24,duration:.6,ease:"power3.out"});
  }
  function site(i){
    var o=S[i];
    open("","Part of the six-site overhaul",o.h,o.d,fixed,'<a class="btn primary" href="'+o.u+'" target="_blank" rel="noopener">Visit live site ↗</a><button class="btn" type="button" data-next="'+((i+1)%S.length)+'">Next site →</button>');
  }
  document.addEventListener("click",function(e){
    var p=e.target.closest("[data-p]"),s=e.target.closest("[data-s]"),n=e.target.closest("[data-next]");
    if(p){var o=P[+p.dataset.p];open('<div class="art '+o.c+'">'+house+'</div>',o.org,o.h,o.d,o.pts,'<span class="tagline">'+o.tags+'</span>')}
    if(s)site(+s.dataset.s);
    if(n){site(+n.dataset.next);body.querySelector("[data-next]").focus()}
  });
  document.getElementById("x").addEventListener("click",function(){dlg.close()});
  dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
})();

addEventListener("DOMContentLoaded",function(){
  try{
    if(!window.gsap||!window.ScrollTrigger||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("anim");

    /* Smooth scrolling */
    if(window.Lenis){
      var lenis=new Lenis({duration:1.0,easing:function(t){return 1-Math.pow(1-t,4)}});
      lenis.on("scroll",ScrollTrigger.update);
      gsap.ticker.add(function(t){lenis.raf(t*1000)});
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll("dialog").forEach(function(d){
        d.addEventListener("toggle",function(){if(d.open)lenis.stop();else lenis.start()});
      });
      document.querySelectorAll('a[href^="#"]').forEach(function(a){
        a.addEventListener("click",function(e){
          var id=a.getAttribute("href"),t=id==="#top"?0:document.querySelector(id);
          if(t===null)return;e.preventDefault();lenis.scrollTo(t,{offset:-document.querySelector("header.top").offsetHeight,duration:1.1});
          if(t&&t.focus){t.setAttribute("tabindex","-1");t.focus({preventScroll:true})}
        });
      });
    }

    /* Hero: parallax, about card rises in */
    var hero=document.getElementById("hero");
    var G=/[?&]genie\b/.test(location.search); /* genie.js test mode builds the page itself */
    if(!G){
    document.querySelectorAll(".layer").forEach(function(l){
      gsap.to(l,{y:function(){return hero.offsetHeight*parseFloat(l.dataset.speed)},ease:"none",
        scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:true}});
    });
    gsap.to("[data-copy]",{y:-80,opacity:0,ease:"none",scrollTrigger:{trigger:hero,start:"top top",end:"70% top",scrub:true}});
    gsap.from(".me",{y:40,opacity:0,duration:1,ease:"power3.out",delay:.3});
    }

    /* Headings rise in word by word */
    if(!G){
    document.querySelectorAll(".split").forEach(function(h){
      var words=h.textContent.trim().split(/\s+/);
      h.setAttribute("aria-label",h.textContent.trim());
      h.textContent="";
      words.forEach(function(w,i){
        var o=document.createElement("span"),inner=document.createElement("span");
        o.className="w";o.setAttribute("aria-hidden","true");inner.textContent=w;o.appendChild(inner);
        h.appendChild(o);if(i<words.length-1)h.appendChild(document.createTextNode(" "));
      });
      gsap.from(h.querySelectorAll(".w>span"),{yPercent:115,rotate:4,duration:.9,ease:"power4.out",stagger:.07,
        scrollTrigger:{trigger:h,start:"top 88%"}});
    });
    gsap.utils.toArray(".eyebrow,.lead").forEach(function(el){
      gsap.from(el,{y:24,opacity:0,duration:.8,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 92%"}});
    });
    }

    /* Stats count up, code drifts behind */
    if(!G)gsap.from(".stat",{y:40,opacity:0,duration:.8,ease:"power3.out",stagger:.12,scrollTrigger:{trigger:".stats",start:"top 85%"}});
    document.querySelectorAll("[data-count]").forEach(function(el){
      var end=parseFloat(el.dataset.count),dec=+(el.dataset.dec||0),o={v:0};
      gsap.to(o,{v:end,duration:1.8,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 90%"},
        onStart:function(){el.textContent=(0).toFixed(dec)},
        onUpdate:function(){el.textContent=o.v.toFixed(dec)}});
    });
    gsap.utils.toArray(".codebg>span").forEach(function(c){
      gsap.fromTo(c,{y:60},{y:-60,ease:"none",scrollTrigger:{trigger:c.parentNode.parentNode,start:"top bottom",end:"bottom top",scrub:true}});
    });

    /* Cards and rows rise in */
    if(!G){
    gsap.set(".reveal",{y:56,opacity:0});
    ScrollTrigger.batch(".reveal",{start:"top 92%",once:true,onEnter:function(b){
      gsap.to(b,{y:0,opacity:1,duration:.85,ease:"power3.out",stagger:.12,overwrite:true});
    }});
    }

    gsap.fromTo(".bergs",{x:60},{x:-60,ease:"none",scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:true}});

    /* AI section expands */
    gsap.fromTo(".frame",{clipPath:"inset(5% 4% 5% 4% round 24px)"},{clipPath:"inset(0% 0% 0% 0% round 0px)",ease:"none",
      scrollTrigger:{trigger:".expand",start:"top 85%",end:"top 5%",scrub:true}});

    /* Experience: timeline draws, lighthouse beam sweeps */
    gsap.fromTo(".tl .fill",{scaleY:0},{scaleY:1,ease:"none",scrollTrigger:{trigger:".tl",start:"top 70%",end:"bottom 75%",scrub:true}});
    gsap.utils.toArray(".tl-item").forEach(function(it){
      ScrollTrigger.create({trigger:it,start:"top 70%",onEnter:function(){it.classList.add("lit")},onLeaveBack:function(){it.classList.remove("lit")}});
      if(!G)gsap.from(it.children,{y:20,opacity:0,duration:.7,ease:"power3.out",stagger:.06,scrollTrigger:{trigger:it,start:"top 82%"}});
    });
    gsap.fromTo(".beam",{rotation:-24,svgOrigin:"120 102"},{rotation:20,svgOrigin:"120 102",ease:"none",
      scrollTrigger:{trigger:"#experience",start:"top bottom",end:"bottom top",scrub:true}});

    /* Footer */
    if(!G){
    gsap.from(".signal",{y:80,opacity:0,duration:1.4,ease:"power3.out",scrollTrigger:{trigger:"footer",start:"top 85%"}});
    gsap.from("footer p,footer .mail,footer .links a",{y:30,opacity:0,stagger:.08,duration:.8,ease:"power3.out",scrollTrigger:{trigger:"footer",start:"top 75%"}});
    }

    addEventListener("load",function(){ScrollTrigger.refresh()});
  }catch(err){console.error(err)}
});

/* "My story" video: downloads just before it scrolls into view so it starts instantly,
   plays with sound only when the visitor presses play (like YouTube),
   and offers a contact pop-up when it ends. Works with or without the animation libraries. */
(function(){
  var v=document.getElementById("reel"),hire=document.getElementById("hire");
  if(!v)return;
  var reel=v.closest(".reel"),btn=document.getElementById("reelPlay"),loaded=false;

  function load(){
    if(loaded)return;loaded=true;
    var c=navigator.connection||{},big=innerWidth*(window.devicePixelRatio||1)>=1400&&!c.saveData&&!/2g/.test(c.effectiveType||"");
    v.poster=v.dataset.poster;
    v.src=big?v.dataset.srcLg:v.dataset.srcSm;
    v.preload="auto";v.load();
  }
  function play(){
    load();reel.classList.add("playing");v.controls=true;v.muted=false;
    var p=v.play();if(p&&p.catch)p.catch(function(){reel.classList.remove("playing");v.controls=false});
  }
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(es,o){if(es[0].isIntersecting){load();o.disconnect()}},{rootMargin:"1500px 0px"}).observe(v);
  }else load();

  btn.addEventListener("click",function(){play();v.focus()});

  // When it finishes, invite the viewer to get in touch
  v.addEventListener("ended",function(){
    reel.classList.remove("playing");v.controls=false;
    if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();
    if(hire&&hire.showModal&&!hire.open)hire.showModal();
  });
  if(hire){
    hire.querySelector("[data-close]").addEventListener("click",function(){hire.close()});
    hire.addEventListener("click",function(e){if(e.target===hire)hire.close()});
    document.getElementById("replay").addEventListener("click",function(){hire.close();v.currentTime=0;play()});
  }
})();
