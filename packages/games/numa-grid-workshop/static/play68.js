// Numa Grid Workshop — local play68 compatibility, no trackers or requests.
function play68_init(){updateShare(0);}
function goHome(){try{if(window.parent&&window.parent!==window)window.parent.location.href='/';else window.location.href='/';}catch(_){window.location.href='/';}}
function clickMore(){goHome();}
function play68_share(score){if(typeof dp_share==='function')dp_share(score);}
function play68_submitScore(score){updateShareScore(score);}
function updateShare(bestScore){imgUrl='';lineLink=window.location.href;descContent='在行、列与区域之间推演数字，设计你的唯一解数澜谜盘。';appid='';updateShareScore(bestScore);}
function updateShareScore(bestScore){shareTitle=bestScore>0?'数澜谜盘：我的谜盘获得 '+Math.floor(bestScore)+' 分，来挑战这一局！':'数澜谜盘：100 道唯一解官办谜题与自由数独工坊';}
