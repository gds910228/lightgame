// Puttforge Workshop — local play68 compatibility bridge; no trackers or remote assets.
function play68_init() { updateShare(0); }
function goHome() {
  try { if (window.parent && window.parent !== window) window.parent.location.href = '/'; else window.location.href = '/'; }
  catch (_) { window.location.href = '/'; }
}
function clickMore() { goHome(); }
function play68_share(score) { if (typeof dp_share === 'function') dp_share(score); }
function play68_submitScore(score) { updateShareScore(score); }
function updateShare(bestScore) {
  imgUrl = ''; lineLink = window.location.href;
  descContent = '绘制迷你高尔夫球道，验证真实击球路线，再分享你的花园蓝图。'; appid = ''; updateShareScore(bestScore);
}
function updateShareScore(bestScore) {
  shareTitle = bestScore > 0 ? '迷你高尔夫工坊：我获得了 ' + Math.floor(bestScore) + ' 分，来挑战我的球道！' : '迷你高尔夫工坊：设计、试玩并分享你的球道';
}
