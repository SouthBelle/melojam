/* Hộp thoại hỏi hoàn cảnh nghe nhạc — chỉ hiện 1 lần, ngay sau khi ĐĂNG KÝ tài khoản mới.
   Đăng nhập tài khoản đã có thì không hỏi. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var KEY="mj-ctx-pref",sel=[],lastFocus=null;
var m=$("welcomeModal");if(!m)return;
var opts=Array.prototype.slice.call(m.querySelectorAll(".wl-opt"));

function paint(){
  opts.forEach(function(b){var on=sel.indexOf(b.dataset.c)>-1;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
  $("wlHint").textContent=sel.length?"Đã chọn: "+sel.join(", "):"";
}
opts.forEach(function(b){b.addEventListener("click",function(){
  var c=b.dataset.c,i=sel.indexOf(c);if(i>-1)sel.splice(i,1);else sel.push(c);paint();
})});

function close(){
  m.hidden=true;document.body.style.overflow="";
  if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}
}
function apply(){
  try{localStorage.setItem(KEY,JSON.stringify(sel))}catch(e){}
  /* đồng bộ sang trang Tài khoản > Hoàn cảnh nghe ưa thích */
  document.querySelectorAll("#view-acc-context .chip").forEach(function(c){
    c.classList.toggle("on",sel.indexOf(window.mjSourceText(c.firstChild).trim())>-1);
  });
  /* hoàn cảnh đầu tiên được chọn sẽ là hoàn cảnh mặc định ở trang Gợi ý */
  if(sel.length){try{ctx=sel[0];if(typeof draw==="function")draw()}catch(e){}}
}
/* Bấm "Bắt đầu nghe": hiện màn xác nhận ngắn (đã lưu + đang chuẩn bị gợi ý) rồi mới đưa vào trang Gợi ý */
var doneT=0,finishing=false;
function finish(){
  if(!finishing)return;finishing=false;clearTimeout(doneT);
  m.classList.remove("done");$("wlDone").hidden=true;
  close();
  if(sel.length){
    try{if(typeof nav==="function")nav("suggest");if(typeof go==="function")go()}catch(e){}
  }
}
$("wlOk").addEventListener("click",function(){
  if(finishing)return;
  apply();
  if(!sel.length){close();if(typeof toast==="function")toast("Bạn có thể chọn hoàn cảnh bất cứ lúc nào ở mục Gợi ý theo ngữ cảnh");return}
  finishing=true;
  $("wlDoneSub").textContent="Đang chuẩn bị gợi ý nhạc cho hoàn cảnh “"+sel[0]+"”…";
  $("wlPicked").innerHTML=sel.map(function(c){var o=opts.filter(function(b){return b.dataset.c===c})[0];return '<span class="wl-pill">'+(o?o.querySelector("span").textContent:"")+" "+c+"</span>"}).join("");
  m.classList.add("done");$("wlDone").hidden=false;
  var d=$("wlDone");d.classList.remove("go");void d.offsetWidth;d.classList.add("go");
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  doneT=setTimeout(finish,reduce?900:2100);
});
$("wlSkip").addEventListener("click",close);
document.addEventListener("keydown",function(e){
  if(m.hidden)return;
  if(e.key==="Escape"){if(finishing)finish();else close()}
  if(e.key==="Tab"){ /* giữ focus trong hộp thoại */
    var f=m.querySelectorAll("button");if(!f.length)return;
    var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
});

window.mjWelcome=function(){
  lastFocus=document.activeElement;sel=[];paint();finishing=false;clearTimeout(doneT);m.classList.remove("done");$("wlDone").hidden=true;
  m.hidden=false;document.body.style.overflow="hidden";
  setTimeout(function(){opts[0].focus()},60);
};
})();
