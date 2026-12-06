// Penta Patch Workshop — local play68 compatibility, no trackers or requests.
function play68_init(){updateShare(0);}
function goHome(){try{if(window.parent&&window.parent!==window)window.parent.location.href='/';else window.location.href='/';}catch(_){window.location.href='/';}}
function clickMore(){goHome();}
function play68_share(score){if(typeof dp_share==='function')dp_share(score);}
function play68_submitScore(score){updateShareScore(score);}
function updateShare(bestScore){imgUrl='';lineLink=window.location.href;descContent='旋转、翻面并拼合十二种五格锦片，设计属于你的精确覆盖纹样。';appid='';updateShareScore(bestScore);}
function updateShareScore(bestScore){shareTitle=bestScore>0?'五格锦坊：我的锦谱获得 '+Math.floor(bestScore)+' 分，来挑战这方拼花！':'五格锦坊：24 方唯一解官办锦谱与自由纹样工坊';}
