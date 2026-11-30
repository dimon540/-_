(() => {
"use strict";
const screens=[...document.querySelectorAll(".screen")],progress=document.getElementById("progress-bar"),label=document.getElementById("chapter-label"),prev=document.getElementById("prev-button"),next=document.getElementById("next-button"),soundButton=document.getElementById("sound-toggle"),musicStart=document.getElementById("music-start");
const labels=["ВСТУПЛЕНИЕ","ДЛЯ ТЕБЯ","СЛУЧАЙНОСТЬ","ПАУЗА","12 ЯНВАРЯ","62 950","PSYCHODREAMS","РАССТОЯНИЕ","ПРОДОЛЖЕНИЕ"];
let current=0,audio=null,musicOn=false,musicTimer=null,master=null,step=0;
const chords=[[130.81,164.81,196],[110,146.83,174.61],[98,130.81,164.81],[116.54,146.83,174.61]];
let transitionBusy=false;
const chapterNav=document.querySelector(".chapter-nav");
function showScreen(index){
 const target=Math.max(0,Math.min(screens.length-1,index));
 if(transitionBusy||target===current)return;
 const outgoing=screens[current],incoming=screens[target];
 transitionBusy=true;
 chapterNav.classList.add("is-transitioning");
 outgoing.classList.remove("active","is-entering");
 outgoing.classList.add("is-leaving");
 outgoing.setAttribute("aria-hidden","true");
 incoming.classList.remove("is-leaving");
 incoming.classList.add("active","is-entering");
 incoming.setAttribute("aria-hidden","false");
 current=target;
 progress.style.width=(current/(screens.length-1)*100)+"%";
 label.textContent=labels[current];
 prev.disabled=current===0;next.disabled=current===screens.length-1;
 if(current===5)animateCounter();
 document.body.dataset.chapter=String(current);
 window.scrollTo({top:0,behavior:"instant"});
 window.setTimeout(()=>{
   outgoing.classList.remove("is-leaving");
   incoming.classList.remove("is-entering");
   chapterNav.classList.remove("is-transitioning");
   transitionBusy=false;
 },1100);
}
document.querySelectorAll("[data-next]").forEach(b=>b.addEventListener("click",()=>showScreen(current+1)));prev.addEventListener("click",()=>showScreen(current-1));next.addEventListener("click",()=>showScreen(current+1));document.getElementById("restart-button").addEventListener("click",()=>showScreen(0));document.querySelector(".wordmark").addEventListener("click",e=>{e.preventDefault();showScreen(0);});
let counterPlayed=false;function animateCounter(){if(counterPlayed)return;counterPlayed=true;const el=document.querySelector(".counter"),start=performance.now(),duration=1700;function tick(now){const t=Math.min(1,(now-start)/duration);el.textContent=Math.floor(62950*(1-Math.pow(1-t,4))).toLocaleString("ru-RU").replace(/\u00a0/g," ");if(t<1)requestAnimationFrame(tick);}requestAnimationFrame(tick);}
document.getElementById("secret-button").addEventListener("click",()=>{document.getElementById("secret-message").classList.add("visible");document.getElementById("secret-button").textContent="Секрет найден ✦";});
const stars=document.getElementById("stars");for(let i=0;i<65;i++){const s=document.createElement("i");s.className="star-particle";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*100+"%";s.style.animationDelay=Math.random()*5+"s";s.style.animationDuration=3+Math.random()*5+"s";stars.appendChild(s);}
function makeReverb(ctx){const length=ctx.sampleRate*4,buffer=ctx.createBuffer(2,length,ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=buffer.getChannelData(ch);for(let i=0;i<length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/length,3.6);}const c=ctx.createConvolver();c.buffer=buffer;return c;}
function pad(freq,start,duration,volume,pan){if(!audio||!master)return;const o=audio.createOscillator(),sub=audio.createOscillator(),f=audio.createBiquadFilter(),g=audio.createGain(),p=audio.createStereoPanner();o.type="triangle";o.frequency.setValueAtTime(freq,start);sub.type="sine";sub.frequency.setValueAtTime(freq/2,start);f.type="lowpass";f.frequency.setValueAtTime(620,start);f.Q.value=.35;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+2.4);g.gain.setValueAtTime(volume,start+duration-2.8);g.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(f);sub.connect(f);f.connect(g);p.pan.value=pan;g.connect(p);p.connect(master);o.start(start);sub.start(start);o.stop(start+duration+.1);sub.stop(start+duration+.1);}
function shimmer(freq,start){if(!audio||!master)return;const o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();o.type="sine";o.frequency.value=freq;f.type="lowpass";f.frequency.value=1400;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.006,start+1.2);g.gain.exponentialRampToValueAtTime(.0001,start+6.5);o.connect(f);f.connect(g);g.connect(master);o.start(start);o.stop(start+6.6);}
function scheduleMusic(){if(!audio||!musicOn)return;const now=audio.currentTime,chord=chords[step%chords.length];chord.forEach((f,i)=>pad(f,now,11.8,.012,i===0?-.55:i===2?.55:0));if(step%2===0)shimmer([392,440,523.25,493.88][(step/2)%4],now+1.4);step++;}
async function startMusic(){if(musicOn)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio unavailable");audio=new AC();if(audio.state==="suspended")await audio.resume();master=audio.createGain();master.gain.value=.0001;const comp=audio.createDynamicsCompressor();comp.threshold.value=-30;comp.knee.value=24;comp.ratio.value=2.2;comp.attack.value=.08;comp.release.value=.8;const rev=makeReverb(audio),wet=audio.createGain();wet.gain.value=.3;master.connect(comp);master.connect(rev);rev.connect(wet);wet.connect(comp);comp.connect(audio.destination);master.gain.setTargetAtTime(.48,audio.currentTime,2.2);musicOn=true;step=0;scheduleMusic();musicTimer=window.setInterval(scheduleMusic,8000);syncMusicButtons();}catch(e){soundButton.title="Не удалось включить музыку в этом браузере";soundButton.setAttribute("aria-label","Музыка недоступна");}}
function stopMusic(){if(!musicOn)return;musicOn=false;if(musicTimer)window.clearInterval(musicTimer);musicTimer=null;if(audio&&master)master.gain.setTargetAtTime(.0001,audio.currentTime,.7);const old=audio;audio=null;master=null;window.setTimeout(()=>{if(!musicOn&&old)old.close().catch(()=>{});},2600);syncMusicButtons();}
function syncMusicButtons(){soundButton.setAttribute("aria-pressed",String(musicOn));soundButton.innerHTML=musicOn?'♫ <span>выключить музыку</span>':'♫ <span>включить музыку</span>';soundButton.title=musicOn?"Выключить музыку":"Включить фоновую музыку";if(musicStart){musicStart.textContent=musicOn?"Ⅱ Выключить музыку":"♫ Включить музыку";musicStart.classList.toggle("playing",musicOn);}document.body.classList.toggle("music-playing",musicOn);}
function toggleMusic(){if(musicOn)stopMusic();else startMusic();}soundButton.addEventListener("click",toggleMusic);musicStart.addEventListener("click",toggleMusic);document.addEventListener("visibilitychange",()=>{if(document.hidden&&musicOn)stopMusic();});window.addEventListener("pagehide",stopMusic);
 document.body.dataset.chapter="0";
 progress.style.width="0%";
 label.textContent=labels[0];
 prev.disabled=true;next.disabled=false;
 screens.forEach((screen,index)=>{screen.setAttribute("aria-hidden",String(index!==0));});
})();