// Cratecraft Workshop — self-contained play68 compatibility bridge. No network hooks.
function play68_init() { updateShare(0); }
function goHome() {
  try { if (window.parent && window.parent !== window) window.parent.location.href = '/'; else window.location.href = '/'; }
  catch (_) { window.location.href = '/'; }
}
function clickMore() { goHome(); }
function play68_share(score) { if (typeof dp_share === 'function') dp_share(score); }
function play68_submitScore(score) { updateShareScore(score); }
function updateShare(bestScore) {
  imgUrl = ''; lineLink = window.location.href; descContent = '只推不拉，设计并求解你的仓库蓝图。'; appid = ''; updateShareScore(bestScore);
}
function updateShareScore(bestScore) {
  shareTitle = bestScore > 0 ? '箱造工坊：我获得了 ' + Math.floor(bestScore) + ' 分，来挑战我的仓库！' : '箱造工坊：创造、求解并分享推箱子蓝图';
}
