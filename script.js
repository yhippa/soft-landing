const modes = {
  comfort: [
    ["FOR RIGHT NOW", "Let your shoulders drop.", "Not everything needs your attention this second. The world can hold its own weight for one minute.", "⌁"],
    ["A GENTLE REMINDER", "This feeling is weather, not the sky.", "It can be heavy and true without being permanent. You are still in there, underneath it.", "☂"],
    ["PERMISSION SLIP", "You may lower the bar.", "Today can be toast for dinner, unanswered messages, and making it to bedtime. That is still a day completed.", "○"]
  ],
  distract: [
    ["IMPORTANT RESEARCH", "Otters hold hands while sleeping.", "They do it so they don't drift apart. Somewhere right now, a tiny raft is taking friendship very seriously.", "≈"],
    ["A STRANGE LITTLE FACT", "Cows have best friends.", "They can become stressed when separated. Consider this your official invitation to text your favorite cow.", "♧"],
    ["MENTAL SIDE QUEST", "Find three things shaped like a face.", "A wall outlet counts. So does a surprised backpack. Award each one a ridiculous name.", "◉"]
  ],
  nudge: [
    ["TINY COUNTS", "Drink three sips of water.", "Not a whole glass. No optimization. Just three extremely achievable sips. We'll be here.", "≈"],
    ["A TWO-MINUTE WIN", "Make one surface kinder.", "Move one cup. Fold one blanket. Clear a space the size of your hand, then stop on purpose.", "□"],
    ["FUTURE-YOU SAYS HI", "Open the thing. That's all.", "You do not have to finish it. Opening the document, message, or curtain is a complete first move.", "↗"]
  ]
};

let currentMode = "comfort";
let itemIndex = 0;
const cardContent = document.querySelector(".card-content");
const title = document.getElementById("cardTitle");
const body = document.getElementById("cardBody");
const kicker = document.getElementById("cardKicker");
const doodle = document.getElementById("doodle");

function renderCard() {
  const item = modes[currentMode][itemIndex];
  [kicker.textContent, title.textContent, body.textContent, doodle.textContent] = item;
  cardContent.classList.remove("swap");
  void cardContent.offsetWidth;
  cardContent.classList.add("swap");
}

document.querySelectorAll(".mode").forEach(button => button.addEventListener("click", () => {
  document.querySelector(".mode.active").classList.remove("active");
  button.classList.add("active");
  currentMode = button.dataset.mode;
  itemIndex = 0;
  renderCard();
  document.getElementById("careCard").scrollIntoView({ behavior: "smooth", block: "center" });
}));

document.getElementById("anotherButton").addEventListener("click", () => {
  itemIndex = (itemIndex + 1) % modes[currentMode].length;
  renderCard();
  ping(420, .09);
});

let audioContext;
let soundOn = false;
let ambientNodes = [];
const soundButton = document.getElementById("soundToggle");
soundButton.addEventListener("click", async () => {
  soundOn = !soundOn;
  soundButton.setAttribute("aria-pressed", soundOn);
  soundButton.querySelector(".sound-label").textContent = soundOn ? "sound on" : "sound off";
  soundButton.setAttribute("aria-label", soundOn ? "Turn ambient sound off" : "Turn ambient sound on");
  if (soundOn) {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    startAmbient();
    ping(523.25, .11);
  } else {
    stopAmbient();
  }
});

function startAmbient() {
  stopAmbient(true);
  const now = audioContext.currentTime;
  const master = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  const lfo = audioContext.createOscillator();
  const lfoDepth = audioContext.createGain();

  master.gain.setValueAtTime(.0001, now);
  master.gain.exponentialRampToValueAtTime(.055, now + 1.8);
  filter.type = "lowpass";
  filter.frequency.value = 620;
  filter.Q.value = .7;
  lfo.frequency.value = .075;
  lfoDepth.gain.value = .012;
  lfo.connect(lfoDepth).connect(master.gain);

  const tones = [110, 164.81, 220];
  const oscillators = tones.map((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = index === 1 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index === 2 ? -7 : index * 3;
    gain.gain.value = index === 0 ? .55 : .2;
    oscillator.connect(gain).connect(filter);
    oscillator.start();
    return oscillator;
  });

  filter.connect(master).connect(audioContext.destination);
  lfo.start();
  ambientNodes = [master, lfo, ...oscillators];
}

function stopAmbient(immediately = false) {
  if (!ambientNodes.length || !audioContext) return;
  const [master, ...sources] = ambientNodes;
  const now = audioContext.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(Math.max(master.gain.value, .0001), now);
  master.gain.exponentialRampToValueAtTime(.0001, now + (immediately ? .02 : .65));
  sources.forEach(source => {
    try { source.stop(now + (immediately ? .03 : .7)); } catch (_) {}
  });
  ambientNodes = [];
}

function ping(frequency, volume) {
  if (!soundOn) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const overtone = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const overtoneGain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  overtone.type = "sine";
  overtone.frequency.value = frequency * 2;
  overtoneGain.gain.value = .18;
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + .9);
  oscillator.connect(gain).connect(audioContext.destination);
  overtone.connect(overtoneGain).connect(gain);
  oscillator.start(); overtone.start();
  oscillator.stop(audioContext.currentTime + .9); overtone.stop(audioContext.currentTime + .9);
}

const orb = document.getElementById("breathOrb");
const breathLabel = document.getElementById("breathLabel");
const breathTime = document.getElementById("breathTime");
const breathProgress = document.getElementById("breathProgress");
let breathTimer = null;
function resetBreath() {
  clearInterval(breathTimer); breathTimer = null;
  orb.classList.remove("running");
  breathLabel.textContent = "begin"; breathTime.textContent = "00:30"; breathProgress.style.width = "0%";
}
orb.addEventListener("click", () => {
  if (breathTimer) return resetBreath();
  let remaining = 30;
  orb.classList.add("running");
  breathLabel.textContent = "breathe in";
  ping(329.63, .075);
  breathTimer = setInterval(() => {
    remaining--;
    breathTime.textContent = `00:${String(remaining).padStart(2,"0")}`;
    breathProgress.style.width = `${(30 - remaining) / 30 * 100}%`;
    breathLabel.textContent = remaining % 8 >= 4 ? "breathe out" : "breathe in";
    if (remaining <= 0) {
      clearInterval(breathTimer); breathTimer = null; orb.classList.remove("running");
      breathLabel.textContent = "you did it"; ping(659.25, .09);
      setTimeout(resetBreath, 3000);
    }
  }, 1000);
});
document.getElementById("skipBreath").addEventListener("click", resetBreath);

const toast = document.getElementById("toast");
document.getElementById("keepNote").addEventListener("click", () => {
  localStorage.setItem("softLandingNote", document.getElementById("noteText").textContent);
  toast.classList.add("show"); ping(493.88, .085);
  setTimeout(() => toast.classList.remove("show"), 2200);
});

document.getElementById("secretButton").addEventListener("click", celebrate);
document.getElementById("sunFace").addEventListener("click", celebrate);
function celebrate() {
  const layer = document.getElementById("confettiLayer");
  const shapes = ["✦","●","◆","♥","✿"];
  const colors = ["#dc6c4e","#efb949","#6686a3","#667c66"];
  for (let i = 0; i < 34; i++) {
    const bit = document.createElement("span");
    bit.className = "confetti"; bit.textContent = shapes[i % shapes.length];
    bit.style.left = `${Math.random() * 100}%`; bit.style.color = colors[i % colors.length];
    bit.style.animationDelay = `${Math.random() * .7}s`; bit.style.fontSize = `${9 + Math.random() * 13}px`;
    layer.appendChild(bit); setTimeout(() => bit.remove(), 3400);
  }
  toast.textContent = "still here. still worthy. ✦"; toast.classList.add("show"); ping(783.99, .1);
  setTimeout(() => { toast.classList.remove("show"); toast.textContent = "saved for later ♡"; }, 2500);
}
