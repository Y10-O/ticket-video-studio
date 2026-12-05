let state=null,offset=0,model;
const elem=id=>document.getElementById(id);
const stageParams = new URLSearchParams(location.search);
const deskMonitor = stageParams.get("monitor") === "1";
const stageAudio = deskMonitor || stageParams.get("audio") === "1" ? new Audio() : null;
// Ten milliseconds of silent PCM lets a viewer enable this element before the first reply.
const silentWav = "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
let clipStart = null;
let audioChecked = false;
let enableSound;
let listening = !deskMonitor;

function alignAudio() {
  if (clipStart !== null && Number.isFinite(stageAudio.duration)) {
    stageAudio.currentTime = Math.max(0, Math.min(stageAudio.duration, Date.now()/1000 + offset - clipStart));
  }
}

function showSoundButton() {
  if (!enableSound) {
    enableSound = document.createElement("button");
    enableSound.id = "enable-stage-sound";
    if (deskMonitor) enableSound.className = "desk-monitor";
    enableSound.type = "button";
    enableSound.onclick = () => {
      listening = !listening;
      clipStart = null;
      audioChecked = false;
      if (listening) syncAudio(state);
      else stageAudio.pause();
      showSoundButton();
    };
    document.body.append(enableSound);
  }
  enableSound.hidden = !deskMonitor && listening;
  enableSound.textContent = deskMonitor
    ? (listening ? "关闭导播台监听" : "开启导播台监听")
    : "开启舞台声音";
}

function playStageAudio() {
  const source = stageAudio.src;
  stageAudio.play().catch(error => {
    if (stageAudio.src !== source || error.name !== "NotAllowedError") return;
    listening = false;
    showSoundButton();
  });
}

function syncAudio(state) {
  if (!stageAudio || !state?.hostName) return;
  if (deskMonitor && !enableSound) showSoundButton();
  if (!listening) return;
  const clip = state.playing;
  if (!clip?.start) {
    if (clipStart !== null) {
      clipStart = null;
      stageAudio.onloadedmetadata = null;
      stageAudio.pause();
    }
    if (!audioChecked) {
      audioChecked = true;
      stageAudio.src = silentWav;
      playStageAudio();
    }
    return;
  }
  if (clipStart === clip.start) return;
  audioChecked = true;
  clipStart = clip.start;
  stageAudio.onloadedmetadata = alignAudio;
  stageAudio.src = "/audio?start=" + encodeURIComponent(clip.start);
  playStageAudio();
}
async function sync(){
  try{const before=Date.now();const r=await fetch("/api/state");if(!r.ok) throw Error();
    state=await r.json();offset=state.serverTime-(before+Date.now())/2000;
    syncAudio(state);
    if (state.hostName && document.querySelector(".label")) document.querySelector(".label").textContent = "AI 虚拟主播 · " + state.hostName;
    elem("name").textContent=state.product;
    if (typeof workroomView !== "undefined") workroomView.show(state);
    else if (typeof arenaView !== "undefined") arenaView.show(state);
    else {elem("kind").textContent=state.playing?.kind||"当前商品";elem("subtitle").textContent=state.playing?.text||""}}
  catch{state=null;if(typeof workroomView !== "undefined")workroomView.disconnect();else elem("subtitle").textContent="导播台连接中断"}
  setTimeout(sync,300);
}
async function loadAvatar(){
  const canvas=elem("avatar"), stage=canvas.parentElement;
  const app=new PIXI.Application({view:canvas,resizeTo:stage,backgroundAlpha:0,antialias:true,autoDensity:true,resolution:Math.min(devicePixelRatio,2)});
  model=await PIXI.live2d.Live2DModel.from("/live2d/live2d-model/Hiyori/Hiyori.model3.json",{autoInteract:false});
  app.stage.addChild(model);
  const baseWidth=model.width,baseHeight=model.height;
  function size(){
    const w=stage.clientWidth, h=stage.clientHeight;
    const atDesk = typeof workroomView !== "undefined";
    const scale=atDesk ? Math.min(w*2.05/baseWidth,h*2.45/baseHeight) : Math.min(w*1.48/baseWidth,h*1.72/baseHeight);
    model.scale.set(scale);model.anchor.set(.5,0);model.position.set(w*.5,h*(atDesk ? .047 : .075));
  }
  size();new ResizeObserver(()=>{app.resize();size()}).observe(stage);
  model.internalModel.on("beforeModelUpdate",()=>{
    if (typeof workroomView !== "undefined") workroomView.pose(model.internalModel.coreModel);
    const sound=state?.playing;const frame=sound?.envelope?Math.floor((Date.now()/1000+offset-sound.start)/.08):-1;
    model.internalModel.coreModel.setParameterValueById("ParamMouthOpenY",sound?.envelope?.[frame]||0);
  });
  elem("loading").hidden=true;document.documentElement.dataset.avatar="ready";
}
loadAvatar().catch(()=>{elem("loading").textContent="形象载入失败，请启用浏览器硬件加速后刷新。";document.documentElement.dataset.avatar="error"});
sync();
