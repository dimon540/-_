(() => {
  "use strict";
  const screens = [...document.querySelectorAll(".screen")];
  const progress = document.getElementById("progress-bar");
  const label = document.getElementById("chapter-label");
  const prev = document.getElementById("prev-button");
  const next = document.getElementById("next-button");
  const soundButton = document.getElementById("sound-toggle");
  const musicStart = document.getElementById("music-start");
  const labels = ["НАЧАЛО","СЛУЧАЙНОСТЬ","ПАУЗА","12 ЯНВАРЯ","62 950","PSYCHODREAMS","РАССТОЯНИЕ","ПРОДОЛЖЕНИЕ"];
  let current = 0;
  let audio = null;
  let musicOn = false;
  let musicTimer = null;
  let step = 0;
  let master = null;
  const melody = [523.25,659.25,783.99,659.25,587.33,659.25,523.25,392,440,523.25,659.25,587.33,523.25,440,392,440];

  function showScreen(index) {
    current = Math.max(0, Math.min(screens.length - 1, index));
    screens.forEach((screen, i) => {
      screen.classList.toggle("active", i === current);
      screen.setAttribute("aria-hidden", i === current ? "false" : "true");
    });
    progress.style.width = ((current / (screens.length - 1)) * 100) + "%";
    label.textContent = labels[current];
    prev.disabled = current === 0;
    next.disabled = current === screens.length - 1;
    if (current === 4) animateCounter();
    document.body.dataset.chapter = String(current);
    window.scrollTo({top:0,behavior:"smooth"});
  }

  document.querySelectorAll("[data-next]").forEach(button => button.addEventListener("click", () => showScreen(current + 1)));
  prev.addEventListener("click", () => showScreen(current - 1));
  next.addEventListener("click", () => showScreen(current + 1));
  document.getElementById("restart-button").addEventListener("click", () => showScreen(0));
  document.querySelector(".wordmark").addEventListener("click", event => { event.preventDefault(); showScreen(0); });

  let counterPlayed = false;
  function animateCounter() {
    if (counterPlayed) return;
    counterPlayed = true;
    const el = document.querySelector(".counter");
    const start = performance.now();
    const duration = 1800;
    function tick(now) {
      const t = Math.min(1,(now-start)/duration);
      el.textContent = Math.floor(62950*(1-Math.pow(1-t,4))).toLocaleString("ru-RU").replace(/\u00a0/g," ");
      if(t<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  document.getElementById("secret-button").addEventListener("click", () => {
    document.getElementById("secret-message").classList.add("visible");
    document.getElementById("secret-button").textContent = "Секрет найден ✦";
  });

  const stars = document.getElementById("stars");
  for(let i=0;i<65;i++){
    const star=document.createElement("i");
    star.className="star-particle";
    star.style.left=(Math.random()*100)+"%";
    star.style.top=(Math.random()*100)+"%";
    star.style.animationDelay=(Math.random()*5)+"s";
    star.style.animationDuration=(3+Math.random()*5)+"s";
    stars.appendChild(star);
  }

  function makeReverb(ctx) {
    const length = ctx.sampleRate * 2.4;
    const impulse = ctx.createBuffer(2,length,ctx.sampleRate);
    for(let channel=0;channel<2;channel++){
      const data=impulse.getChannelData(channel);
      for(let i=0;i<length;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/length,2.8);
    }
    const convolver=ctx.createConvolver();
    convolver.buffer=impulse;
    return convolver;
  }

  function tone(freq, start, duration, volume, type="sine", pan=0, filterFreq=2400) {
    if(!audio || !master) return;
    const osc=audio.createOscillator();
    const gain=audio.createGain();
    const filter=audio.createBiquadFilter();
    const panner=audio.createStereoPanner ? audio.createStereoPanner() : null;
    osc.type=type;
    osc.frequency.setValueAtTime(freq,start);
    filter.type="lowpass";
    filter.frequency.setValueAtTime(filterFreq,start);
    gain.gain.setValueAtTime(0.0001,start);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),start+.12);
    gain.gain.setValueAtTime(Math.max(.0002,volume),start+duration*.55);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(filter);filter.connect(gain);
    if(panner){panner.pan.value=pan;gain.connect(panner);panner.connect(master);}
    else gain.connect(master);
    osc.start(start);osc.stop(start+duration+.04);
  }

  function scheduleMusic() {
    if(!audio || !musicOn) return;
    const now=audio.currentTime;
    const beat=step%16;
    const notes=[melody[beat],melody[(beat+4)%16],melody[(beat+8)%16]];
    tone(notes[0],now,.9,.045,"sine",-.35,1800);
    if(beat%2===0) tone(notes[1]*.5,now,.85,.032,"triangle",.3,1300);
    if(beat%4===0){
      const chords=[[130.81,164.81,196],[110,146.83,174.61],[98,130.81,164.81],[116.54,146.83,174.61]];
      const chord=chords[Math.floor(beat/4)%4];
      chord.forEach((n,i)=>tone(n,now,3.7,.014,"sine",(i-1)*.45,700));
    }
    if(beat===0 || beat===8) tone(65.41,now,1.8,.025,"triangle",0,240);
    step++;
  }

  async function startMusic() {
    if(musicOn) return;
    try{
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext) throw new Error("Web Audio unavailable");
      audio=new AudioContext();
      if(audio.state==="suspended") await audio.resume();
      master=audio.createGain();
      master.gain.value=0;
      const compressor=audio.createDynamicsCompressor();
      compressor.threshold.value=-26;
      compressor.knee.value=18;
      compressor.ratio.value=3;
      compressor.attack.value=.02;
      compressor.release.value=.35;
      const reverb=makeReverb(audio);
      const wet=audio.createGain();wet.gain.value=.22;
      master.connect(compressor);
      master.connect(reverb);reverb.connect(wet);wet.connect(compressor);
      compressor.connect(audio.destination);
      master.gain.setTargetAtTime(.72,audio.currentTime,.8);
      musicOn=true;
      step=0;
      scheduleMusic();
      musicTimer=window.setInterval(scheduleMusic,520);
      syncMusicButtons();
    }catch(error){
      soundButton.title="Браузер не разрешил воспроизведение";
      soundButton.setAttribute("aria-label","Музыка недоступна");
    }
  }

  function stopMusic(){
    if(!musicOn) return;
    musicOn=false;
    if(musicTimer) window.clearInterval(musicTimer);
    musicTimer=null;
    if(audio && master) master.gain.setTargetAtTime(.0001,audio.currentTime,.18);
    window.setTimeout(()=>{if(!musicOn && audio){audio.close();audio=null;master=null;}},850);
    syncMusicButtons();
  }

  function syncMusicButtons(){
    soundButton.setAttribute("aria-pressed",String(musicOn));
    soundButton.innerHTML=musicOn ? '♫ <span>выключить музыку</span>' : '♫ <span>включить музыку</span>';
    soundButton.title=musicOn ? "Выключить оригинальную музыку" : "Включить оригинальную музыку";
    if(musicStart){
      musicStart.textContent=musicOn ? "Ⅱ Выключить музыку" : "♫ Включить музыку";
      musicStart.classList.toggle("playing",musicOn);
    }
    document.body.classList.toggle("music-playing",musicOn);
  }

  function toggleMusic(){ if(musicOn) stopMusic(); else startMusic(); }
  soundButton.addEventListener("click",toggleMusic);
  musicStart.addEventListener("click",toggleMusic);
  document.addEventListener("visibilitychange",()=>{if(document.hidden && musicOn) stopMusic();});
  window.addEventListener("pagehide",stopMusic);

  showScreen(0);
})();