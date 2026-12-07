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
      document.querySelectorAll('a[href^="#"]').forEach(function(a){
        a.addEventListener("click",function(e){
          var id=a.getAttribute("href"),t=id==="#top"?0:document.querySelector(id);
          if(t===null)return;e.preventDefault();lenis.scrollTo(t,{offset:-64,duration:1.1});
          if(t&&t.focus){t.setAttribute("tabindex","-1");t.focus({preventScroll:true})}
        });
      });
    }

    /* Hero: parallax, code card types in */
    var hero=document.getElementById("hero");
    document.querySelectorAll(".layer").forEach(function(l){
      gsap.to(l,{y:function(){return hero.offsetHeight*parseFloat(l.dataset.speed)},ease:"none",
        scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:true}});
    });
    gsap.to("[data-copy]",{y:-80,opacity:0,ease:"none",scrollTrigger:{trigger:hero,start:"top top",end:"70% top",scrub:true}});
    var cc=document.querySelector(".codecard");
    if(cc&&getComputedStyle(cc).display!=="none"){
      gsap.from(cc,{y:40,opacity:0,duration:1,ease:"power3.out",delay:.3});
      gsap.from(cc.querySelectorAll(".l"),{opacity:0,x:-8,duration:.35,stagger:.16,delay:.7,ease:"power2.out"});
    }

    /* Headings rise in word by word */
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

    /* Stats count up, code drifts behind */
    gsap.from(".stat",{y:40,opacity:0,duration:.8,ease:"power3.out",stagger:.12,scrollTrigger:{trigger:".stats",start:"top 85%"}});
    document.querySelectorAll("[data-count]").forEach(function(el){
      var end=parseFloat(el.dataset.count),dec=+(el.dataset.dec||0),o={v:0};
      gsap.to(o,{v:end,duration:1.8,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 90%"},
        onStart:function(){el.textContent=(0).toFixed(dec)},
        onUpdate:function(){el.textContent=o.v.toFixed(dec)}});
    });
    gsap.utils.toArray(".codebg>span").forEach(function(c){
      gsap.fromTo(c,{y:60},{y:-60,ease:"none",scrollTrigger:{trigger:c.parentNode.parentNode,start:"top bottom",end:"bottom top",scrub:true}});
    });

    /* Site list and cards */
    gsap.from(".sites li",{x:-50,opacity:0,duration:.7,ease:"power3.out",stagger:.08,scrollTrigger:{trigger:".sites",start:"top 85%"}});
    gsap.set(".reveal",{y:56,opacity:0});
    ScrollTrigger.batch(".reveal",{start:"top 92%",once:true,onEnter:function(b){
      gsap.to(b,{y:0,opacity:1,duration:.85,ease:"power3.out",stagger:.12,overwrite:true});
    }});

    /* Projects: horizontal on large screens, icebergs drift behind */
    var mm=gsap.matchMedia();
    mm.add("(min-width: 64rem)",function(){
      var sec=document.getElementById("projects"),track=sec.querySelector(".track");
      sec.classList.add("hs");
      var dist=function(){return Math.max(0,track.scrollWidth-innerWidth)};
      var st={trigger:sec,start:"top top",end:function(){return "+="+dist()},scrub:1,invalidateOnRefresh:true};
      var tw=gsap.to(track,{x:function(){return -dist()},ease:"none",scrollTrigger:Object.assign({pin:true},st)});
      gsap.to(".bergs",{x:-260,ease:"none",scrollTrigger:Object.assign({},st)});
      sec.querySelectorAll(".pcard").forEach(function(c){
        gsap.from(c,{y:70,rotate:3,opacity:.25,ease:"none",
          scrollTrigger:{trigger:c,containerAnimation:tw,start:"left 100%",end:"left 65%",scrub:true}});
        var n=c.querySelector(".num");
        if(n)gsap.fromTo(n,{xPercent:40},{xPercent:-40,ease:"none",
          scrollTrigger:{trigger:c,containerAnimation:tw,start:"left right",end:"right left",scrub:true}});
      });
      return function(){sec.classList.remove("hs")};
    });
    mm.add("(max-width: 63.99rem)",function(){
      gsap.utils.toArray(".pcard").forEach(function(c){
        gsap.from(c,{y:60,opacity:0,duration:.8,ease:"power3.out",scrollTrigger:{trigger:c,start:"top 90%"}});
      });
      gsap.fromTo(".bergs",{x:60},{x:-60,ease:"none",scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:true}});
    });

    /* AI section expands */
    gsap.fromTo(".frame",{clipPath:"inset(5% 4% 5% 4% round 24px)"},{clipPath:"inset(0% 0% 0% 0% round 0px)",ease:"none",
      scrollTrigger:{trigger:".expand",start:"top 85%",end:"top 5%",scrub:true}});
    gsap.from(".frame .trio>div",{y:50,opacity:0,stagger:.15,duration:.8,ease:"power3.out",scrollTrigger:{trigger:".frame .trio",start:"top 85%"}});

    /* Marquee speeds up with scrolling */
    var loop=gsap.to(".mq-track",{xPercent:-50,ease:"none",duration:32,repeat:-1});
    ScrollTrigger.create({start:0,end:"max",onUpdate:function(s){
      var v=Math.min(Math.abs(s.getVelocity())/350,6);
      gsap.to(loop,{timeScale:1+v,duration:.25,overwrite:true,onComplete:function(){gsap.to(loop,{timeScale:1,duration:1.2})}});
    }});

    /* Skills: groups rise, chips pop when opened */
    gsap.from(".skill",{y:30,opacity:0,duration:.6,ease:"power3.out",stagger:.06,scrollTrigger:{trigger:".acc",start:"top 88%"}});
    var rt;
    document.querySelectorAll(".skill").forEach(function(d){
      d.addEventListener("toggle",function(){
        if(d.open)gsap.from(d.querySelectorAll(".chips li"),{y:10,opacity:0,duration:.35,stagger:.03,ease:"power2.out"});
        clearTimeout(rt);rt=setTimeout(function(){ScrollTrigger.refresh()},400);
      });
    });

    /* Experience: timeline draws, lighthouse beam sweeps */
    gsap.fromTo(".tl .fill",{scaleY:0},{scaleY:1,ease:"none",scrollTrigger:{trigger:".tl",start:"top 70%",end:"bottom 75%",scrub:true}});
    gsap.utils.toArray(".tl-item").forEach(function(it){
      ScrollTrigger.create({trigger:it,start:"top 70%",onEnter:function(){it.classList.add("lit")},onLeaveBack:function(){it.classList.remove("lit")}});
      gsap.from(it.children,{x:30,opacity:0,duration:.7,ease:"power3.out",stagger:.06,scrollTrigger:{trigger:it,start:"top 82%"}});
    });
    gsap.fromTo(".beam",{rotation:-24,svgOrigin:"120 102"},{rotation:20,svgOrigin:"120 102",ease:"none",
      scrollTrigger:{trigger:"#experience",start:"top bottom",end:"bottom top",scrub:true}});

    /* About and footer */
    gsap.from(".about img",{scale:.6,rotate:-10,opacity:0,duration:1.1,ease:"back.out(1.6)",scrollTrigger:{trigger:".about",start:"top 80%"}});
    gsap.from("#about .trio>div",{y:40,opacity:0,stagger:.12,duration:.8,ease:"power3.out",scrollTrigger:{trigger:"#about .trio",start:"top 90%"}});
    gsap.from(".signal",{y:80,opacity:0,duration:1.4,ease:"power3.out",scrollTrigger:{trigger:"footer",start:"top 85%"}});
    gsap.from("footer p,footer .mail,footer .links a",{y:30,opacity:0,stagger:.08,duration:.8,ease:"power3.out",scrollTrigger:{trigger:"footer",start:"top 75%"}});

    addEventListener("load",function(){ScrollTrigger.refresh()});
  }catch(err){console.error(err)}
});
