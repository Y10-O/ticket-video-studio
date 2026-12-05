// Draw the same page in every preview. Only interpolate between server snapshots.
const workroomView = (() => {
  const canvas = document.getElementById("paper");
  const ctx = canvas.getContext("2d");
  const dialog = document.getElementById("dialog");
  let book, received = 0, lowering = 0, poseTime = 0;

  function show(state) {
    if (document.title !== state.product) document.title = state.product;
    book = state.workroom;
    received = performance.now();
    const line = state.playing;
    const speaking = line && !line.preparing;
    document.getElementById("activity").textContent = !state.running ? "已暂停" : speaking ? "接弹幕" :
      !book.drawing ? "听你说" : book.progress < .15 ? "整理画稿" : book.progress < 1 ? "画条小鱼" : "欣赏画稿";
    document.getElementById("pageNumber").textContent = String(book.page).padStart(2, "0");
    dialog.hidden = !speaking;
    document.getElementById("viewerLine").textContent = line?.question ? "弹幕　" + line.question : "";
    document.getElementById("subtitle").textContent = speaking ? line.text : "";
  }

  function disconnect() {
    book = book && {...book, drawing:false};
    dialog.hidden = false;
    document.getElementById("activity").textContent = "连接中断";
    document.getElementById("viewerLine").textContent = "";
    document.getElementById("subtitle").textContent = "等待本地排练台重新连接…";
  }

  function pose(core) {
    const now = performance.now();
    const dt = Math.min((now - poseTime) / 1000, .1);
    poseTime = now;
    const target = book?.drawing && book.progress < 1 ? 1 : 0;
    lowering += (target - lowering) * (1 - Math.exp(-6 * dt));
    core.setParameterValueById("ParamAngleY", -24 * lowering + 1.4 * Math.sin(now / 1900));
    core.setParameterValueById("ParamAngleX", (6 + 2 * Math.sin(now / 740)) * lowering);
    core.setParameterValueById("ParamAngleZ", -6 * lowering);
    core.setParameterValueById("ParamEyeBallY", -.8 * lowering);
    core.setParameterValueById("ParamEyeBallX", .18 * lowering * Math.sin(now / 560));
    core.setParameterValueById("ParamBodyAngleY", -4 * lowering);
  }

  // A path is a start point followed by cubic Bézier segments.
  function stroke(path, fraction, color, width) {
    const end = Math.min(1, Math.max(0, fraction)) * (path.length - 1);
    let point = path[0];
    ctx.beginPath();
    ctx.moveTo(...point);
    for (let i = 0; i < Math.ceil(end); i++) {
      const [x,y] = path[i].slice(-2);
      const [ax,ay,bx,by,cx,cy] = path[i + 1];
      const until = Math.min(1, end - i);
      const steps = Math.ceil(until * 26);
      for (let j = 1; j <= steps; j++) {
        const t = until * j / steps, u = 1 - t;
        point = [u*u*u*x + 3*u*u*t*ax + 3*u*t*t*bx + t*t*t*cx,
                 u*u*u*y + 3*u*u*t*ay + 3*u*t*t*by + t*t*t*cy];
        ctx.lineTo(...point);
      }
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    return point;
  }

  function circle(x,y,r) {
    const d = r * .55;
    return [[x+r,y],[x+r,y+d,x+d,y+r,x,y+r],[x-d,y+r,x-r,y+d,x-r,y],
      [x-r,y-d,x-d,y-r,x,y-r],[x+d,y-r,x+r,y-d,x+r,y]];
  }

  function pencil(x,y) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.82);
    ctx.shadowColor = "#51423460"; ctx.shadowBlur = 2; ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#c87946"; ctx.fillRect(7,-3,44,6);
    ctx.shadowColor = "transparent"; ctx.fillStyle = "#f3bf72"; ctx.fillRect(7,-3,44,1.5);
    ctx.fillStyle = "#abc2ac"; ctx.fillRect(46,-3,5,6);
    ctx.fillStyle = "#d78377"; ctx.fillRect(51,-3,4,6);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(8,-3); ctx.lineTo(8,3);
    ctx.fillStyle = "#dab383"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(2.9,-1.2); ctx.lineTo(2.9,1.2);
    ctx.fillStyle = "#324746"; ctx.fill(); ctx.restore();
  }

  function draw(now) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth*dpr), height = Math.round(canvas.clientHeight*dpr);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(width/420, 0, 0, height/185, 0, 0);
    ctx.clearRect(0,0,420,185);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.font = '17px "KaiTi","Microsoft YaHei",sans-serif';
    ctx.fillStyle = "#636e60"; ctx.strokeStyle = "#8d9c8d"; ctx.lineWidth = 1.4;
    ctx.strokeRect(43,52,12,12); ctx.fillText("整理草稿",65,64);
    ctx.strokeRect(43,84,12,12); ctx.fillText("画点什么",65,96);
    const p = Math.min(1,(book?.progress || 0) + (book?.drawing ? Math.min(now-received,420)/32000 : 0));
    const v = book?.variant || 0;
    const back = [54,42,65][v], tail = [28,48,26][v];
    const steps = [
      [.00,.15,[[44,58],[47,61,48,64,49,65],[51,58,56,53,60,48]],"#557b70",2.5],
      [.15,.45,[[219,111],[230,back,282,back,311,101],[287,132,250,149,219,111]],"#386b71",2.9],
      [.45,.56,[[311,101],[319,90,323+tail/2,84,317+tail,80],[313+tail,99,315+tail,116,320+tail,122],[330,116,321,108,311,101]],"#386b71",2.9],
      [.56,.63,circle(239,100,2.8),"#324c53",3.5],
      [.63,.72,[[249,86],[256,97,255,109,248,117]],"#56858a",1.7],
      [.72,.81,[[265,105],[269,102,279,100,287,102],[280,110,275,112,268,113]],"#56858a",1.9],
      [.81,.87,circle(207,92,4),"#63949b",1.9],
      [.87,.94,circle(195,78,6),"#63949b",1.9],
      [.94,1,circle(207,64,3),"#63949b",1.6],
    ];
    let tip = steps[0][2][0];
    for(const [start,end,path,color,w] of steps) {
      if(p < start) break;
      tip = stroke(path,(p-start)/(end-start),color,w);
    }
    if(book?.drawing && p < 1) pencil(...tip); else pencil(340,153);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return {show, pose, disconnect};
})();
