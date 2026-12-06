// Puttforge Workshop — self-contained parent share/home bridge; legacy network hooks are no-ops.
function isMobile() { return /android|iphone|ipod|blackberry|meego|symbianos|windowsphone|ucbrowser/i.test(navigator.userAgent); }
function isIOS() { return /iphone|ipod|ios/i.test(navigator.userAgent); }
function isWeixin() { return /MicroMessenger/i.test(navigator.userAgent); }
function toggle(id) { var el = document.getElementById(id); if (el) el.classList.toggle('hidden'); }
function delay(el, src) { if (el && typeof src === 'string' && !/^https?:/i.test(src)) el.setAttribute('src', src); }
var HOME_PATH = '/';
var RESOURCE_IMG_PATH = 'static/';
var HORIZONTAL = false;
var COVER_SHOW_TIME = 0;
var imgUrl = '';
var lineLink = window.location.href;
var descContent = '绘制迷你高尔夫球道，验证真实击球路线，再分享你的花园蓝图。';
var shareTitle = '迷你高尔夫工坊：设计、试玩并分享你的球道';
var appid = '';
function callParentShare(score) {
  try {
    if (window.parent && window.parent !== window && typeof window.parent.handleGlobalShare === 'function') {
      window.parent.handleGlobalShare(score || 0); return true;
    }
  } catch (_) { /* Cross-origin parents safely fall back to Web Share. */ }
  return false;
}
function show_share(score) {
  if (callParentShare(score)) return;
  if (navigator.share) navigator.share({ title: shareTitle, text: descContent, url: lineLink }).catch(function () {});
}
function box_show_share(score) { show_share(score); }
function show_share_page(score) { show_share(score); }
function dp_share(score) { show_share(score); }
function shareFriend() {}
function shareTimeline() {}
function shareWeibo() {}
function closeshare() {}
function closewx() {}
function addShareWX() {}
function addWXQR() {}
function addShareButtons() {}
if (typeof play68_init === 'function') play68_init();
