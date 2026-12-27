/**
 * 时间轴与镜头 HUD：播放/暂停、重播、四镜头切换、速度、进度拖动、自由观察、机位微调。
 */
import { SHOT_PRESETS, ANIMATION } from '../config.js';

const fmt = (s) => {
  const m = Math.floor(s / 60);
  const sec = (s - m * 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${sec}`;
};

export function bindTimelineHud({ walk, director, onModeChange, onViewPreset }) {
  const $ = (id) => document.getElementById(id);
  const btnPlay = $('btn-play');
  const btnRestart = $('btn-restart');
  const btnMode = $('btn-mode');
  const btnAuto = $('btn-auto-shot');
  const speed = $('speed');
  const speedVal = $('speed-val');
  const progress = $('progress');
  const timeLabel = $('time-label');
  const statusLabel = $('status-label');
  const shotLabel = $('shot-label');
  const nodeLabel = $('node-label');

  function updateButtons() {
    btnPlay.textContent = walk.playing ? '暂停' : '播放';
    btnPlay.classList.toggle('active', walk.playing);
    btnMode.textContent = director.freeMode ? '切回动画预览' : '场景自由观察';
    btnMode.classList.toggle('active', director.freeMode);
    btnAuto.classList.toggle('active', director.shotOverride === null);
    document.querySelectorAll('[data-shot]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.shot) === director.activeShotId && !director.freeMode);
    });
  }

  function playPause() {
    if (director.freeMode) setFreeMode(false);
    if (walk.playing) walk.pause(); else walk.play();
    updateButtons();
  }

  function restart() {
    if (director.freeMode) setFreeMode(false);
    director.clearShotOverride();
    walk.restart();
    updateButtons();
  }

  function setFreeMode(on) {
    director.setFreeMode(on);
    if (on) walk.pause();
    else walk.seek(walk.time, true);
    updateButtons();
    onModeChange?.(on);
  }

  function selectShot(id) {
    if (director.freeMode) setFreeMode(false);
    const shot = director.setShot(id);
    // 若当前进度不在该镜头区间内，跳到该镜头起点，保证画面与镜头名一致
    if (walk.time < shot.start || walk.time >= shot.end) {
      walk.seek(shot.start + 0.02, true);
    } else {
      director.seek(walk.computeState(walk.time, 10, true));
    }
    updateButtons();
  }

  function setProgress(t) {
    if (director.freeMode) setFreeMode(false);
    walk.seek(t, true);
    director.seek(walk.computeState(walk.time, 10, true));
    updateButtons();
  }

  btnPlay?.addEventListener('click', playPause);
  btnRestart?.addEventListener('click', restart);
  btnMode?.addEventListener('click', () => setFreeMode(!director.freeMode));
  btnAuto?.addEventListener('click', () => { director.clearShotOverride(); updateButtons(); });
  document.querySelectorAll('[data-shot]').forEach((b) => {
    b.addEventListener('click', () => selectShot(Number(b.dataset.shot)));
  });
  speed?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    walk.setSpeed(v);
    if (speedVal) speedVal.textContent = `${v.toFixed(2)}×`;
  });
  progress?.addEventListener('input', (e) => {
    setProgress(Number(e.target.value) / 1000 * walk.duration);
  });

  const offsetInputs = ['off-x', 'off-y', 'off-z'];
  const targetInputs = ['toff-x', 'toff-y', 'toff-z'];
  const syncOffsets = () => {
    director.setManualOffset(offsetInputs.map((id) => Number($(id)?.value || 0)));
    director.setManualTargetOffset(targetInputs.map((id) => Number($(id)?.value || 0)));
  };
  [...offsetInputs, ...targetInputs].forEach((id) => $(id)?.addEventListener('input', syncOffsets));
  $('reset-offset')?.addEventListener('click', () => {
    offsetInputs.forEach((id) => { if ($(id)) $(id).value = '0'; });
    targetInputs.forEach((id) => { if ($(id)) $(id).value = '0'; });
    syncOffsets();
  });
  syncOffsets();

  function sync(state) {
    const shot = director.shotAtTime(state.time);
    if (statusLabel) statusLabel.textContent = director.freeMode ? '自由观察' : (walk.playing ? '播放中' : '已暂停');
    if (shotLabel) shotLabel.textContent = director.freeMode ? '自由镜头' : `${shot.name}${director.shotOverride !== null ? '（手动）' : ''}`;
    if (nodeLabel) nodeLabel.textContent = state.a.node ? `${state.a.node.id} ${state.a.node.label}` : '行进中';
    if (timeLabel) timeLabel.textContent = `${fmt(state.time)} / ${fmt(walk.duration)}`;
    if (progress && document.activeElement !== progress) progress.value = String(Math.round(state.progress * 1000));
    updateButtons();
  }

  updateButtons();
  return { sync, playPause, restart, setFreeMode, selectShot, setProgress, updateButtons, shots: SHOT_PRESETS, defaultSpeed: ANIMATION.defaultSpeedMultiplier };
}
