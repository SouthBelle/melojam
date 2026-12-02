/* Nút "con mắt" hiện / ẩn mật khẩu cho mọi ô nhập mật khẩu (đăng nhập, đăng ký, đổi mật khẩu). */
(function(){
"use strict";
var T=function(s){return window.mjT?window.mjT(s):s};
var EYE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var EYE_OFF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.7 10.7 0 0112 5c6.4 0 10 7 10 7a17.6 17.6 0 01-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>';
var wraps=[];

function setState(btn,input,show){
  input.type=show?"text":"password";
  btn.innerHTML=show?EYE_OFF:EYE;
  btn.setAttribute("aria-pressed",show?"true":"false");
  var l=T(show?"Ẩn mật khẩu":"Hiện mật khẩu");btn.setAttribute("aria-label",l);btn.title=l;
  btn.classList.toggle("on",show);
}
function enhance(input){
  if(input.dataset.pw)return;input.dataset.pw="1";
  var wrap=document.createElement("div");wrap.className="pw-wrap";
  input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
  var btn=document.createElement("button");btn.type="button";btn.className="pw-eye";
  setState(btn,input,false);wrap.appendChild(btn);
  /* giữ nguyên vị trí con trỏ & không làm mất focus khi bấm */
  btn.addEventListener("mousedown",function(e){e.preventDefault()});
  btn.addEventListener("click",function(){
    var s=input.selectionStart,e=input.selectionEnd,show=input.type==="password";
    setState(btn,input,show);
    try{input.focus({preventScroll:true});input.setSelectionRange(s,e)}catch(x){}
  });
  wraps.push([btn,input]);
}
function resetAll(){wraps.forEach(function(w){setState(w[0],w[1],false)})}

document.querySelectorAll('input[type="password"]').forEach(enhance);

/* đóng cửa sổ đăng nhập / đổi tab đăng nhập ↔ đăng ký → quay về trạng thái ẩn */
var m=document.getElementById("authModal");
if(m&&window.MutationObserver)new MutationObserver(function(){if(m.hidden||m.hasAttribute("hidden")||getComputedStyle(m).display==="none")resetAll()}).observe(m,{attributes:true,attributeFilter:["hidden","class","style"]});
var _open=window.openAuth;
if(typeof _open==="function")window.openAuth=function(){resetAll();return _open.apply(this,arguments)};
var old=window.mjLangRefresh;window.mjLangRefresh=function(){if(old)old.apply(this,arguments);wraps.forEach(function(w){setState(w[0],w[1],w[1].type==="text")})};
})();
