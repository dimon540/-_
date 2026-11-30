(() => {
  const screens = [...document.querySelectorAll(".screen")];
  const progress = document.getElementById("progress-bar");
  const label = document.getElementById("chapter-label");
  const prev = document.getElementById("prev-button");
  const next = document.getElementById("next-button");
  const labels = ["НАЧАЛО","СЛУЧАЙНОСТЬ","ПАУЗА","12 ЯНВАРЯ","62 950","PSYCHODREAMS","РАССТОЯНИЕ","ПРОДОЛЖЕНИЕ"];
  let current = 0;
  let audioContext = null;
  let soundOn = false;
  let oscillators = [];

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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => showScreen(current + 1));
  });
  prev.addEventListener("click", () => showScreen(current - 1));
  next.addEventListener("click", () => showScreen(current + 1));
  document.getElementById("restart-button").addEventListener("click", () => showScreen(0));

  let counterPlayed = false;
  function animateCounter() {
    if (counterPlayed) return;
    counterPlayed = true;
    const el = document.querySelector(".counter");
    const target = 62950;
    const start = performance.now();
    const duration = 1700;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.floor(target * eased).toLocaleString("ru-RU").replace(/\s/g, " ");
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  document.getElementById("secret-button").addEventListener("click", () => {
    document.getElementById("secret-message").classList.add("visible");
    document.getElementById("secret-button").textContent = "Секрет найден ✦";
  });

  const stars = document.getElementById("stars");
  for (let i = 0; i < 55; i++) {
    const star = document.createElement("i");
    star.className = "star-particle";
    star.style.left = (Math.random() * 100) + "%";
    star.style.top = (Math.random() * 100) + "%";
    star.style.animationDelay = (Math.random() * 5) + "s";
    star.style.animationDuration = (3 + Math.random() * 5) + "s";
    stars.appendChild(star);
  }

  function stopSound() {
    oscillators.forEach(osc => { try { osc.stop(); } catch (_) {} });
    oscillators = [];
    if (audioContext) { audioContext.close(); audioContext = null; }
    soundOn = false;
    document.getElementById("sound-toggle").setAttribute("aria-pressed", "false");
  }
  document.getElementById("sound-toggle").addEventListener("click", async () => {
    if (soundOn) { stopSound(); return; }
    const button = document.getElementById("sound-toggle");
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) throw new Error("Audio unavailable");
      audioContext = new AudioCtx();
      const master = audioContext.createGain();
      master.gain.value = 0.018;
      master.connect(audioContext.destination);
      [110, 164.81, 220].forEach((frequency, index) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = index === 1 ? "sine" : "triangle";
        osc.frequency.value = frequency;
        gain.gain.value = index === 0 ? .35 : .16;
        osc.connect(gain); gain.connect(master); osc.start();
        oscillators.push(osc);
      });
      soundOn = true;
      button.setAttribute("aria-pressed", "true");
      button.title = "Выключить атмосферный звук";
    } catch (_) {
      button.textContent = "♫ недоступно";
    }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && soundOn) stopSound(); });
  showScreen(0);
})();