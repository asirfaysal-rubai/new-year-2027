// Countdown to midnight at the start of 1 January 2027 (visitor's local time).
const targetDate = new Date(2027, 0, 1, 0, 0, 0);
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");

function updateCountdown() {
  const diff = targetDate.getTime() - Date.now();
  if (diff <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach(id => $(id).textContent = "০০");
    $("countdown-note").textContent = "শুভ নববর্ষ ২০২৭! নতুন বছর শুরু হয়ে গেছে। ❤️";
    return;
  }
  const seconds = Math.floor(diff / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  $("days").textContent = pad(days);
  $("hours").textContent = pad(hours);
  $("minutes").textContent = pad(minutes);
  $("seconds").textContent = pad(secs);
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Letter reveal
$("openLetter").addEventListener("click", () => {
  const letter = $("letter");
  const isOpen = !letter.hidden;
  letter.hidden = isOpen;
  $("openLetter").setAttribute("aria-expanded", String(!isOpen));
  $("openLetter").querySelector(".envelope-hint").textContent = isOpen ? "খুলতে স্পর্শ করো" : "চিঠিটা তোমার জন্য ❤️";
  if (!isOpen) letter.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// Gentle floating hearts
const heartsLayer = $("hearts-layer");
function makeHeart() {
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = Math.random() > .5 ? "♥" : "♡";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${10 + Math.random() * 17}px`;
  heart.style.animationDuration = `${9 + Math.random() * 9}s`;
  heartsLayer.appendChild(heart);
  setTimeout(() => heart.remove(), 19000);
}
setInterval(makeHeart, 1500);

// Celebration burst
function celebrate() {
  for (let i = 0; i < 34; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = ["♥", "✦", "♡", "✧"][Math.floor(Math.random() * 4)];
    heart.style.left = `${8 + Math.random() * 84}%`;
    heart.style.bottom = `${Math.random() * 20}%`;
    heart.style.fontSize = `${13 + Math.random() * 20}px`;
    heart.style.animationDuration = `${3 + Math.random() * 4}s`;
    heartsLayer.appendChild(heart);
    setTimeout(() => heart.remove(), 7500);
  }
}
$("celebrateBtn").addEventListener("click", celebrate);

// Optional ambient sound generated in-browser; no copyrighted audio file is used.
// Browsers require a click before audio can start.
let audioContext = null, masterGain = null, soundOn = false, noteTimer = null;
const notes = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];
let noteIndex = 0;
function playNote() {
  if (!audioContext || !masterGain) return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = "sine";
  osc.frequency.value = notes[noteIndex++ % notes.length];
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.035, audioContext.currentTime + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 1.2);
  osc.connect(gain); gain.connect(masterGain);
  osc.start(); osc.stop(audioContext.currentTime + 1.25);
}
$("soundBtn").addEventListener("click", async () => {
  if (!soundOn) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      $("soundBtn").querySelector("span").textContent = "সাউন্ড সমর্থিত নয়";
      return;
    }
    audioContext = audioContext || new AudioCtx();
    await audioContext.resume();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.65;
    masterGain.connect(audioContext.destination);
    playNote();
    noteTimer = setInterval(playNote, 1450);
    soundOn = true;
    $("soundBtn").innerHTML = "♫ <span>সুর বন্ধ</span>";
    $("soundBtn").setAttribute("aria-pressed", "true");
  } else {
    clearInterval(noteTimer);
    if (audioContext) await audioContext.suspend();
    soundOn = false;
    $("soundBtn").innerHTML = "♫ <span>সুর চালু</span>";
    $("soundBtn").setAttribute("aria-pressed", "false");
  }
});

// Respect reduced-motion preference by disabling decorative hearts.
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heartsLayer.remove();
}
