(function(){'use strict';
['gesturestart','gesturechange','gestureend'].forEach(function(ev){document.addEventListener(ev,function(e){e.preventDefault();},{passive:false});});
var u=0;document.addEventListener('touchend',function(e){var a=Date.now();if(a-u<300&&!e.target.closest('a,button,summary'))e.preventDefault();u=a;},{passive:false});
Array.prototype.forEach.call(document.querySelectorAll('[data-wa]'),function(a){a.href='https://wa.me/5511947383789?text='+encodeURIComponent(a.getAttribute('data-wa'));a.target='_blank';a.rel='noopener noreferrer';});
})();
