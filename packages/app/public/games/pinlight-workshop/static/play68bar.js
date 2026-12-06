// Self-contained share/home bridge; legacy remote and tracking hooks are no-ops.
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
var descContent = '设计霓虹弹台，用挡板、弹环与弹射器完成真实物理目标。';
var shareTitle = '霓针弹台：设计并验证你的霓虹弹球工坊';
var appid = '';
function callParentShare(score) {
  try {
    if (window.parent && window.parent !== window && typeof window.parent.handleGlobalShare === 'function') { window.parent.handleGlobalShare(score || 0); return true; }
  } catch (_) {}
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
