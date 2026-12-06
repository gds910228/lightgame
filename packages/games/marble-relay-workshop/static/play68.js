// Marble Relay Workshop — local play68 compatibility bridge, no network or trackers.
function play68_init() { updateShare(0); }
function goHome() {
  try { if (window.parent && window.parent !== window) window.parent.location.href = '/'; else window.location.href = '/'; }
  catch (_) { window.location.href = '/'; }
}
function clickMore() { goHome(); }
function play68_share(score) { if (typeof dp_share === 'function') dp_share(score); }
function play68_submitScore(score) { updateShareScore(score); }
function updateShare(bestScore) {
  imgUrl = ''; lineLink = window.location.href; descContent = '连接斜坡、齿轮、皮带与触发器，让真实弹珠完成机械接力。'; appid = ''; updateShareScore(bestScore);
}
function updateShareScore(bestScore) {
  shareTitle = bestScore > 0 ? '珠链工坊：我的机关获得 ' + Math.floor(bestScore) + ' 分，来挑战这条珠链！' : '珠链工坊：创造并验证你的鲁布·戈德堡机关';
}
