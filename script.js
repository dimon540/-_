(() => {
  "use strict";
  const screens = [...document.querySelectorAll(".screen")];
  const progress = document.getElementById("progress-bar");
  const label = document.getElementById("chapter-label");
  const prev = document.getElementById("prev-button");
  const next = document.getElementById("next-button");
  const soundButton = document.getElementById("sound-toggle");
  const musicStart = document.getElementById("music-start");
  const chapterNav = document.querySelector(".chapter-nav");

  const chapterIndexToggle=document.getElementById("chapter-index-toggle");
  const chapterIndex=document.getElementById("chapter-index");
  const chapterTitles=["ВСТУПЛЕНИЕ","ДЛЯ ТЕБЯ","СЛУЧАЙНОСТЬ","МАЛЕНЬКИЕ ДЕТАЛИ","ПАУЗА","12 ЯНВАРЯ","НАША ПЕРЕПИСКА","62 950","PSYCHODREAMS","ТВОЙ ВАЙБ","РАССТОЯНИЕ","ПРОДОЛЖЕНИЕ"];
  chapterTitles.forEach((title,index)=>{
    const item=document.createElement("button");
    item.type="button";
    item.innerHTML='<span>'+String(index+1).padStart(2,"0")+'</span><b></b>';
    item.querySelector("b").textContent=title;
    item.addEventListener("click",()=>{
      closeChapterIndex();
      showScreen(index);
    });
    chapterIndex.appendChild(item);
  });
  function closeChapterIndex(){
    chapterIndex.hidden=true;
    chapterIndexToggle.setAttribute("aria-expanded","false");
  }
  function syncChapterIndex(){
    [...chapterIndex.children].forEach((item,index)=>{
      if(index===current)item.setAttribute("aria-current","step");
      else item.removeAttribute("aria-current");
    });
  }
  chapterIndexToggle.addEventListener("click",()=>{
    const opening=chapterIndex.hidden;
    chapterIndex.hidden=!opening;
    chapterIndexToggle.setAttribute("aria-expanded",String(opening));
    if(opening)syncChapterIndex();
  });
  document.addEventListener("click",event=>{
    if(!event.target.closest(".chapter-nav"))closeChapterIndex();
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&!chapterIndex.hidden){
      closeChapterIndex();
      chapterIndexToggle.focus();
    }
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const labels = ["ВСТУПЛЕНИЕ","ДЛЯ ТЕБЯ","СЛУЧАЙНОСТЬ","МАЛЕНЬКИЕ ДЕТАЛИ","ПАУЗА","12 ЯНВАРЯ","НАША ПЕРЕПИСКА","62 950","PSYCHODREAMS","ТВОЙ ВАЙБ","РАССТОЯНИЕ","ПРОДОЛЖЕНИЕ"];
  let current=0,transitionBusy=false,counterPlayed=false,audio=null,master=null,musicOn=false,musicTimer=null,chordStep=0;
  const chords=[[130.81,164.81,196,261.63],[110,146.83,174.61,220],[98,130.81,164.81,196],[116.54,146.83,174.61,233.08]];

  function updateNavigation(){
    const value=Math.round(current/(screens.length-1)*100);
    progress.style.width=value+"%";
    progress.setAttribute("aria-valuenow",String(value));
    label.textContent=labels[current];
    if(typeof syncChapterIndex==="function")syncChapterIndex();
    prev.disabled=current===0;
    next.disabled=current===screens.length-1;
    document.body.dataset.chapter=String(current);
  }
  function showScreen(requestedIndex){
    const target=Math.max(0,Math.min(screens.length-1,requestedIndex));
    if(transitionBusy||target===current)return;
    const outgoing=screens[current],incoming=screens[target];
    transitionBusy=true;
    chapterNav.classList.add("is-transitioning");
    outgoing.classList.remove("active","is-entering");
    outgoing.classList.add("is-leaving");
    outgoing.setAttribute("aria-hidden","true");
    outgoing.inert=true;
    incoming.inert=false;
    incoming.classList.remove("is-leaving");
    incoming.classList.add("active","is-entering");
    incoming.setAttribute("aria-hidden","false");
    current=target;
    if(target===0)resetStoryInteractions();
    if(target===11&&typeof finalOpen!=="undefined"){
      signalCard.classList.remove("is-sent");
    signalButton.setAttribute("aria-pressed","false");
    signalButton.innerHTML="Отправить сигнал <span>↗</span>";
    signalMessage.textContent="Можно отправить один маленький сигнал через все эти километры.";
    finalOpen.disabled=false;
      finalOpen.setAttribute("aria-expanded","false");
      finalOpen.textContent="✉ Открыть письмо";
      finalLetter.classList.remove("is-opening","is-open");
      finalLetter.setAttribute("aria-hidden","true");
      finalPrompt.textContent="Здесь осталось самое личное. Открой последнее письмо.";
      if(foundFragments.size===4)finalPrompt.textContent="Ты нашла все четыре искры. В этой главе для тебя есть ещё кое-что.";
      restartButton.hidden=true;
    }
    updateNavigation();
    if(current===7)animateCounter();
    window.scrollTo({top:0,behavior:reducedMotion.matches?"auto":"smooth"});
    const focusTarget=incoming.querySelector("h1,h2");
    if(focusTarget){focusTarget.setAttribute("tabindex","-1");focusTarget.focus({preventScroll:true});}
    window.setTimeout(()=>{
      outgoing.classList.remove("is-leaving");
      incoming.classList.remove("is-entering");
      chapterNav.classList.remove("is-transitioning");
      transitionBusy=false;
    },reducedMotion.matches?30:850);
  }

  document.querySelectorAll("[data-next]").forEach(button=>button.addEventListener("click",()=>showScreen(current+1)));
  prev.addEventListener("click",()=>showScreen(current-1));
  next.addEventListener("click",()=>showScreen(current+1));
  document.getElementById("restart-button").addEventListener("click",()=>showScreen(0));
  document.querySelector(".wordmark").addEventListener("click",event=>{event.preventDefault();showScreen(0);});
  document.addEventListener("keydown",event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    if(event.target.closest("button,a,input,textarea,select,[contenteditable=true]"))return;
    if(event.key==="ArrowRight"||event.key==="PageDown"){event.preventDefault();showScreen(current+1);}
    else if(event.key==="ArrowLeft"||event.key==="PageUp"){event.preventDefault();showScreen(current-1);}
    else if(event.key==="Home")showScreen(0);
    else if(event.key==="End")showScreen(screens.length-1);
  });

  function animateCounter(){
    if(counterPlayed)return;
    counterPlayed=true;
    const element=document.querySelector(".counter"),start=performance.now(),duration=reducedMotion.matches?1:1700;
    function tick(now){
      const t=Math.min(1,(now-start)/duration);
      element.textContent=Math.floor(62950*(1-Math.pow(1-t,4))).toLocaleString("ru-RU").replace(/\u00a0/g," ");
      if(t<1)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const secretButton=document.getElementById("secret-button");
  const secretMessage=document.getElementById("secret-message");
  secretButton.setAttribute("aria-expanded","false");
  secretButton.addEventListener("click",()=>{
    const opened=secretMessage.classList.toggle("visible");
    secretButton.setAttribute("aria-expanded",String(opened));
    secretButton.innerHTML=opened?"Секрет найден <span>✦</span>":"Найти секрет <span>✦</span>";
  });

  const stars=document.getElementById("stars");
  const starCount=window.matchMedia("(max-width: 600px)").matches?28:54;
  for(let i=0;i<starCount;i++){
    const star=document.createElement("i");
    star.className="star-particle";
    star.style.left=(Math.random()*100)+"%";
    star.style.top=(Math.random()*100)+"%";
    star.style.animationDelay=(Math.random()*5)+"s";
    star.style.animationDuration=(3+Math.random()*5)+"s";
    stars.appendChild(star);
  }

  function makeReverb(context){
    const length=context.sampleRate*3.5,buffer=context.createBuffer(2,length,context.sampleRate);
    for(let channel=0;channel<2;channel++){
      const data=buffer.getChannelData(channel);
      for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/length,3.8);
    }
    const convolver=context.createConvolver();convolver.buffer=buffer;return convolver;
  }
  function playPad(frequency,start,duration,volume,pan){
    if(!audio||!master)return;
    const oscillator=audio.createOscillator(),sub=audio.createOscillator(),filter=audio.createBiquadFilter(),gain=audio.createGain(),panner=audio.createStereoPanner();
    oscillator.type="triangle";oscillator.frequency.setValueAtTime(frequency,start);
    sub.type="sine";sub.frequency.setValueAtTime(frequency/2,start);
    filter.type="lowpass";filter.frequency.setValueAtTime(560,start);filter.Q.value=.3;
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+2.8);
    gain.gain.setValueAtTime(volume,start+duration-3);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    oscillator.connect(filter);sub.connect(filter);filter.connect(gain);
    panner.pan.value=pan;gain.connect(panner);panner.connect(master);
    oscillator.start(start);sub.start(start);oscillator.stop(start+duration+.1);sub.stop(start+duration+.1);
  }
  function playBell(frequency,start){
    if(!audio||!master)return;
    const oscillator=audio.createOscillator(),filter=audio.createBiquadFilter(),gain=audio.createGain();
    oscillator.type="sine";oscillator.frequency.value=frequency;filter.type="lowpass";filter.frequency.value=1700;
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.0045,start+.9);gain.gain.exponentialRampToValueAtTime(.0001,start+7);
    oscillator.connect(filter);filter.connect(gain);gain.connect(master);oscillator.start(start);oscillator.stop(start+7.1);
  }
  function scheduleMusic(){
    if(!audio||!musicOn)return;
    const now=audio.currentTime,chord=chords[chordStep%chords.length];
    chord.forEach((frequency,index)=>playPad(frequency,now,12,index===3?.006:.011,[-.6,-.2,.25,.62][index]));
    if(chordStep%2===0)playBell([392,440,523.25,493.88][(chordStep/2)%4],now+1.5);
    chordStep++;
  }
  function syncMusicButtons(){
    soundButton.setAttribute("aria-pressed",String(musicOn));
    soundButton.innerHTML=musicOn?"♫ <span>выключить музыку</span>":"♫ <span>включить музыку</span>";
    soundButton.title=musicOn?"Выключить музыку":"Включить фоновую музыку";
    if(musicStart){musicStart.textContent=musicOn?"Ⅱ Выключить музыку":"♫ Включить музыку";musicStart.classList.toggle("playing",musicOn);}
    document.body.classList.toggle("music-playing",musicOn);
  }
  async function startMusic(){
    if(musicOn)return;
    try{
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)throw new Error("Web Audio unavailable");
      audio=new AudioContextClass();
      if(audio.state==="suspended")await audio.resume();
      master=audio.createGain();master.gain.value=.0001;
      const compressor=audio.createDynamicsCompressor();
      compressor.threshold.value=-30;compressor.knee.value=24;compressor.ratio.value=2.2;compressor.attack.value=.08;compressor.release.value=.8;
      const reverb=makeReverb(audio),wet=audio.createGain();wet.gain.value=.26;
      master.connect(compressor);master.connect(reverb);reverb.connect(wet);wet.connect(compressor);compressor.connect(audio.destination);
      master.gain.setTargetAtTime(.43,audio.currentTime,2.4);
      musicOn=true;chordStep=0;scheduleMusic();musicTimer=window.setInterval(scheduleMusic,8200);syncMusicButtons();
    }catch(error){
      soundButton.title="Не удалось включить музыку в этом браузере";
      soundButton.setAttribute("aria-label","Музыка недоступна");
    }
  }
  function stopMusic(){
    if(!musicOn)return;
    musicOn=false;
    if(musicTimer)window.clearInterval(musicTimer);
    musicTimer=null;
    const oldContext=audio;
    if(audio&&master)master.gain.setTargetAtTime(.0001,audio.currentTime,.7);
    audio=null;master=null;
    window.setTimeout(()=>{if(!musicOn&&oldContext)oldContext.close().catch(()=>{});},2600);
    syncMusicButtons();
  }
  soundButton.addEventListener("click",()=>musicOn?stopMusic():startMusic());
  if(musicStart)musicStart.addEventListener("click",()=>musicOn?stopMusic():startMusic());
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&musicOn)stopMusic();});
  window.addEventListener("pagehide",stopMusic);



  // Paper envelopes: break the wax seal, lift the flap and slide the letter out.
  const envelopes=[...document.querySelectorAll("[data-reveal]")];
  const envelopeProgress=document.getElementById("envelope-progress");
  envelopes.forEach((button,index)=>{
    button.setAttribute("aria-expanded","false");
    button.addEventListener("click",()=>{
      const opened=button.classList.toggle("is-open");
      button.setAttribute("aria-expanded",String(opened));
      button.querySelector("small").textContent=opened?"КОНВЕРТ ОТКРЫТ · НАЖМИ, ЧТОБЫ СЛОЖИТЬ":"НАЖМИ, ЧТОБЫ ВСКРЫТЬ ПЕЧАТЬ";
      const count=envelopes.filter(item=>item.classList.contains("is-open")).length;
      envelopeProgress.textContent=count===3?"Все три письма прочитаны. Маленький архив теперь твой. ♡":"Открыто "+count+" из "+envelopes.length+" конвертов";
      button.querySelector(".envelope-seal").style.setProperty("--seal-pop",String(index));
    });
  });

  // Hidden constellation: find all three stars to unlock a tiny bonus line.
  const constellation=document.querySelector(".constellation-game");
  const constellationStatus=document.getElementById("constellation-status");
  const constellationNodes=[...document.querySelectorAll("[data-constellation]")];
  constellationNodes.forEach((node,index)=>{
    node.addEventListener("click",()=>{
      node.classList.add("is-lit");
      const count=constellationNodes.filter(item=>item.classList.contains("is-lit")).length;
      constellation.classList.toggle("has-one",count>=1);
      constellation.classList.toggle("has-two",count>=2);
      if(count===3){
        constellation.classList.add("complete");
        constellationStatus.textContent="Созвездие собрано. Даже на расстоянии можно оставаться частью одного маленького мира. ✦";
        constellationNodes.forEach(item=>item.disabled=true);
      }else{
        constellationStatus.textContent="Звёзд найдено: "+count+" из 3. Осталось совсем немного.";
      }
    });
  });

  // A tiny staged chat: each next bubble becomes available after the previous one.
  const chatBubbles=[...document.querySelectorAll("[data-chat-step]")];
  const chatInstruction=document.getElementById("chat-instruction");
  let chatStep=1;
  chatBubbles.forEach(button=>{
    const step=Number(button.dataset.chatStep);
    button.disabled=step!==1;
    if(step===1)button.classList.add("is-ready");
    button.addEventListener("click",()=>{
      if(step!==chatStep)return;
      button.classList.remove("is-ready");
      button.classList.add("is-seen");
      button.disabled=true;
      chatStep++;
      const nextBubble=chatBubbles.find(item=>Number(item.dataset.chatStep)===chatStep);
      if(nextBubble){
        nextBubble.disabled=false;
        nextBubble.classList.add("is-ready");
        chatInstruction.textContent="Сообщение "+(chatStep)+" из "+chatBubbles.length+" — продолжай.";
      }else{
        chatInstruction.textContent="И так незаметно обычный разговор становится ещё одним воспоминанием. ♡";
        chatReplay.hidden=false;
      }
    });
  });

  // Mobile chapter navigation: horizontal swipes work outside interactive carousels and controls.
  let touchStart=null;
  document.addEventListener("touchstart",event=>{
    if(event.touches.length!==1)return;
    const target=event.target;
    if(target.closest("button,a,input,textarea,select,[contenteditable=true],.memory-envelope-grid,.chat-playground,.mood-options,.constellation-game"))return;
    touchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};
  },{passive:true});
  document.addEventListener("touchend",event=>{
    if(!touchStart||event.changedTouches.length!==1){touchStart=null;return;}
    const dx=event.changedTouches[0].clientX-touchStart.x;
    const dy=event.changedTouches[0].clientY-touchStart.y;
    touchStart=null;
    if(Math.abs(dx)>68&&Math.abs(dx)>Math.abs(dy)*1.35){
      showScreen(current+(dx<0?1:-1));
    }
  },{passive:true});

  // Let the chat interaction be replayed without leaving its chapter.
  const chatReplay=document.createElement("button");
  chatReplay.type="button";
  chatReplay.className="chat-replay";
  chatReplay.textContent="↻ Перечитать разговор";
  chatReplay.hidden=true;
  chatInstruction.insertAdjacentElement("afterend",chatReplay);
  chatReplay.addEventListener("click",()=>{
    chatStep=1;
    chatBubbles.forEach((button,index)=>{
      button.disabled=index!==0;
      button.classList.toggle("is-ready",index===0);
      button.classList.remove("is-seen");
    });
    chatInstruction.textContent="Начни с первого сообщения — дальше разговор оживёт.";
    chatReplay.hidden=true;
  });

  // The final note unfolds on request, preserving the last chapter as a deliberate moment.
  const finalOpen=document.getElementById("final-open");
  const finalLetter=document.getElementById("final-letter");
  const finalPrompt=document.getElementById("final-prompt");
  const restartButton=document.getElementById("restart-button");
  finalOpen.addEventListener("click",()=>{
    finalOpen.setAttribute("aria-expanded","true");
    finalOpen.disabled=true;
    finalOpen.textContent="♡ Письмо открыто";
    finalPrompt.textContent="Несколько слов, которые хотелось оставить именно тебе.";
    finalLetter.setAttribute("aria-hidden","false");
    finalLetter.classList.add("is-opening");
    restartButton.hidden=false;
    window.setTimeout(()=>finalLetter.classList.add("is-open"),900);
  });


  // Two expandable keepsakes deepen the January 12 chapter without inventing dialogue.
  const momentButtons=[...document.querySelectorAll(".moment-open")];
  momentButtons.forEach(button=>{
    const note=document.getElementById(button.getAttribute("aria-controls"));
    button.addEventListener("click",()=>{
      const opening=note.hidden;
      note.hidden=!opening;
      button.setAttribute("aria-expanded",String(opening));
      button.innerHTML=opening?'Свернуть воспоминание <span>−</span>':'Остаться в этом моменте <span>＋</span>';
      if(opening&&!reducedMotion.matches)note.animate(
        [{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"translateY(0)"}],
        {duration:420,easing:"cubic-bezier(.2,.8,.2,1)"}
      );
    });
  });

  // Four tiny sparks are hidden across the story; finding all four unlocks a private postscript.
  const fragments=[...document.querySelectorAll("[data-fragment]")];
  const secretPostscript=document.getElementById("secret-postscript");
  const foundFragments=new Set();
  fragments.forEach(button=>{
    button.addEventListener("click",()=>{
      const id=button.dataset.fragment;
      if(foundFragments.has(id))return;
      foundFragments.add(id);
      button.classList.add("is-found");
      button.setAttribute("aria-label","Искра найдена");
      button.setAttribute("aria-pressed","true");
      if(foundFragments.size===4){
        secretPostscript.hidden=false;
      }
    });
  });

  // A small, one-tap signal makes the distance chapter something to feel, not only read.
  const signalCard=document.querySelector(".distance-signal");
  const signalButton=document.getElementById("signal-button");
  const signalMessage=document.getElementById("signal-message");
  signalButton.addEventListener("click",()=>{
    signalCard.classList.remove("is-sent");
    void signalCard.offsetWidth;
    signalCard.classList.add("is-sent");
    signalButton.setAttribute("aria-pressed","true");
    signalButton.innerHTML="Сигнал отправлен <span>✦</span>";
    signalMessage.textContent="Доставлено. Неважно, сколько между вами километров — некоторые люди всё равно остаются рядом.";
  });

  // Song notes: reveal the personal association without linking to an external music service.
  const trackToggles=[...document.querySelectorAll(".track-memory-toggle")];
  trackToggles.forEach(button=>{
    const note=document.getElementById(button.getAttribute("aria-controls"));
    button.addEventListener("click",()=>{
      const opening=note.hidden;
      note.hidden=!opening;
      button.setAttribute("aria-expanded",String(opening));
      button.innerHTML=opening?'Скрыть заметку <span>−</span>':'Почему она здесь <span>＋</span>';
      if(opening&&!reducedMotion.matches)note.animate(
        [{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],
        {duration:360,easing:"cubic-bezier(.2,.8,.2,1)"}
      );
    });
  });

  // Mood cards produce a small tailored postcard, without collecting or storing a choice.
  const moodCopy={
    dreamy:"Сегодня можно никуда не торопиться. Пусть день будет похож на любимую дораму: немного красивых кадров, немного музыки и побольше спокойствия. ☾",
    chaotic:"Пусть сегодня будет побольше поводов смеяться, внезапных планов и того самого хаоса, который потом вспоминается с улыбкой. ✷",
    soft:"Пусть рядом окажутся тёплые слова, любимые песни и люди, с которыми можно быть собой. Ты заслуживаешь именно такого дня. ♡"
  };
  const moodResult=document.getElementById("mood-result");
  document.querySelectorAll("[data-mood]").forEach(button=>{
    button.setAttribute("aria-pressed","false");
    button.addEventListener("click",()=>{
      document.querySelectorAll("[data-mood]").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
      moodResult.innerHTML='<span class="mood-result-icon">✦</span><p></p>';
      moodResult.querySelector("p").textContent=moodCopy[button.dataset.mood];
      moodResult.classList.remove("is-revealed");
      requestAnimationFrame(()=>moodResult.classList.add("is-revealed"));
    });
  });

  // A full replay starts with every small discovery fresh, just like opening the gift for the first time.
  function resetStoryInteractions(){
    foundFragments.clear();
    fragments.forEach(button=>{
      button.classList.remove("is-found");
      button.setAttribute("aria-pressed","false");
      button.setAttribute("aria-label",button.dataset.fragment==="1"?"Найти первую искру":button.dataset.fragment==="2"?"Найти вторую искру":button.dataset.fragment==="3"?"Найти третью искру":"Найти четвёртую искру");
    });
    secretPostscript.hidden=true;
    trackToggles.forEach(button=>{
      const note=document.getElementById(button.getAttribute("aria-controls"));
      note.hidden=true;
      button.setAttribute("aria-expanded","false");
      button.innerHTML='Почему она здесь <span>＋</span>';
    });
    momentButtons.forEach(button=>{
      const note=document.getElementById(button.getAttribute("aria-controls"));
      note.hidden=true;
      button.setAttribute("aria-expanded","false");
      button.innerHTML='Остаться в этом моменте <span>＋</span>';
    });

    envelopes.forEach(button=>{
      button.classList.remove("is-open");
      button.setAttribute("aria-expanded","false");
      const hint=button.querySelector("small");
      if(hint)hint.textContent="НАЖМИ, ЧТОБЫ ВСКРЫТЬ ПЕЧАТЬ";
    });
    envelopeProgress.textContent="Открыто 0 из 3 конвертов";
    chatStep=1;
    chatBubbles.forEach((button,index)=>{
      button.disabled=index!==0;
      button.classList.toggle("is-ready",index===0);
      button.classList.remove("is-seen");
    });
    chatInstruction.textContent="Начни с первого сообщения — дальше разговор оживёт.";
    chatReplay.hidden=true;
    constellation.classList.remove("has-one","has-two","complete");
    constellationNodes.forEach(node=>{node.classList.remove("is-lit");node.disabled=false;});
    constellationStatus.textContent="Три маленькие звезды спрятались в этом сне.";
    secretMessage.classList.remove("visible");
    secretButton.setAttribute("aria-expanded","false");
    secretButton.innerHTML="Найти секрет <span>✦</span>";
    document.querySelectorAll("[data-mood]").forEach(button=>button.setAttribute("aria-pressed","false"));
    moodResult.classList.remove("is-revealed");
    moodResult.replaceChildren();
    finalOpen.disabled=false;
    finalOpen.setAttribute("aria-expanded","false");
    finalOpen.textContent="✉ Открыть письмо";
    finalLetter.classList.remove("is-opening","is-open");
    finalLetter.setAttribute("aria-hidden","true");
    finalPrompt.textContent="Здесь осталось самое личное. Открой последнее письмо.";
    restartButton.hidden=true;
  }

  screens.forEach((screen,index)=>{
    screen.setAttribute("aria-hidden",String(index!==0));
    screen.inert=index!==0;
  });
  updateNavigation();
})();