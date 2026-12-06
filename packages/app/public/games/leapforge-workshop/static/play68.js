// Leapforge Workshop — local play68 compatibility bridge.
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
  descContent = '设计平台关卡，验证路线，再把蓝图分享给朋友。';
  appid = '';
  updateShareScore(bestScore);
}
function updateShareScore(bestScore) {
  shareTitle = bestScore > 0 ? '跃铸工坊：我获得了 ' + Math.floor(bestScore) + ' 分，来挑战我的蓝图！' : '跃铸工坊：创造并验证你的平台关卡';
}
