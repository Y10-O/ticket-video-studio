const arenaView = (() => {
  const canvas = document.getElementById("court");
  const ctx = canvas.getContext("2d");
  const mapLabels = {overview:"全场示意", side:"边线视角示意", end:"底线视角示意", seating:"看台区域示意"};
  let cue = "overview", yaw = -.64, lastTime = 0;
  const angles = {side:-1.35, end:-.09, chat:-.92};
  let tierKey = "";
  function show(s) {
    const utterance = s.playing?.preparing ? null : s.playing;
    cue = utterance?.cue || "overview";
    const source = s.arena?.source;
    document.getElementById("eventSource").textContent = source ? source.account + " · 联赛公告" : "虚构赛事";
    const priceSource = source ? "公告票价 · 余票待核实" : "示例票档";
    document.getElementById("priceSource").textContent = [priceSource, utterance?.quoteTotal].filter(Boolean).join(" · ");
    document.getElementById("arena").dataset.cue = cue;
    const showTickets = source ? cue === "prices" || cue.startsWith("tier-") :
      ["side", "end", "prices", "seating"].includes(cue) || (cue === "overview" && !!utterance?.question);
    const sessions = utterance?.sessionCard || (s.arena?.sessionLabels || []).join("　/　");
    const showSessions = cue === "sessions" && !!sessions;
    document.getElementById("ticketInfo").hidden = !showTickets && !showSessions;
    document.getElementById("priceFacts").hidden = !showTickets;
    document.getElementById("sessionFacts").hidden = !showSessions;
    if (showSessions) {
      document.getElementById("sessionSource").textContent = source ? "公告场次" : "示例场次";
      document.getElementById("sessionLabels").textContent = sessions;
    }
    document.getElementById("map").hidden = !!source || !showTickets || !mapLabels[cue];
    document.getElementById("angle").textContent = mapLabels[cue] || "";
    const tiers = s.arena?.tiers || [], signature = JSON.stringify(tiers);
    const strip = document.getElementById("tiers");
    if (tierKey !== signature) {
      strip.replaceChildren(...tiers.map(t => {
        const el = document.createElement("div"), label = document.createElement("span"), price = document.createElement("b");
        el.className = "tier"; el.dataset.zone = t.zone;
        label.textContent = t.area ? t.label + " · " + t.area : t.label; price.textContent = "¥" + t.price;
        el.append(label, price); return el;
      })); tierKey = signature;
    }
    for (const el of strip.children) el.classList.toggle("active", el.dataset.zone === cue || cue === "prices");
    const question = document.getElementById("questionLine");
    question.hidden = !utterance?.question;
    question.textContent = utterance?.question ? "弹幕　" + utterance.question : "";
    document.getElementById("kind").textContent = utterance ? " · " + utterance.kind : "";
    document.getElementById("subtitle").textContent = utterance?.text || (s.running ? "晓伊正在准备开口…" : "等待本地排练开始");
  }

  // Court coordinates are in metres. Rotate the same rally for every stand.
  function draw(now) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) { requestAnimationFrame(draw); return; }
    const dpr = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
    const dt = Math.max(0, Math.min((now-lastTime)/1000,.1)); lastTime = now;
    yaw += ((angles[cue] ?? -.64)-yaw)*(1-Math.exp(-dt*4));
    const scale = Math.min(w/17.9,h/12.5), cos = Math.cos(yaw), sin = Math.sin(yaw);
    const project = ([x,z,y=0]) => [w/2+(x*cos-z*sin)*scale,h*.57+((x*sin+z*cos)*.57-y*.84)*scale];
    function path(points, stroke, fill, width=1) {
      ctx.beginPath(); points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    }
    function rect(x1,z1,x2,z2,fill){path([[x1,z1],[x2,z1],[x2,z2],[x1,z2]],null,fill);}
    for(const sign of [-1,1]){
      for(let i=0;i<3;i++){
        const side=3.65+i*.41, end=7.17+i*.36;
        const standColor = zone => cue===zone || cue==="prices" || cue==="seating" ? "#dbf58a" : "#548786";
        rect(sign*side,-6.5,sign*(side+.23),6.5,standColor("side"));
        rect(-3,sign*end,3,sign*(end+.2),standColor("end"));
      }
    }
    rect(-3.3,-6.95,3.3,6.95,"#208b79"); rect(-3.05,-6.7,3.05,6.7,"#21816e");
    const line=(a,b)=>path([a,b],"#dbecce",null,Math.max(1,scale*.058));
    for(const x of [-3.05,-2.59,2.59,3.05])line([x,-6.7],[x,6.7]);
    for(const z of [-6.7,-5.94,-1.98,1.98,5.94,6.7])line([-3.05,z],[3.05,z]);
    line([0,-6.7],[0,-1.98]);line([0,1.98],[0,6.7]);
    const phase=now/1500, step=Math.floor(phase), t=phase-step;
    const hits=[[-1.6,-4.9],[2,4.2],[.85,-2.7],[-1.55,4.7]];
    const a=hits[step%4], b=hits[(step+1)%4];
    const flight=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,1.45+Math.sin(Math.PI*u)*2.65];
    function player(x,z,team,cat){
      const [px,py]=project([x,z,.75]), r=scale*.26;
      path([[x,z],[x,z,1.08]],team,null,scale*.28);
      ctx.beginPath();ctx.arc(px,py-r*1.5,r,0,Math.PI*2);ctx.fillStyle=team;ctx.fill();
      if(cat){ctx.beginPath();ctx.moveTo(px-r,py-r*1.55);ctx.lineTo(px-r,py-3.1*r);
        ctx.lineTo(px,py-2.15*r);ctx.lineTo(px+r,py-3.1*r);ctx.lineTo(px+r,py-r*1.55);ctx.fill();}
      const lift=.15*Math.sin(phase*4+x);
      path([[x,z,.8],[x+.62,z,1.35+lift]],team,null,scale*.08);
      const [rx,ry]=project([x+.72,z,1.55+lift]);ctx.beginPath();ctx.ellipse(rx,ry,r*.65,r, .35,0,Math.PI*2);
      ctx.strokeStyle=team;ctx.lineWidth=Math.max(1,scale*.075);ctx.stroke();
    }
    player(-1.2+.3*Math.sin(phase*2),-4.6,"#ffe197",true);
    player(1.3,-2.4+.32*Math.cos(phase*2),"#ffe197",false);
    path([[-3.15,0,.76],[3.15,0,.76],[3.15,0,1.55],[-3.15,0,1.55]],null,"rgba(212,238,222,.37)");
    line([-3.15,0,1.55],[3.15,0,1.55]);line([-3.15,0],[-3.15,0,1.55]);line([3.15,0],[3.15,0,1.55]);
    player(1.5+.3*Math.sin(phase*2),4.4,"#aceeff",false);player(-1.4,2.65+.32*Math.cos(phase*2),"#aceeff",false);
    path(Array.from({length:8},(_,i)=>flight(Math.max(0,t-.20+i*.20/7))),"#eff9aa",null,scale*.09);
    const [bx,by]=project(flight(t));ctx.beginPath();ctx.arc(bx,by,Math.max(2,scale*.15),0,Math.PI*2);ctx.fillStyle="#ffffed";ctx.fill();
    if(cue==="chat"){const [cx,cy]=project([-1.2,-4.6,2.15]);ctx.font="bold "+Math.max(11,scale*.65)+"px Microsoft YaHei";
      ctx.fillStyle="#ffe197";ctx.fillText("喵！",cx,cy);}
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return {show};
})();
