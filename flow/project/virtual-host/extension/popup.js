const get=id=>document.getElementById(id);
chrome.storage.local.get("key").then(x=>get("key").value=x.key||"");
async function send(action){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 if(!tab?.url?.startsWith("https://live.douyin.com/"))throw Error("请打开自己的抖音直播间网页");
 const key=get("key").value.trim();if(!key&&action==="pick")throw Error("请填写导播台连接码");
 await chrome.storage.local.set({key});await chrome.scripting.executeScript({target:{tabId:tab.id},files:["content.js"]});
 const response=await chrome.tabs.sendMessage(tab.id,{action});get("status").textContent=response||"";
 if(action==="pick")window.close();
}
for(const [id,action] of [["start","pick"],["stop","stop"]]) get(id).onclick=()=>send(action).catch(e=>get("status").textContent=e.message);
