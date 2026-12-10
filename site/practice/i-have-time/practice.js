const english = document.documentElement.lang === 'en';
if (!english && new URLSearchParams(location.search).get('lang') === 'en') {
  location.replace(new URL('./en/', location.href));
}

const labels = english ? {
  of: ' of ',
  play: 'Play',
  pause: 'Pause',
  playing: 'Playing',
  replay: 'Listen again',
  resume: 'Resume',
  listen: 'Listen',
  iphone: 'You can listen to the full practice here on iPhone.',
} : {
  of: ' из ',
  play: 'Воспроизвести',
  pause: 'Приостановить',
  playing: 'Воспроизведение',
  replay: 'Ещё раз',
  resume: 'Продолжить',
  listen: 'Слушать',
  iphone: 'На iPhone эту практику можно полностью послушать здесь.',
};

const audio = document.getElementById('audio');
const toggle = document.getElementById('toggle');
const seek = document.getElementById('seek');
const error = document.getElementById('audio-error');
const elapsed = document.getElementById('elapsed');
const state = document.getElementById('state');

function formatTime(seconds) {
  const value = Math.floor(seconds);
  return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
}

function updateProgress() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : Number(audio.dataset.duration);
  const value = formatTime(Math.min(audio.currentTime, duration));
  seek.max = duration;
  seek.value = audio.currentTime;
  elapsed.textContent = value;
  seek.setAttribute('aria-valuetext', value + labels.of + formatTime(duration));
}

function updateButton() {
  const playing = !audio.paused && !audio.ended;
  toggle.classList.toggle('playing', playing);
  toggle.setAttribute('aria-label', playing ? labels.pause : labels.play);
  state.textContent = playing ? labels.playing : audio.ended ? labels.replay : audio.currentTime > 0 ? labels.resume : labels.listen;
}

toggle.addEventListener('click', async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }
  try {
    if (audio.ended) audio.currentTime = 0;
    await audio.play();
    error.hidden = true;
  } catch (exception) {
    if (exception.name !== 'AbortError') error.hidden = false;
    updateButton();
  }
});

seek.addEventListener('input', () => {
  if (audio.readyState >= 1) audio.currentTime = Number(seek.value);
  updateProgress();
});

for (const event of ['loadedmetadata', 'timeupdate', 'seeked']) audio.addEventListener(event, updateProgress);
for (const event of ['playing', 'pause', 'ended', 'seeked']) audio.addEventListener(event, updateButton);
audio.addEventListener('error', () => { error.hidden = false; });
if (audio.canPlayType('audio/mpeg')) {
  audio.controls = false;
  audio.hidden = true;
  document.getElementById('controls').hidden = false;
}

const appleMobile = /iPhone|iPod|iPad/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (appleMobile) {
  document.getElementById('store').hidden = true;
  document.getElementById('install-note').textContent = labels.iphone;
}
