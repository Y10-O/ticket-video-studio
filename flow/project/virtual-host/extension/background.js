chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(msg.kind!=="comment"||!sender.tab?.url?.startsWith("https://live.douyin.com/"))return;
  (async()=>{
    const {key}=await chrome.storage.local.get("key");
    const res=await fetch("http://127.0.0.1:18660/send",{method:"POST",headers:{"Content-Type":"application/json","X-Studio-Key":key||""},body:JSON.stringify({type:"comment",data:{platform:"dy",username:msg.user,content:msg.text,event_id:msg.id}})});
    const body=await res.json();return res.ok?body.message:"请重新配对导播台";
  })().then(reply,()=>reply("导播台连接失败"));return true;
});
