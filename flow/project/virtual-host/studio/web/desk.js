const el = id => document.getElementById(id);
let key = "", catalogKey = "", currentState;
const notice = text => el("notice").textContent = text;
async function api(path, body) {
  const opts = body === undefined ? {} : {method:"POST",headers:{"Content-Type":"application/json","X-Studio-Key":key},body:JSON.stringify(body)};
  const res = await fetch(path,opts);
  const data = await res.json();
  if (!res.ok) throw Error(typeof data.detail === "string" ? data.detail : "请求格式有误");
  return data;
}
function run(task) {return async e => {if(e)e.preventDefault();try{await task();await refresh()}catch(err){notice(err.message)}}}
function node(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
function modeHint(){el("modeHint").textContent = currentState?.arena?.source ? "问票价时会显示联赛公告票档。余票和直播间商品编号需要在选品端核实。" : currentState?.arena ? "在下方发本地弹幕。晓伊说完当前一句就会接话，球场随回复切换视角。" : el("mode").value==="operator" ? "主播选择讲解段落和要播出的答复。直播伴侣可单独采集真人麦克风。" : "冷场时聊点可爱的，顺带讲品。有弹幕先接话，聊完再接回商品。"}
function paint(s) {
  currentState=s; el("status").textContent=s.running?(s.mode==="operator"?"人工主持中":"排练中"):"待机";
  if(s.workroom && !document.body.dataset.workroom){
    document.body.dataset.workroom="true";
    document.title=document.querySelector("h1").textContent=s.product+" · 本地排练";
    el("products").closest("label").hidden=true;el("mode").closest("label").hidden=true;
    el("pair").hidden=true;el("next").hidden=true;el("catalog").closest("details").hidden=true;
    el("question").placeholder="你在画鱼，还是在摸鱼？";el("mode").value="rehearsal";
    el("start").textContent="继续排练";
  }
  if(s.arena && !document.body.dataset.arena){
    const source=s.arena.source;
    document.body.dataset.arena=source?"tickets":"badminton";
    document.title=document.querySelector("h1").textContent=source?"看个比赛 · 门票排练台":"羽毛球本地排练台";
    el("productLabel").textContent="当前排练赛事";
    el("products").disabled=s.products.length===1;el("pair").hidden=true;el("catalog").closest("details").hidden=true;
    el("question").placeholder=source?"例如：瑞昌站 A 档多少钱？":"发条弹幕，比如：想看脚步选哪档？";el("mode").value="rehearsal";
    el("ticketSourcePanel").hidden=!source;
  }
  if(s.arena?.source && el("sourceInfo").dataset.product!==s.active){
    const src=s.arena.source, info=el("sourceInfo"); info.dataset.product=s.active;
    info.replaceChildren(document.createTextNode(src.account+" · 核对日期 "+src.checkedOn+"　"));
    for(const [label,url] of [["抖音作品",src.works[0]],["联赛公告",src.notice],["票源方公告",src.providerNotice]]){
      const a=node("a",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";info.append(a,"　");
    }
    info.append("抖音商品挂载待确认");
  }
  const names=JSON.stringify(s.products);
  if(names!==catalogKey){el("products").replaceChildren(...s.products.map(p=>new Option(p.name,p.id)));catalogKey=names}
  el("products").value=s.active;el("mode").disabled=s.running;if(s.running)el("mode").value=s.mode;modeHint();
  el("start").disabled=s.running;el("stop").disabled=!s.running;el("next").disabled=!s.running||s.mode!=="operator";
  el("script").textContent=s.error||s.playing?.text||(s.thinking?"正在想怎么回复这条弹幕…":s.next);el("queue").textContent="待播 "+s.pending+" 条";
  el("scriptLabel").textContent="第 "+s.round+" 轮 · "+s.script_source;
  if(s.workroom){
    el("scriptLabel").textContent="手账 · 第 "+s.workroom.page+" 页";
    el("script").textContent=s.error||s.playing?.text||s.workroom.detail;
    el("modeHint").textContent=s.hostName
      ? "主播收到弹幕后会停笔回复。可在主播画面右上方开关导播台监听。"
      : "主播会停笔回复本房弹幕，聊完继续画画。";
  }
  if(s.generation_note)el("modeHint").textContent=s.generation_note;
  const drafts=el("drafts");const signature=JSON.stringify(s.drafts);
  if(drafts.dataset.key!==signature){drafts.dataset.key=signature;drafts.replaceChildren(...s.drafts.map(d=>{
    const row=node("div","","draft");row.append(node("small",d.kind+" · "+d.question),node("p",d.text));
    const b=node("button","播出这条答复","secondary");b.onclick=run(()=>api("/api/approve",{id:d.id}));row.append(b);return row;}))}
  const events=el("events");events.replaceChildren(...s.events.slice(0,8).map(e=>{const r=node("div","","entry");r.append(node("small",e.time+"  "+e.kind),node("span",e.text));return r;}));
  if(!s.events.length)events.append(node("span","开始主持或排练后，这里会显示弹幕和已播内容。","muted"));
}
async function refresh(){paint(await api("/api/state"))}
el("mode").onchange=modeHint;
el("start").onclick=run(()=>api("/api/control",{action:"start",mode:el("mode").value}));
el("stop").onclick=run(()=>api("/api/control",{action:"stop"}));
el("next").onclick=run(()=>api("/api/approve",{id:"next"}));
el("products").onchange=run(()=>api("/api/select",{id:el("products").value}));
el("pickWork").onsubmit=async e=>{e.preventDefault();try{
  await api("/api/tickets/work",{url:el("workUrl").value.trim()});await refresh();
  el("workResult").textContent="已匹配本地票单："+currentState.product;
}catch(err){el("workResult").textContent=err.message}};
el("ask").onsubmit=run(async()=>{const input=el("question"), content=input.value;
  notice("正在接收弹幕…");
  const r=await api("/send",{type:"comment",data:{platform:"local",username:"试播",content,event_id:crypto.randomUUID()}});
  notice(r.message);if(r.message==="已接收" && input.value===content)input.value=""});
el("pair").onclick=run(async()=>{await navigator.clipboard.writeText(key);notice("已复制。粘贴到浏览器的抖音弹幕扩展中。")});
el("save").onclick=run(async()=>{await api("/api/catalog",JSON.parse(el("catalog").value));notice("商品资料已保存")});
(async()=>{try{key=(await api("/api/pair")).key;el("catalog").value=JSON.stringify(await api("/api/catalog"),null,2);await refresh();
  setInterval(()=>refresh().catch(()=>{el("status").textContent="连接中断，请重启导播台"}),650)}catch(err){notice(err.message)}})();
