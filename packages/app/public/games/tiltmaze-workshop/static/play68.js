// Tiltmaze Workshop — local play68 compatibility bridge; no trackers or remote assets.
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
  descContent = '设计重力迷宫，用真实倾斜物理验证路径，再分享你的机械蓝图。'; appid = ''; updateShareScore(bestScore);
}
function updateShareScore(bestScore) {
  shareTitle = bestScore > 0 ? '重力迷宫工坊：我获得了 ' + Math.floor(bestScore) + ' 分，来挑战我的迷宫！' : '重力迷宫工坊：倾斜、搭建、验证并分享迷宫';
}
