/* Đăng nhập / đăng ký bằng Gmail, Facebook, Apple (demo: chưa có máy chủ OAuth nên mô phỏng bằng form) */
(function(){
var $=function(i){return document.getElementById(i)};
var NAMES={google:"Gmail",facebook:"Facebook",apple:"Apple"},cur=null;
function main(){return $("authMain")}
function show(p){
  cur=p;main().classList.add("socmode");$("socForm").hidden=false;
  $("socTitle").textContent="Tiếp tục với "+NAMES[p];
  $("socHideW").hidden=p!=="apple";$("socHide").checked=false;
  ["sName","sEmail"].forEach(function(i){$(i).value="";err(i,"")});
  setTimeout(function(){$("sName").focus()},30);
}
function hide(){cur=null;main().classList.remove("socmode");$("socForm").hidden=true}
function err(i,m){var e=$(i==="sName"?"sEName":"sEEmail");mjIconText(e,m?"warning":null,m);e.classList.toggle("show",!!m);$(i).classList.toggle("bad",!!m)}
function go(){
  var n=$("sName").value.trim().replace(/\s+/g," "),em=$("sEmail").value.trim(),bad=0;
  err("sName",!n?"Vui lòng nhập họ và tên.":n.length<2?"Họ và tên cần ít nhất 2 ký tự.":"");
  err("sEmail",!em?"Vui lòng nhập email.":!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)?"Email chưa đúng định dạng, ví dụ ban@email.com.":"");
  if(document.querySelector("#socForm .bad")){(n.length<2?$("sName"):$("sEmail")).focus();return}
  if(cur==="apple"&&$("socHide").checked)em=em.split("@")[0].replace(/[^a-z0-9]/gi,"").toLowerCase().slice(0,6)+Math.random().toString(36).slice(2,8)+"@privaterelay.demo";
  var u={name:n,email:em,provider:cur},reg=true;
  try{var sv=JSON.parse(localStorage.getItem("mj-auth")||"null");
    if(sv&&sv.email&&sv.email.toLowerCase()===em.toLowerCase()){u=Object.assign({},sv,{provider:sv.provider||cur});reg=false}}catch(e){}
  window.mjSocialDone(u,reg);
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(".soc-b");if(b){show(b.dataset.p);return}
  if(e.target.id==="socBack")hide();
  if(e.target.id==="socGo")go();
});
$("socForm").addEventListener("keydown",function(e){if(e.key==="Enter")go()});
["sName","sEmail"].forEach(function(i){$(i).addEventListener("input",function(){err(i,"")})});
var o=window.openAuth;window.openAuth=function(){hide();return o.apply(this,arguments)};
})();
