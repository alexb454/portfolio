/* "Build as you scroll" test: only runs with ?genie in the URL.
   First load: the hero is shown as its own source code, and the first bit of
   scrolling sweeps a build line down it to reveal the real hero.
   After that, every section builds visually: each block is outlined with a
   tag, then its content types or wipes in, then the outline fades and the
   section's own background fills in. Scrolling back up un-builds it. */
(function(){
  if(!/[?&]genie\b/.test(location.search))return;
  function run(){
    try{
      if(!window.gsap||!window.ScrollTrigger||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      gsap.registerPlugin(ScrollTrigger);

      var css=document.createElement("style");
      css.textContent=
        /* Hero source code */
        ".cg{position:absolute!important;inset:0!important;z-index:9!important;pointer-events:none;--p:0}"+
        ".cg-src{position:absolute;inset:0;overflow:hidden;background:#0F1C26;clip-path:inset(calc(var(--p)*1%) 0 0 0);"+
          "font:400 .78rem/1.6 ui-monospace,'SF Mono',Menlo,Consolas,monospace;color:#9DB0BC;padding:1.25rem 0;counter-reset:ln}"+
        ".cg-code div{white-space:pre;overflow:hidden;text-overflow:ellipsis;padding-right:1rem}"+
        ".cg-code div::before{counter-increment:ln;content:counter(ln);display:inline-block;width:3.2rem;padding-right:1rem;text-align:right;color:#3B5066}"+
        ".cg-src b{font-weight:400;color:#FFD76A}.cg-src u{text-decoration:none;color:#C9D6DF}.cg-src em{font-style:normal;color:#E8B130;opacity:.8}"+
        ".cg-line{position:absolute;left:0;right:0;top:calc(var(--p)*1%);height:2px;background:#FFD76A;box-shadow:0 0 18px 3px rgba(255,215,106,.55)}"+
        ".cg-line span{position:absolute;right:1rem;top:.45rem;font:600 .7rem/1 ui-monospace,Menlo,monospace;background:#FFD76A;color:#17303F;padding:.3rem .5rem;border-radius:4px}"+
        ".cg-hint{position:absolute;left:50%;top:calc(100svh - 11rem);background:#17303F;padding:.5rem .8rem;border-radius:999px;transform:translateX(-50%);font:600 .8rem/1 ui-monospace,Menlo,monospace;color:#FFD76A;opacity:.85;animation:cgbob 1.6s ease-in-out infinite}"+
        "@keyframes cgbob{50%{transform:translate(-50%,6px)}}"+
        ".cg.done{display:none}.cg.started .cg-hint{display:none}"+
        "@media (max-width:40rem){.cg-src{font-size:.66rem}.cg-code div::before{width:2.2rem;padding-right:.6rem}}"+
        /* Visual build */
        ".bp-paper,.bp-wires{position:absolute!important;inset:0!important;pointer-events:none}"+
        ".bp-paper{z-index:0!important;background-color:var(--bg);background-image:linear-gradient(color-mix(in srgb,var(--ink) 9%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--ink) 9%,transparent) 1px,transparent 1px);background-size:24px 24px}"+
        ".bp-wires{z-index:6!important;overflow:hidden}"+
        ".bp-wire{position:absolute;color:var(--ink);background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--ink) 7%,transparent) 0 1px,transparent 1px 9px)}"+
        ".bp-wire svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}"+
        ".bp-wire rect{fill:none;stroke:currentColor;stroke-width:1.5;stroke-opacity:.55;vector-effect:non-scaling-stroke}"+
        ".bp-wire b{position:absolute;left:-1px;top:-1.25rem;font:600 .68rem/1 ui-monospace,Menlo,monospace;background:var(--yellow);color:#17303F;padding:.2rem .35rem;border-radius:3px;white-space:nowrap}";
      document.head.appendChild(css);

      /* Plays an animation forward as you scroll, never backward.
         When it reaches the end, done() cleans up so the page is exactly the normal site. */
      function oneWay(anim,st,done,keep){
        anim.pause();var max=0,finished=false;
        function go(self){
          if(self.progress<=max||finished)return;
          max=self.progress;
          gsap.to(anim,{progress:max,duration:.35,ease:"none",overwrite:true,onComplete:function(){
            if(max<1||finished)return;
            finished=true;if(done)done();if(!keep)trig.kill();
          }});
        }
        st.onUpdate=go;st.onRefresh=go;
        var trig=ScrollTrigger.create(st);
        return trig;
      }

      /* ---------- Hero: starts as code ---------- */
      function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
      function hl(line){
        return esc(line)
          .replace(/"[^"]*"/g,function(m){return "<em>"+m+"</em>"})
          .replace(/(\s)([\w:-]+)(?==)/g,"$1<u>$2</u>")
          .replace(/(&lt;\/?)([\w-]+)/g,"$1<b>$2</b>");
      }
      var hero=document.getElementById("hero"),head=document.querySelector("header.top");
      var lines=hero.outerHTML.replace(/="([^"]{60,})"/g,'="…"').split("\n")
        .map(function(l){return l.replace(/\s+$/,"")}).filter(Boolean)
        .map(function(l){return l.length>140?l.slice(0,140)+"…":l});
      var cg=document.createElement("div");cg.className="cg";cg.setAttribute("aria-hidden","true");
      cg.innerHTML='<div class="cg-src"><div class="cg-code">'+lines.map(function(l){return "<div>"+hl(l)+"</div>"}).join("")+
        '</div></div><div class="cg-line"><span>building…</span></div><div class="cg-hint">scroll to build ↓</div>';
      hero.querySelector(".scene").appendChild(cg);
      var heroBuild=gsap.fromTo(cg,{"--p":0},{"--p":100,ease:"none",
        onUpdate:function(){if(this.progress()>0)cg.classList.add("started")}});
      // The pin stays (removing it would make the page jump), but the code layer is gone for good
      oneWay(heroBuild,{trigger:hero,start:function(){return "top "+head.offsetHeight},end:"+=90%",pin:true,refreshPriority:1},
        function(){cg.remove()},true);

      /* ---------- Everything else: builds visually ---------- */
      var BLOCKS="h2,.eyebrow,.lead,.subhead,.reel,.stat,.cap,.site,.step,.pcard,.askbar,.chips,"+
        ".tl-item>time,.tl-item>h3,.tl-item>.co,.tl-item>ul,.edu-h,.edu>div,.lighthouse,.signal,.sea,"+
        ".mail,.links,footer p,footer small";
      var TEXT=/^(H2|H3|P|TIME|SMALL)$/;
      function tag(el){
        if(el.matches(".pcard,.site,.cap,.stat,.step,.edu>div"))return "&lt;card&gt;";
        if(el.matches("svg"))return "&lt;svg&gt;";
        if(el.matches(".reel"))return "&lt;video&gt;";
        if(el.matches(".chips,.links"))return "&lt;nav&gt;";
        if(el.matches(".askbar"))return "&lt;banner&gt;";
        if(el.matches(".mail"))return "&lt;a&gt;";
        return "&lt;"+el.tagName.toLowerCase()+"&gt;";
      }
      var wires=[];
      document.querySelectorAll(".stats-band,.band,.projects,.expand,footer").forEach(function(sec){
        var box=sec.querySelector(".frame")||sec;
        var paper=document.createElement("div");paper.className="bp-paper";paper.setAttribute("aria-hidden","true");
        box.insertBefore(paper,box.firstChild);
        var layer=document.createElement("div");layer.className="bp-wires";layer.setAttribute("aria-hidden","true");
        box.appendChild(layer);

        // The section's real background fills in once building is under way
        oneWay(gsap.fromTo(paper,{opacity:1},{opacity:0,ease:"none"}),
          {trigger:sec,start:"top 55%",end:"clamp(top 5%)"},function(){paper.remove()});
        var left=0; // blocks still building in this section

        [].slice.call(box.querySelectorAll(BLOCKS)).filter(function(el,i,a){
          return !a.some(function(o){return o!==el&&o.contains(el)});
        }).forEach(function(el){
          var w=document.createElement("div");w.className="bp-wire";
          w.innerHTML='<svg><rect x="0" y="0" width="100%" height="100%" rx="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg><b>'+tag(el)+"</b>";
          layer.appendChild(w);wires.push({el:el,w:w,box:box});
          var rect=w.querySelector("rect"),label=w.querySelector("b");
          var chars=Math.max(4,Math.min(48,(el.textContent||"").trim().length));
          left++;
          var tl=gsap.timeline()
            .fromTo(w,{opacity:0},{opacity:1,duration:.05},0)
            .fromTo(rect,{attr:{"stroke-dashoffset":1}},{attr:{"stroke-dashoffset":0},duration:.35,ease:"none"},0)
            .fromTo(label,{opacity:0,y:6},{opacity:1,y:0,duration:.1},.05)
            .fromTo(el,{clipPath:"inset(0% 100% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:.4,
              ease:TEXT.test(el.tagName)?"steps("+chars+")":"power1.inOut"},.35)
            .to(w,{opacity:0,duration:.2},.8);
          oneWay(tl,{trigger:el,start:"top 96%",end:"clamp(top 52%)"},function(){
            gsap.set(el,{clearProps:"clipPath"});w.remove();
            wires=wires.filter(function(o){return o.w!==w});
            if(--left===0)layer.remove();
          });
        });
      });
      function place(){
        wires.forEach(function(o){
          var b=o.box.getBoundingClientRect(),r=o.el.getBoundingClientRect();
          o.w.style.display=r.width?"":"none";
          o.w.style.left=(r.left-b.left)+"px";o.w.style.top=(r.top-b.top)+"px";
          o.w.style.width=r.width+"px";o.w.style.height=r.height+"px";
        });
      }
      ScrollTrigger.addEventListener("refresh",place);

      // The hero pin adds scroll space, so main.js's triggers are re-measured after it
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      addEventListener("load",function(){ScrollTrigger.refresh()});
    }catch(err){console.error(err)}
  }
  if(document.readyState==="loading")addEventListener("DOMContentLoaded",run);else run();
})();
