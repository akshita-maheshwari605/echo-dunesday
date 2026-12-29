/* Smooth page changes: content fades out on link click, fades in on load. Sidebar and top bar stay put. */
(function(){
  var d=document.documentElement;
  d.classList.add('enter');
  setTimeout(function(){d.classList.remove('enter')},1400);
  addEventListener('pageshow',function(e){if(e.persisted)d.classList.remove('leaving')});
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
    var h=a.getAttribute('href');
    if(!/^[\w.-]+\.html(#.*)?$/.test(h))return;
    if(a.pathname===location.pathname&&a.hash)return;
    var same=h.split('#')[0]===location.pathname.split('/').pop();
    if(same)return;
    e.preventDefault();d.classList.add('leaving');
    setTimeout(function(){location.href=h},180);
  });
})();
