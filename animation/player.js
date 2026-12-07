import {DURATION, clamp, clockText, sceneAt, cueAt} from './timeline.js';
import {Stage} from './stage.js';
const $=id=>document.getElementById(id);
const audio=$('soundtrack');
const icons={play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4"/>',sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 8q4 4 0 8" fill="none" stroke="currentColor" stroke-width="1.5"/>',muted:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6m0-6l-5 6" stroke="currentColor" stroke-width="1.5"/>',fullscreen:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" fill="none" stroke="currentColor" stroke-width="1.5"/>',replay:'<path d="M5 9a8 8 0 1 1 0 7M5 3v6h6" fill="none" stroke="currentColor" stroke-width="1.7"/>'};
const icon=name=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${icons[name]}</svg>`;
const state={playing:false,time:0,silent:false,silentStart:0,silentBase:0,started:false,captions:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,scene:null,frame:0,token:0,ready:false};
let episode,stage,artwork,buttons=[],currentArt=null;
function preferences(){try{return JSON.parse(localStorage.getItem('bosnatron-player')||'{}');}catch{return {};}}
function savePreferences(){try{localStorage.setItem('bosnatron-player',JSON.stringify({volume:audio.volume,captions:state.captions,reduced:state.reduced,muted:audio.muted}));}catch{/* Private storage is optional. */}}
function announce(message){$('player-status').textContent=message;}
function showMessage(message,failed=false){$('message-text').textContent=message;$('message').hidden=false;$('silent-play').hidden=!failed;$('retry-audio').hidden=!failed;}
function hideMessage(){$('message').hidden=true;}
function now(){return state.silent&&state.playing?clamp(state.silentBase+(performance.now()-state.silentStart)/1000,0,DURATION):state.silent?state.time:clamp(Number.isFinite(audio.currentTime)?audio.currentTime:state.time,0,DURATION);}
function controls(){
  $('play').innerHTML=icon(state.playing?'pause':'play');$('play').setAttribute('aria-label',state.playing?'Pause':'Play');$('play').title=state.playing?'Pause (Space)':'Play (Space)';
  $('start-button').hidden=state.started||state.playing;$('mute').innerHTML=icon(audio.muted||audio.volume===0?'muted':'sound');$('mute').setAttribute('aria-label',audio.muted?'Unmute':'Mute');
  $('captions-toggle').setAttribute('aria-pressed',String(state.captions));$('captions').hidden=!state.captions;
}
function render(time=now()){
  if(!state.ready)return;
  state.time=clamp(time,0,DURATION);stage.render(state.time,state.reduced);
  const scene=sceneAt(episode.scenes,state.time), index=episode.scenes.indexOf(scene);
  if(scene.id!==state.scene){
    state.scene=scene.id;$('shot-count').textContent=`${String(index+1).padStart(2,'0')} — 09`;$('shot-role').textContent=scene.role;$('shot-title').textContent=scene.title;
    $('screen').setAttribute('aria-label',`${scene.title}. ${scene.tagline}`);
    buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
    const img=artwork.scenes?.[scene.id];currentArt=img?.src||null;
    $('scene-art').hidden=true;
    if(currentArt){$('scene-art').alt=img.alt||scene.title;$('scene-art').src=currentArt;}else{$('scene-art').removeAttribute('src');}
    $('layout-label').hidden=!!currentArt;
  }
  if(currentArt){const p=(state.time-scene.start)/(scene.end-scene.start);$('scene-art').style.transform=state.reduced?'none':`scale(${1.025+p*.025}) translate(${p*-.5}%,0)`;}
  const opening=state.time<22;$('title-card').hidden=!opening;$('title-card').style.opacity=state.time<6?'1':String(Math.max(0,1-(state.time-6)/5));
  $('shot-label').hidden=opening||state.time>=213;$('end-card').hidden=state.time<215;
  $('elapsed').textContent=clockText(state.time);$('progress').value=state.time;$('progress').style.setProperty('--progress',`${state.time/DURATION*100}%`);$('progress').setAttribute('aria-valuetext',`${clockText(state.time)} of 3:41`);
  $('caption-text').textContent=state.captions?(cueAt(episode.cues,state.time)?.text||''):'';
}
function tick(){render();if(state.time>=DURATION){pause();render(DURATION);announce('Episode finished. Replay is available.');return;}if(state.playing)state.frame=requestAnimationFrame(tick);}
async function play(){
  if(!state.ready)return;
  if(state.time>=DURATION-.1)seek(0);
  const token=++state.token;
  try{
    if(!state.silent)await audio.play();
    if(token!==state.token){if(!state.playing)audio.pause();return;}
    state.playing=true;state.started=true;state.silentBase=state.time;state.silentStart=performance.now();controls();hideMessage();cancelAnimationFrame(state.frame);tick();announce('Playing.');
  }catch(error){if(token===state.token){state.playing=false;controls();showMessage('Audio could not start. Try Play again, retry the audio, or watch the camera preview without sound.',true);}}
}
function pause(){state.time=now();state.token++;state.playing=false;audio.pause();cancelAnimationFrame(state.frame);controls();render(state.time);}
function seek(value){const t=clamp(Number(value)||0,0,DURATION);state.time=t;state.started=t>0||state.started;state.silentBase=t;state.silentStart=performance.now();if(!state.silent){try{audio.currentTime=t;}catch{/* loadedmetadata retries the pending seek. */}}render(t);controls();}
function toggle(){state.playing?pause():play();}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if($('viewer').requestFullscreen)await $('viewer').requestFullscreen();else showMessage('Fullscreen is unavailable in this browser. Rotate your device for a larger view.');}catch{showMessage('Fullscreen was not available. You can continue in the page.');}}
function mute(){audio.muted=!audio.muted;controls();savePreferences();}
function captions(){state.captions=!state.captions;controls();render();savePreferences();}
function initControls(){
  $('replay').innerHTML=icon('replay');$('fullscreen').innerHTML=icon('fullscreen');$('start-button').firstElementChild.innerHTML=icon('play');
  $('play').addEventListener('click',toggle);$('start-button').addEventListener('click',play);$('replay').addEventListener('click',()=>{seek(0);play();});
  $('progress').addEventListener('input',e=>seek(e.target.value));$('volume').addEventListener('input',e=>{audio.volume=Number(e.target.value)/100;audio.muted=false;controls();savePreferences();});
  $('mute').addEventListener('click',mute);$('captions-toggle').addEventListener('click',captions);$('fullscreen').addEventListener('click',fullscreen);
  $('reduce-motion').addEventListener('change',e=>{state.reduced=e.target.checked;render();savePreferences();});
  $('silent-play').addEventListener('click',()=>{pause();state.silent=true;play();});
  $('retry-audio').addEventListener('click',()=>{const t=state.time;pause();state.silent=false;audio.load();state.time=t;audio.addEventListener('loadedmetadata',()=>{seek(t);play();},{once:true});showMessage('Reloading the audio…');});
  audio.addEventListener('loadedmetadata',()=>{if(state.time>0)audio.currentTime=state.time;});
  audio.addEventListener('ended',()=>{if(!state.silent){pause();render(DURATION);announce('Episode finished.');}});
  audio.addEventListener('error',()=>{if(!state.silent){pause();showMessage('The soundtrack could not be loaded. Retry, or watch the camera preview without audio.',true);}});
  audio.addEventListener('waiting',()=>{if(state.playing)announce('Buffering audio. Camera and captions remain synchronized.');});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
  document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen');});
  $('scene-art').addEventListener('load',()=>{$('scene-art').hidden=!currentArt||$('scene-art').getAttribute('src')!==currentArt;});
  $('scene-art').addEventListener('error',()=>{$('scene-art').hidden=true;$('layout-label').hidden=false;});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,button,a,summary,[contenteditable]'))return;
    if([' ','k','K'].includes(e.key)){e.preventDefault();toggle();}
    else if(e.key==='ArrowRight'){e.preventDefault();seek(now()+5);}
    else if(e.key==='ArrowLeft'){e.preventDefault();seek(now()-5);}
    else if(e.key.toLowerCase()==='m')mute();else if(e.key.toLowerCase()==='c')captions();else if(e.key.toLowerCase()==='f')fullscreen();
  });
}
async function load(){
  const [data,art]=await Promise.all([fetch('data/episode.json'),fetch('data/artwork.json')]);
  if(!data.ok||!art.ok)throw Error('Episode data unavailable');
  episode=await data.json();artwork=await art.json();
  if(episode.duration!==DURATION||episode.scenes.length!==9||!Array.isArray(episode.cues))throw Error('Invalid episode timeline');
  stage=new Stage($('stage'),artwork);
  const p=preferences();audio.volume=Number.isFinite(p.volume)?clamp(p.volume,0,1):.8;audio.muted=!!p.muted;state.captions=p.captions!==false;state.reduced=typeof p.reduced==='boolean'?p.reduced:state.reduced;$('volume').value=audio.volume*100;$('reduce-motion').checked=state.reduced;
  const names=['The campus','Astra','Dot','Codex','The Ferrari','Monday','Upstairs','Edin','The finale'];
  const colors=['#c3d0b5','#dcc1c4','#d3c9ac','#b0c2c9','#d7b4a3','#d6c7a9','#c4cdb6','#c3c9a6','#b1c6b0'];
  for(const [i,scene] of episode.scenes.entries()){
    const b=document.createElement('button');b.className='chapter';b.type='button';b.style.setProperty('--chapter-bg',colors[i]);b.setAttribute('aria-label',`${names[i]}, jump to ${clockText(scene.start)}`);
    const picture=document.createElement('span');picture.className='chapter-picture';const initial=document.createElement('span');initial.textContent=String(i+1).padStart(2,'0');picture.append(initial);
    const label=document.createElement('span');label.className='chapter-label';label.textContent=names[i];const timestamp=document.createElement('span');timestamp.className='chapter-time';timestamp.textContent=clockText(scene.start);b.append(picture,label,timestamp);b.addEventListener('click',()=>{seek(scene.start);announce(`${scene.title}, ${clockText(scene.start)}.`);});$('chapters').append(b);buttons.push(b);
    const section=document.createElement('section'),heading=document.createElement('h3'),link=document.createElement('button'),paragraph=document.createElement('p');link.textContent=`${clockText(scene.start)} — ${scene.title}`;link.type='button';link.addEventListener('click',()=>seek(scene.start));heading.append(link);paragraph.textContent=scene.narration;section.append(heading,paragraph);$('transcript-body').append(section);
  }
  state.ready=true;initControls();controls();render(0);
  if(audio.error)showMessage('The soundtrack could not be loaded. Retry, or watch the camera preview without audio.',true);
  // Small, read-only diagnostic surface for browser verification and artwork handoff.
  window.bosnatronEpisode=Object.freeze({get currentTime(){return state.time;},get currentScene(){return state.scene;},get playing(){return state.playing;},get silent(){return state.silent;},duration:DURATION});
}
load().catch(error=>{showMessage('The episode could not load. Refresh the page, or use the narration and script links below.');$('start-button').disabled=true;console.error(error);});
