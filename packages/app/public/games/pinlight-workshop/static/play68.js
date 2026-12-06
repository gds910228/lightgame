// Pinlight Pinball Workshop — local play68 compatibility, no trackers or requests.
function play68_init() { updateShare(0); }
function goHome() {
  try { if (window.parent && window.parent !== window) window.parent.location.href = '/'; else window.location.href = '/'; }
  catch (_) { window.location.href = '/'; }
}
function clickMore() { goHome(); }
function play68_share(score) { if (typeof dp_share === 'function') dp_share(score); }
function play68_submitScore(score) { updateShareScore(score); }
function updateShare(bestScore) {
  imgUrl = ''; lineLink = window.location.href; descContent = '设计霓虹弹台，用挡板、弹环与弹射器完成真实物理目标。'; appid = ''; updateShareScore(bestScore);
}
function updateShareScore(bestScore) {
  shareTitle = bestScore > 0 ? '霓针弹台：我的弹台获得 ' + Math.floor(bestScore) + ' 分，来挑战这条光轨！' : '霓针弹台：设计并验证你的霓虹弹球工坊';
}
