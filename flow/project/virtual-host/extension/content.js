(()=>{if(globalThis.__shopCommentBridge)return;globalThis.__shopCommentBridge=true;
let observer, healthTimer, pickHandler, badge, sequence=0;
const session=crypto.randomUUID();
function show(text){if(!badge){badge=document.createElement("div");badge.setAttribute("data-shop-status","");Object.assign(badge.style,{position:"fixed",bottom:"12px",right:"12px",zIndex:"2147483647",background:"#194c38",color:"white",padding:"8px",borderRadius:"6px",fontSize:"13px",pointerEvents:"none"});document.body.append(badge)}badge.textContent=text}
function stop(){observer?.disconnect();observer=null;clearInterval(healthTimer);if(pickHandler)document.removeEventListener("click",pickHandler,true);pickHandler=null;badge?.remove();badge=null}
function parse(row){
  const text=(row.innerText||row.textContent||"").trim();
  const paired=text.match(/^([^：:\n]{1,45})\s*[：:]\s*([\s\S]{1,300})$/);
  if(paired)return {user:paired[1].trim(),text:paired[2].trim()};
  const nick=row.querySelector('[data-e2e*="nickname"],[data-e2e*="user-name"],[data-e2e*="owner-name"],a[href*="/user/"]');
  const user=nick?.textContent?.trim();
  if(!user||!text.startsWith(user)||user.length>45)return null;
  const content=text.slice(user.length).trim();
  return content&&content.length<=300?{user,text:content}:null;
}
function rowFrom(target){let row=target;
  while(row&&row!==document.body){const siblings=[...(row.parentElement?.children||[])].filter(n=>n!==row&&n.tagName===row.tagName);
    if(parse(row)&&siblings.some(n=>parse(n)))return row;
    row=row.parentElement}
  return null}
function start(){stop();show("请点一条带有“昵称：内容”的普通评论");pickHandler=e=>{e.preventDefault();e.stopImmediatePropagation();
  const row=rowFrom(e.target);if(!row){show("未识别到多行评论，请等出现两条普通评论后再选");return}
  document.removeEventListener("click",pickHandler,true);pickHandler=null;
  const parent=row.parentElement;const seen=new WeakMap();
  Array.from(parent.children).forEach(n=>seen.set(n,n.textContent));
  observer=new MutationObserver(records=>{
    if(!parent.isConnected){stop();show("评论区已重建，请重新选择评论");return}
    const touched=new Set();for(const r of records){const nodes=r.type==="childList"?[r.target,...r.addedNodes]:[r.target];
      for(let n of nodes){if(n.nodeType!==1)n=n.parentElement;while(n&&n.parentElement!==parent)n=n.parentElement;if(n?.parentElement===parent)touched.add(n)}}
    for(const n of touched){if(n.tagName!==row.tagName||seen.get(n)===n.textContent)continue;const data=parse(n);if(!data)continue;seen.set(n,n.textContent);
      chrome.runtime.sendMessage({kind:"comment",...data,id:session+"-"+(++sequence)}).then(result=>show("弹幕连接 · "+result+" · "+sequence)).catch(()=>show("连接已断开，请重新选择评论"))}
  });observer.observe(parent,{subtree:true,childList:true,characterData:true});
  healthTimer=setInterval(()=>{if(!parent.isConnected){stop();show("评论区已重建，请重新选择评论")}},1500);
  show("已连接 · 等待新弹幕")};
  document.addEventListener("click",pickHandler,true)}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{if(msg.action==="pick"){start();reply("请选择评论")}else if(msg.action==="stop"){stop();reply("已停止读取")}});
})();
