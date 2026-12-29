const display = document.getElementById("display");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");
const lapsList = document.getElementById("lapsList");

let startTime = 0;
let elapsedBeforePause = 0;
let timerId = null;
let lapCount = 0;
let lastLapTotal = 0;

function formatTime(ms) {
  const totalCentiseconds = Math.floor(ms / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
}

function getCurrentElapsed() {
  if (timerId === null) return elapsedBeforePause;
  return elapsedBeforePause + (performance.now() - startTime);
}

function render() {
  display.textContent = formatTime(getCurrentElapsed());
}

function start() {
  if (timerId !== null) return;
  startTime = performance.now();
  timerId = requestAnimationFrame(tick);

  startBtn.disabled = true;
  pauseBtn.disabled = false;
  lapBtn.disabled = false;
  resetBtn.disabled = false;
}

function tick() {
  render();
  timerId = requestAnimationFrame(tick);
}

function pause() {
  if (timerId === null) return;
  elapsedBeforePause = getCurrentElapsed();
  cancelAnimationFrame(timerId);
  timerId = null;
  render();

  startBtn.textContent = "Resume";
  startBtn.disabled = false;
  pauseBtn.disabled = true;
}

function recordLap() {
  const currentTotal = getCurrentElapsed();
  const lapDuration = currentTotal - lastLapTotal;
  lastLapTotal = currentTotal;
  lapCount += 1;

  const li = document.createElement("li");
  li.innerHTML = `
    <span>Lap ${lapCount}</span>
    <span>+${formatTime(lapDuration)}</span>
    <span>${formatTime(currentTotal)}</span>
  `;
  lapsList.prepend(li);
}

function reset() {
  if (timerId !== null) {
    cancelAnimationFrame(timerId);
    timerId = null;
  }
  startTime = 0;
  elapsedBeforePause = 0;
  lapCount = 0;
  lastLapTotal = 0;
  lapsList.innerHTML = "";
  render();

  startBtn.textContent = "Start";
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  lapBtn.disabled = true;
  resetBtn.disabled = true;
}

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", pause);
lapBtn.addEventListener("click", recordLap);
resetBtn.addEventListener("click", reset);

render();