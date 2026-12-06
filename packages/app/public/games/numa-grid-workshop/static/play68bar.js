// Self-contained share/home bridge; legacy remote and tracking hooks are no-ops.
function isMobile(){return /android|iphone|ipod|blackberry|meego|symbianos|windowsphone|ucbrowser/i.test(navigator.userAgent);}
function isIOS(){return /iphone|ipod|ios/i.test(navigator.userAgent);}
function isWeixin(){return /MicroMessenger/i.test(navigator.userAgent);}
function toggle(id){var el=document.getElementById(id);if(el)el.classList.toggle('hidden');}
function delay(el,src){if(el&&typeof src==='string'&&!/^https?:/i.test(src))el.setAttribute('src',src);}
var HOME_PATH='/',RESOURCE_IMG_PATH='static/',HORIZONTAL=false,COVER_SHOW_TIME=0,imgUrl='',lineLink=window.location.href;
var descContent='在行、列与区域之间推演数字，设计你的唯一解数澜谜盘。',shareTitle='数澜谜盘：100 道唯一解官办谜题与自由数独工坊',appid='';
function callParentShare(score){try{if(window.parent&&window.parent!==window&&typeof window.parent.handleGlobalShare==='function'){window.parent.handleGlobalShare(score||0);return true;}}catch(_){}return false;}
function show_share(score){if(callParentShare(score))return;if(navigator.share)navigator.share({title:shareTitle,text:descContent,url:lineLink}).catch(function(){});}
function box_show_share(score){show_share(score);}function show_share_page(score){show_share(score);}function dp_share(score){show_share(score);}
function shareFriend(){}function shareTimeline(){}function shareWeibo(){}function closeshare(){}function closewx(){}function addShareWX(){}function addShareButtons(){}
if(typeof play68_init==='function')play68_init();
