/* Mobile menu + scroll reveal for the inner pages */
(function(){
var b=document.getElementById('burger'),n=document.getElementById('navLinks');
if(b&&n)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
})();
