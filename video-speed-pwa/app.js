(function () {
  'use strict';

  var video = document.getElementById('video');
  var fileInput = document.getElementById('fileInput');
  var pickBtn = document.getElementById('pickBtn');
  var emptyPick = document.getElementById('emptyPick');
  var empty = document.getElementById('empty');
  var controls = document.getElementById('controls');
  var speedPanel = document.getElementById('speedPanel');
  var playBtn = document.getElementById('playBtn');
  var seek = document.getElementById('seek');
  var timeLabel = document.getElementById('time');
  var muteBtn = document.getElementById('muteBtn');
  var fsBtn = document.getElementById('fsBtn');
  var speedSlider = document.getElementById('speedSlider');
  var speedValue = document.getElementById('speedValue');
  var currentSpeed = document.getElementById('currentSpeed');
  var presets = document.getElementById('presets');
  var pitchWarning = document.getElementById('pitchWarning');

  var PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
  var MIN = 0.25, MAX = 4;
  var objectUrl = null;

  var supportsPreservesPitch = 'preservesPitch' in HTMLMediaElement.prototype;
  if (!supportsPreservesPitch) {
    pitchWarning.hidden = false;
  }

  /* ---------- 格式化 ---------- */
  function fmtSpeed(v) {
    return String(Math.round(v * 100) / 100) + '×';
  }
  function fmtTime(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var s = Math.floor(t % 60);
    var m = Math.floor(t / 60);
    var h = Math.floor(m / 60);
    var ss = String(s).padStart(2, '0');
    if (h > 0) {
      return h + ':' + String(m % 60).padStart(2, '0') + ':' + ss;
    }
    return m + ':' + ss;
  }

  /* ---------- 速度 ---------- */
  function applySpeed(v) {
    var clamped = Math.min(MAX, Math.max(MIN, v));
    if (supportsPreservesPitch) video.preservesPitch = true;
    video.playbackRate = clamped;
    speedSlider.value = clamped;
    speedValue.textContent = fmtSpeed(clamped);
    currentSpeed.textContent = fmtSpeed(clamped);
    markActivePreset(clamped);
    try { localStorage.setItem('vsp-speed', String(clamped)); } catch (e) {}
  }

  function markActivePreset(v) {
    var target = Math.round(v * 100);
    var btns = presets.querySelectorAll('.preset');
    for (var i = 0; i < btns.length; i++) {
      var pv = Math.round(parseFloat(btns[i].dataset.value) * 100);
      btns[i].classList.toggle('active', pv === target);
    }
  }

  function buildPresets() {
    PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset';
      b.dataset.value = String(p);
      b.textContent = fmtSpeed(p);
      b.addEventListener('click', function () { applySpeed(p); });
      presets.appendChild(b);
    });
  }

  /* ---------- 载入视频 ---------- */
  function loadFile(file) {
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    video.src = objectUrl;
    video.load();

    empty.hidden = true;
    controls.hidden = false;
    speedPanel.hidden = false;

    var saved = parseFloat(localStorage.getItem('vsp-speed'));
    applySpeed(isFinite(saved) && saved >= MIN && saved <= MAX ? saved : 1);
  }

  function openPicker() {
    fileInput.click();
  }

  /* ---------- 播放控制 ---------- */
  function togglePlay() {
    if (video.paused) {
      video.play().catch(function () {});
    } else {
      video.pause();
    }
  }

  function updatePlayBtn() {
    playBtn.textContent = video.paused ? '▶' : '⏸';
  }

  function updateSeek() {
    var dur = video.duration;
    if (dur && isFinite(dur) && dur > 0) {
      seek.value = (video.currentTime / dur) * 1000;
      var pct = (video.currentTime / dur) * 100;
      seek.style.background = 'linear-gradient(90deg, var(--accent) ' + pct + '%, #2a3140 ' + pct + '%)';
    }
    timeLabel.textContent = fmtTime(video.currentTime) + ' / ' + fmtTime(dur);
  }

  /* ---------- 事件绑定 ---------- */
  pickBtn.addEventListener('click', openPicker);
  emptyPick.addEventListener('click', openPicker);
  fileInput.addEventListener('change', function () {
    loadFile(fileInput.files && fileInput.files[0]);
    fileInput.value = '';
  });

  video.addEventListener('loadedmetadata', function () {
    applySpeed(parseFloat(speedSlider.value));
    updateSeek();
  });
  video.addEventListener('durationchange', updateSeek);
  video.addEventListener('play', updatePlayBtn);
  video.addEventListener('pause', updatePlayBtn);
  video.addEventListener('timeupdate', updateSeek);
  video.addEventListener('ended', function () { seek.value = 0; updatePlayBtn(); });

  playBtn.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);

  seek.addEventListener('input', function () {
    if (video.duration && isFinite(video.duration)) {
      video.currentTime = (seek.value / 1000) * video.duration;
    }
  });

  muteBtn.addEventListener('click', function () {
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  });

  fsBtn.addEventListener('click', function () {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    } else if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  });

  speedSlider.addEventListener('input', function () {
    applySpeed(parseFloat(speedSlider.value));
  });

  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  });

  /* ---------- 初始化 ---------- */
  buildPresets();
  updatePlayBtn();
  updateSeek();
  applySpeed(1);

  /* ---------- Service Worker ---------- */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }
})();
