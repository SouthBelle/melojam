/* @nickname (tên người dùng) — phương án:
   1) Hệ thống TỰ SINH một tên mặc định ngay khi đăng ký (từ họ tên, bỏ dấu; trùng thì thêm số) để ai cũng có sẵn @nickname.
   2) Người dùng có thể ĐỔI trong Tài khoản → Thông tin cá nhân (3–20 ký tự: a–z, 0–9, dấu chấm, gạch dưới; không được trùng).
   Demo chưa có server nên "trùng" chỉ kiểm tra với danh sách người dùng mẫu; khi có backend cần kiểm tra duy nhất ở máy chủ. */
(function(){
"use strict";
var DEMO=["toanpham","giato","minhkhue","ducanh","haidang","baongoc","quocviet","thuha","phuonglinh","giabao","anhthu","minhquan","ngocanh","tuankiet"];
var RESERVED=["admin","administrator","melojam","support","help","root","system","moderator","staff","official","null","undefined"];
var $=function(i){return document.getElementById(i)};
function taken(n,mine){n=String(n||"").toLowerCase();if(mine&&n===String(mine).toLowerCase())return false;return DEMO.indexOf(n)>-1||RESERVED.indexOf(n)>-1}
function slug(name){
  var s=String(name||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase().replace(/[^a-z0-9]+/g,"");
  if(s.length<3)s=(s+"user").slice(0,8);
  return s.slice(0,14);
}
function gen(name,mine){
  var b=slug(name);if(!taken(b,mine))return b;
  for(var i=0;i<30;i++){var c=b+Math.floor(10+Math.random()*9990);if(c.length<=20&&!taken(c,mine))return c}
  return b+Date.now().toString().slice(-5);
}
function clean(v){return String(v||"").replace(/^@+/,"").replace(/\s+/g,"").toLowerCase()}
/* trả về "" nếu hợp lệ, ngược lại là thông báo lỗi */
function check(v,mine){
  v=clean(v);
  if(!v)return "Vui lòng nhập tên người dùng.";
  if(v.length<3)return "Tên người dùng cần ít nhất 3 ký tự.";
  if(v.length>20)return "Tên người dùng tối đa 20 ký tự.";
  if(!/^[a-z0-9._]+$/.test(v))return "Chỉ dùng chữ thường không dấu, số, dấu chấm (.) và gạch dưới (_).";
  if(/^[._]|[._]$/.test(v))return "Không bắt đầu hoặc kết thúc bằng dấu chấm hoặc gạch dưới.";
  if(/[._]{2,}/.test(v))return "Không dùng hai dấu chấm hoặc gạch dưới liền nhau.";
  if(taken(v,mine))return "Tên này đã có người dùng. Thử @"+gen(v,mine)+"?";
  return "";
}
var COOLDOWN=30*864e5;
function user(){try{return JSON.parse(localStorage.getItem("mj-auth")||"null")||{}}catch(e){return {}}}
/* mỗi 30 ngày chỉ được đổi 1 lần (tính từ lần đổi thủ công gần nhất; nickname tự sinh lúc đăng ký không tính) */
function lock(u){
  u=u||user();var at=+u.nickChangedAt||0,left=at+COOLDOWN-Date.now();
  if(!at||left<=0)return {locked:false,days:0,until:null,at:at||null};
  return {locked:true,days:Math.ceil(left/864e5),until:new Date(at+COOLDOWN),at:at};
}
function fmt(d){try{return d.toLocaleDateString("vi-VN")}catch(e){return d.toISOString().slice(0,10)}}
function get(){try{var u=JSON.parse(localStorage.getItem("mj-auth")||"null");return u&&u.nick||""}catch(e){return ""}}

/* gợi ý trực tiếp khi gõ ở ô Tên người dùng */
var inp=$("pNick"),hint=$("hNick");
function syncLock(){
  if(!inp||!hint)return;var L=lock();
  if(L.locked){inp.disabled=true;hint.className="fhint lock";mjIconText(hint,"lock","Bạn vừa đổi tên người dùng. Có thể đổi lại sau "+L.days+" ngày (từ "+fmt(L.until)+").")}
  else{inp.disabled=false;hint.className="fhint";hint.textContent=base}
}
if(inp&&hint){
  var base=hint.textContent+" Mỗi 30 ngày chỉ đổi được 1 lần.";
  hint.textContent=base;
  inp.addEventListener("input",function(){
    var pos=inp.selectionStart,c=clean(inp.value);if(c!==inp.value){inp.value=c;try{inp.setSelectionRange(pos,pos)}catch(e){}}
    var m=check(c,get());
    hint.classList.toggle("ok",!m&&!!c);hint.classList.toggle("no",!!m&&!!c);
    mjIconText(hint,c&&!m?"check":null,!c?base:m||"@"+c+" dùng được"+(c!==get()?" · Sau khi lưu, 30 ngày nữa mới đổi lại được.":""));
  });
  inp.addEventListener("blur",function(){if(!inp.value){hint.className="fhint";hint.textContent=base}});
}
window.MJNick={gen:gen,check:check,clean:clean,get:get,slug:slug,lock:lock,fmt:fmt,syncLock:syncLock};
})();
