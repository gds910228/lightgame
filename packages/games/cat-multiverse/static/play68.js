// 猫的多重宇宙 — local play68 compatibility bridge.
// Cleaned from the Laser Defense legacy pattern: no trackers, remote images,
// external home URLs, timers or implicit share requests.
function play68_init() { updateShare(0); }
function goHome() {
  try {
    if (window.parent && window.parent !== window) window.parent.location.href = '/';
    else window.location.href = '/';
  } catch (_) { window.location.href = '/'; }
}
function clickMore() { goHome(); }
function play68_share(score) { if (typeof dp_share === 'function') dp_share(score); }
function play68_submitScore(score) { updateShareScore(score); }
function updateShare(bestScore) {
  imgUrl = '';
  lineLink = window.location.href;
  descContent = '在猫的多重宇宙里拆开层层记忆，走出属于你的悬疑结局。';
  appid = '';
  updateShareScore(bestScore);
}
function updateShareScore(bestScore) {
  shareTitle = bestScore > 0 ? '猫的多重宇宙：我已收集结局，进度 ' + Math.floor(bestScore) + ' 分，来看看今天能闯进哪个宇宙！' : '猫的多重宇宙：一部四章七结局的幽默互动叙事';
}
