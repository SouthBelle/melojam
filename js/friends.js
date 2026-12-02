(function(){
"use strict";
/* ===== Tab "Bạn bè": tìm người, kết bạn, theo dõi, lời mời, gợi ý =====
   - Kết bạn  = 2 chiều (gửi lời mời → đối phương chấp nhận → thành bạn bè, tự động theo dõi nhau)
   - Theo dõi = 1 chiều (không cần đồng ý, xem họ đang nghe gì)
   Dữ liệu demo lưu ở localStorage (chưa có server). Bấm vào người → mở hồ sơ (hàm friend() có sẵn). */
var $=function(i){return document.getElementById(i)};
var T=function(s,v){return window.mjT?window.mjT(s,v):(v?s.replace(/\{(\w+)\}/g,function(m,k){return v[k]!=null?v[k]:m}):s)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function norm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase().replace(/^@/,"").trim()}

/* ---------- Danh bạ demo ---------- */
var DIR=[
 {n:"Toàn Phạm",i:"toan",h:"toanpham"},{n:"Gia To",i:"gia",h:"giato"},{n:"Minh Khuê",i:"alina",h:"minhkhue"},
 {n:"Đức Anh",i:"mac",h:"ducanh"},{n:"Hải Đăng",i:"joji",h:"haidang"},
 {n:"Bảo Ngọc",i:"sos",h:"baongoc",bio:["Nghe R&B mỗi tối trước khi ngủ","moon"],rec:[["Saturn (Gali Remix)","SZA","sos"],["Like You Do","Joji","joji"]]},
 {n:"Quốc Việt",i:"daft",h:"quocviet",bio:["Dance, house và những buổi chạy sáng","run"],rec:[["Crescendolls","Daft Punk","daft"],["red leather","53 Thieves","t53"]]},
 {n:"Thu Hà",i:"lofi",h:"thuha",bio:["Lofi + trà đào = một buổi học hoàn hảo","peach"],rec:[["Birds Eye View","Alina Baraz","alina"],["Don’t Need To Know","Galimatias","let"]]},
 {n:"Phương Linh",i:"happier",h:"phuonglinh",bio:["Cứ vui là có nhạc, cứ có nhạc là vui","sparkles"],rec:[["Saturn (Gali Remix)","SZA","sos"],["Crescendolls","Daft Punk","daft"]]},
 {n:"Gia Bảo",i:"texas",h:"giabao",bio:["Cầm lái, mở cửa sổ, bật playlist","car"],rec:[["red leather","53 Thieves","t53"],["Don’t Need To Know","Galimatias","let"]]},
 {n:"Anh Thư",i:"t53",h:"anhthu",bio:["Cà phê sáng, nhạc chill, deadline chiều","smile"],rec:[["Lonely","Mac Ayres","mac"],["Birds Eye View","Alina Baraz","alina"]]},
 {n:"Minh Quân",i:"cyber",h:"minhquan",bio:["Synthwave cho những đêm code muộn","city"],rec:[["red leather","53 Thieves","t53"],["Crescendolls","Daft Punk","daft"]]},
 {n:"Ngọc Anh",i:"little",h:"ngocanh",bio:["Chiều mưa, hiên nhà và một bản nhạc buồn","rain"],rec:[["Lonely","Mac Ayres","mac"],["Like You Do","Joji","joji"]]},
 {n:"Tuấn Kiệt",i:"super",h:"tuankiet",bio:["Làm việc cần nhịp đều, sống cần nhịp lạ","headphones"],rec:[["Don’t Need To Know","Galimatias","let"],["Lonely","Mac Ayres","mac"]]}
];
var BY={};DIR.forEach(function(u){BY[u.n]=u});
/* bổ sung bio / bài vừa nghe cho người mới để hồ sơ (friend()) hiển thị đúng */
try{DIR.forEach(function(u){
  if(u.rec&&window.FRIEND_RECENT&&!FRIEND_RECENT[u.n])FRIEND_RECENT[u.n]=u.rec;
  if(u.bio&&window.FRIEND_BIO&&!FRIEND_BIO[u.n])FRIEND_BIO[u.n]=u.bio;
})}catch(e){}

/* ---------- Trạng thái ---------- */
var KEY="mj-social",ORIG=["Toàn Phạm","Gia To","Minh Khuê","Đức Anh","Hải Đăng"];
var SEED=["Bảo Ngọc","Quốc Việt","Thu Hà","Phương Linh","Minh Quân"],SEED_V=2;   /* lời mời kết bạn demo gửi tới bạn */
var st={friends:ORIG.slice(),following:ORIG.slice(),incoming:SEED.slice(),sent:[],seed:SEED_V};
try{var sv=JSON.parse(localStorage.getItem(KEY)||"null");if(sv&&sv.friends)st=sv}catch(e){}
["friends","following","incoming","sent"].forEach(function(k){if(!Array.isArray(st[k]))st[k]=[];st[k]=st[k].filter(function(n){return BY[n]})});
/* dữ liệu đã lưu từ phiên bản cũ: bổ sung thêm lời mời demo đúng 1 lần (không ghi đè nếu bạn đã chấp nhận/từ chối) */
if((st.seed||0)<SEED_V){
  SEED.forEach(function(n){if(!has("friends",n)&&!has("incoming",n)&&!has("sent",n))st.incoming.push(n)});
  st.seed=SEED_V;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
var tab="friends",query="",armed=null,armT=0;
var animIn=true,popBtn=null;   /* animIn: bật hiệu ứng trượt vào khi đổi tab · popBtn: nút vừa bấm sẽ "nảy" lên */
function has(a,n){return st[a].indexOf(n)>-1}
function add(a,n){if(!has(a,n))st[a].push(n)}
function del(a,n){st[a]=st[a].filter(function(x){return x!==n})}
function rel(n){return has("friends",n)?"friend":has("incoming",n)?"incoming":has("sent",n)?"sent":"none"}

/* ---------- Thông báo nhỏ ---------- */
function toast(msg){
  var t=$("mjToast");if(!t)return;
  t.hidden=false;t.innerHTML='<i>'+mjIcon("check")+'</i><span></span>';t.querySelector("span").textContent=msg;
  t.classList.remove("show");void t.offsetWidth;t.classList.add("show");
  clearTimeout(toast._t);toast._t=setTimeout(function(){t.hidden=true;t.classList.remove("show")},2800);
}

/* ---------- Thanh bên (cột BẠN BÈ) luôn khớp danh sách bạn ---------- */
function syncSide(){
  var h=null;document.querySelectorAll(".side h6").forEach(function(x){if(/BẠN BÈ|FRIENDS/i.test(x.textContent))h=x});
  if(!h)return;
  var p=h.parentNode;p.querySelectorAll(".fr").forEach(function(x){x.remove()});
  var ref=h.nextSibling;
  st.friends.slice(0,6).forEach(function(n){
    var u=BY[n],d=document.createElement("div");
    d.className="fr";d.style.cursor="pointer";d.setAttribute("onclick","friend('"+u.n+"','"+u.i+"')");
    d.innerHTML='<i class="im-'+esc(u.i)+'"></i>'+esc(u.n);
    p.insertBefore(d,ref);
  });
}
function syncBadge(){
  var c=st.incoming.length;
  var fb=$("frBadge");if(fb){fb.hidden=!c;fb.textContent=c>9?"9+":c}
  document.querySelectorAll('.tabbar [data-tab="friends"]').forEach(function(b){b.classList.toggle("has-badge",c>0);if(c>0)b.setAttribute("data-badge",c>9?"9+":c);else b.removeAttribute("data-badge")});
}

/* ---------- Dựng giao diện ---------- */
function canSee(n){return has("friends",n)||has("following",n)}   /* quyền xem: bạn bè xem đủ · theo dõi xem bài vừa nghe · còn lại chỉ thấy bio */
function myUser(){try{return JSON.parse(localStorage.getItem("mj-auth")||"null")||{}}catch(e){return {}}}
function myNick(){return myUser().nick||(window.MJNick?MJNick.get():"")||""}
function myName(){return myUser().name||""}
function lastListen(u){var L=(window.FRIEND_RECENT&&FRIEND_RECENT[u.n])||u.rec||[];return L[0]||null}
function btn(act,n,label,cls,extra){return '<button type="button" class="fbtn '+(cls||"")+'" data-act="'+act+'" data-n="'+esc(n)+'"'+(extra||"")+'>'+label+'</button>'}
function followBtn(n){var on=has("following",n);return btn("follow",n,on?mjIcon("check")+" "+T("Đang theo dõi"):T("Theo dõi"),on?"on":"",' aria-pressed="'+on+'"')}
function actions(u){
  var r=rel(u.n),l=lastListen(u),h="";
  if(r==="friend"){
    if(l)h+='<button type="button" class="fbtn ico play" data-act="play" data-n="'+esc(u.n)+'" aria-label="'+esc(T("Nghe bài họ vừa nghe"))+'" title="'+esc(T("Nghe bài họ vừa nghe"))+'">'+mjIcon("play")+'</button>';
    h+=followBtn(u.n);
    h+=armed===u.n?btn("unfriend",u.n,T("Xác nhận huỷ?"),"danger"):btn("unfriend",u.n,T("Bạn bè")+" "+mjIcon("check"),"ghost");
  }else if(r==="incoming"){
    h+=btn("accept",u.n,T("Chấp nhận"),"pri")+btn("decline",u.n,T("Từ chối"),"ghost");
  }else if(r==="sent"){
    h+=btn("cancel",u.n,T("Đã gửi lời mời")+" · "+T("Huỷ"),"ghost")+followBtn(u.n);
  }else{
    h+=btn("add",u.n,mjIcon("plus")+" "+T("Kết bạn"),"pri")+followBtn(u.n);
  }
  return h;
}
function person(u){
  var l=canSee(u.n)?lastListen(u):null,sub=esc(T("Bạn bè trên MeloJam"));
  if(l)sub=T("Vừa nghe")+": "+esc(l[0])+" · "+esc(l[1]);
  else if(u.bio)sub=esc(u.bio[0])+" "+mjIcon(u.bio[1]);
  var tag=rel(u.n)==="incoming"?'<span class="ftag">'+T("Muốn kết bạn")+'</span>':"";
  return '<div class="fcard" data-n="'+esc(u.n)+'">'+
    '<div class="fmain" role="button" tabindex="0" aria-label="'+esc(T("Xem hồ sơ của {n}",{n:u.n}))+'" data-open="'+esc(u.n)+'">'+
      '<div class="fav im-'+esc(u.i)+'"></div>'+
      '<div class="fn"><b>'+esc(u.n)+tag+'</b><small>@'+esc(u.h)+'</small><span>'+sub+'</span></div>'+
    '</div><div class="facts">'+actions(u)+'</div></div>';
}
function empty(icon,title,text,cta){
  return '<div class="fempty"><div class="fe-em" aria-hidden="true">'+mjIcon(icon)+'</div><h3>'+title+'</h3><p>'+text+'</p>'+(cta||"")+'</div>';
}
function sect(title,list,cls){
  return '<h4 class="fsec">'+title+' <span>'+list.length+'</span></h4><div class="'+(cls||"flist-in")+'">'+list.map(function(n){return person(BY[n])}).join("")+'</div>';
}
function tabs(){
  var T4=[["friends",T("Bạn bè"),st.friends.length],["requests",T("Lời mời"),st.incoming.length,true],["discover",T("Khám phá"),0],["following",T("Đang theo dõi"),st.following.length]];
  $("fTabs").innerHTML=T4.map(function(t){
    var c=t[3]?(t[2]?'<i class="fcnt hot">'+t[2]+'</i>':''):(t[2]?'<i class="fcnt">'+t[2]+'</i>':'');
    return '<button type="button" role="tab" class="ftab'+(tab===t[0]&&!query?' on':'')+'" data-tab="'+t[0]+'" aria-selected="'+(tab===t[0]&&!query)+'">'+t[1]+c+'</button>';
  }).join("");
}
function inviteBtn(){return '<button type="button" class="fbtn pri" data-act="invite">'+mjIcon("link")+' '+T("Mời bạn qua liên kết")+'</button>'}
function body(){
  var q=norm(query);
  if(q){
    var res=DIR.filter(function(u){return norm(u.n).indexOf(q)>-1||norm(u.h).indexOf(q)>-1});
    var me=myNick(),meMatch=me&&(norm(me).indexOf(q)>-1||norm(myName()).indexOf(q)>-1);
    var selfCard=meMatch?'<div class="fcard fself"><div class="fmain"><div class="fav im-av"></div><div class="fn"><b><span translate="no">'+esc(myName())+'</span><span class="ftag">'+T("Bạn")+'</span></b><small>@'+esc(me)+'</small><span>'+T("Đây là tên người dùng của bạn")+'</span></div></div></div>':"";
    if(!res.length&&selfCard)return '<h4 class="fsec">'+T("Kết quả cho “{q}”",{q:esc(query.trim())})+' <span>1</span></h4><div class="flist-in">'+selfCard+'</div>';
    if(!res.length)return empty("search",T("Không tìm thấy “{q}”",{q:esc(query.trim())}),T("Kiểm tra lại chính tả hoặc thử tìm bằng @tên người dùng. Bạn cũng có thể mời họ tham gia MeloJam."),inviteBtn());
    return '<h4 class="fsec">'+T("Kết quả cho “{q}”",{q:esc(query.trim())})+' <span>'+(res.length+(selfCard?1:0))+'</span></h4><div class="flist-in">'+selfCard+res.map(person.bind(null)).join("")+'</div>';
  }
  if(tab==="friends"){
    if(!st.friends.length)return empty("wave",T("Chưa có bạn bè nào"),T("Tìm theo tên ở ô phía trên hoặc xem gợi ý trong mục Khám phá."),'<button type="button" class="fbtn pri" data-tab="discover">'+T("Khám phá mọi người")+'</button>');
    return '<div class="flist-in">'+st.friends.map(function(n){return person(BY[n])}).join("")+'</div>';
  }
  if(tab==="requests"){
    var h="";
    if(st.incoming.length)h+=sect(T("Lời mời kết bạn"),st.incoming);
    if(st.sent.length)h+=sect(T("Đã gửi"),st.sent);
    return h||empty("inbox",T("Không có lời mời nào"),T("Khi ai đó gửi lời mời kết bạn, bạn sẽ thấy ở đây."));
  }
  if(tab==="discover"){
    var d=DIR.filter(function(u){return !has("friends",u.n)});
    if(!d.length)return empty("confetti",T("Bạn đã kết bạn với tất cả!"),T("Hãy mời thêm bạn bè qua liên kết."),inviteBtn());
    return '<h4 class="fsec">'+T("Có thể bạn biết")+' <span>'+d.length+'</span></h4><div class="fgrid">'+d.map(function(u){return person(u)}).join("")+'</div>';
  }
  if(!st.following.length)return empty("headphones",T("Bạn chưa theo dõi ai"),T("Theo dõi để xem họ đang nghe gì, không cần là bạn bè."),'<button type="button" class="fbtn pri" data-tab="discover">'+T("Khám phá mọi người")+'</button>');
  return '<div class="flist-in">'+st.following.map(function(n){return person(BY[n])}).join("")+'</div>';
}
function render(){
  var box=$("friendList");if(!box)return;
  var cnt=$("friendCount");
  if(cnt)cnt.textContent=T("{n} bạn bè",{n:st.friends.length})+" · "+T("{n} đang theo dõi",{n:st.following.length});
  var meBox=$("fMe");
if(meBox)meBox.addEventListener("click",function(e){
  var b=e.target.closest("[data-me]");if(!b)return;
  if(b.dataset.me==="copy"){
    var t="@"+myNick(),done=function(){toast(T("Đã sao chép {n}",{n:t}))};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){toast(t)});else toast(t);
  }else{
    if(typeof nav==="function")nav("acc-info");
    setTimeout(function(){var i=$("pNick");if(i){i.focus();try{i.select()}catch(x){}}},150);
  }
});
document.addEventListener("mj:user",function(){render()});   /* đổi nickname/tên ở Tài khoản → cập nhật ngay */
var inp=$("fSearch");if(inp){inp.placeholder=T("Tìm theo tên hoặc @tên");inp.setAttribute("aria-label",inp.placeholder)}
  var ci=$("fInvite");if(ci){ci.innerHTML=mjIcon("link")+' <b>'+T("Mời bạn")+'</b>';ci.setAttribute("aria-label",T("Mời bạn"))}
  var cl=$("fClear");if(cl){cl.hidden=!query;cl.setAttribute("aria-label",T("Xoá tìm kiếm"))}
  var mn=myNick();document.querySelectorAll("#fMe .js-nick").forEach(function(n){n.textContent=mn?"@"+mn:""});
  var fm=$("fMe");if(fm){fm.hidden=!mn;fm.querySelector("small").textContent=T("Tên người dùng của bạn");var bs=fm.querySelectorAll("[data-me]");if(bs[0])bs[0].textContent=T("Sao chép");if(bs[1]){var LK=window.MJNick?MJNick.lock(myUser()):{locked:false};mjIconText(bs[1],LK.locked?"lock":null,LK.locked?T("Đổi lại sau {d} ngày",{d:LK.days}):T("Đổi tên"))}}
  tabs();box.innerHTML=body();syncSide();syncBadge();
  box.classList.toggle("fanim",animIn);animIn=false;
  if(popBtn){var pb=box.querySelector('[data-act="'+popBtn[0]+'"][data-n="'+popBtn[1]+'"]');popBtn=null;if(pb)pb.classList.add("pop")}
}

/* ---------- Hành động ---------- */
function autoAccept(n){ /* demo: không có server nên người kia tự chấp nhận sau vài giây */
  setTimeout(function(){
    if(!has("sent",n))return;
    del("sent",n);add("friends",n);add("following",n);save();render();
    toast(T("{n} đã chấp nhận lời mời kết bạn",{n:n}));
  },5500);
}
/* hành động làm thẻ biến mất khỏi tab hiện tại → thu nhỏ + mờ dần rồi mới dựng lại */
function leaves(a,n){
  if(query)return false;
  return (a==="decline")||(a==="accept"&&tab==="requests")||(a==="cancel"&&tab==="requests")||
    (a==="unfriend"&&armed===n&&tab==="friends")||(a==="follow"&&tab==="following"&&has("following",n));
}
var POP={add:"cancel",cancel:"add",follow:"follow",unfriend:"unfriend"};
function act(a,n){
  if(leaves(a,n)){
    var cards=box.querySelectorAll(".fcard"),c=null;for(var i=0;i<cards.length;i++)if(cards[i].dataset.n===n)c=cards[i];
    if(c&&!window.matchMedia("(prefers-reduced-motion:reduce)").matches){
      c.classList.add("out");c.querySelectorAll("button").forEach(function(b){b.disabled=true});
      setTimeout(function(){doAct(a,n)},240);return;
    }
  }
  if(POP[a])popBtn=[POP[a],n];
  doAct(a,n);
}
function doAct(a,n){doAct0(a,n);if(curProfile&&$("fprel")&&BY[curProfile]&&a!=="play"&&a!=="invite")decorate(curProfile)}
function doAct0(a,n){
  var u=BY[n];if(!u)return;
  if(a==="add"){add("sent",n);add("following",n);save();render();toast(T("Đã gửi lời mời kết bạn tới {n}",{n:n}));autoAccept(n)}
  else if(a==="cancel"){del("sent",n);save();render();toast(T("Đã huỷ lời mời tới {n}",{n:n}))}
  else if(a==="accept"){del("incoming",n);add("friends",n);add("following",n);save();render();toast(T("Bạn và {n} đã là bạn bè",{n:n}))}
  else if(a==="decline"){del("incoming",n);save();render();toast(T("Đã từ chối lời mời của {n}",{n:n}))}
  else if(a==="follow"){
    if(has("following",n)){
      if(has("friends",n)){/* bạn bè vẫn có thể bỏ theo dõi */}
      del("following",n);toast(T("Đã bỏ theo dõi {n}",{n:n}));
    }else{add("following",n);toast(T("Đang theo dõi {n}",{n:n}))}
    save();render();
  }
  else if(a==="unfriend"){
    if(armed!==n){armed=n;clearTimeout(armT);armT=setTimeout(function(){armed=null;render();if(curProfile&&$("fprel"))decorate(curProfile)},3200);render();return}
    clearTimeout(armT);armed=null;del("friends",n);save();render();toast(T("Đã huỷ kết bạn với {n}",{n:n}));
  }
  else if(a==="play"){var l=lastListen(u);if(l&&typeof setNowPlaying==="function")setNowPlaying(l[0],l[1],l[2])}
  else if(a==="invite"){
    var link=(location.href.split("#")[0].split("?")[0])+"?invite="+encodeURIComponent(myNick()||"melojam");
    var done=function(){toast(T("Đã sao chép liên kết mời"))};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(link).then(done,function(){toast(T("Liên kết mời")+": "+link)});
    else toast(T("Liên kết mời")+": "+link);
  }
}
var box=$("friendList"),tabsEl=$("fTabs");
if(!box)return;
function onClick(e){
  var t=e.target.closest("[data-act]");
  if(t){e.stopPropagation();act(t.dataset.act,t.dataset.n);return}
  var tb=e.target.closest("[data-tab]");
  if(tb){tab=tb.dataset.tab;query="";animIn=true;if($("fSearch"))$("fSearch").value="";armed=null;render();return}
  var o=e.target.closest("[data-open]");
  if(o){var u=BY[o.dataset.open];if(u&&typeof friend==="function")friend(u.n,u.i)}
}
box.addEventListener("click",onClick);tabsEl.addEventListener("click",onClick);
$("fInvite").addEventListener("click",function(){act("invite")});
box.addEventListener("keydown",function(e){
  if(e.key!=="Enter"&&e.key!==" ")return;var o=e.target.closest&&e.target.closest("[data-open]");
  if(o&&e.target===o){e.preventDefault();o.click()}
});
var inp=$("fSearch");
inp.addEventListener("input",function(){var was=!!query;query=inp.value;armed=null;animIn=(!!query!==was);render()});
inp.addEventListener("keydown",function(e){if(e.key==="Escape"){inp.value="";query="";render()}});
$("fClear").addEventListener("click",function(){inp.value="";query="";animIn=true;render();inp.focus()});

/* tiêu đề "BẠN BÈ" ở thanh bên: sáng lên khi đang ở tab Bạn bè; nút ＋ mở tab và đưa con trỏ vào ô tìm kiếm */
function syncHead(){var h=$("frHead"),v=$("view-friends");if(h&&v)h.classList.toggle("on",v.classList.contains("on"))}
var _nav=window.nav;
if(typeof _nav==="function")window.nav=function(){var r=_nav.apply(this,arguments);syncHead();return r};
var addBtn=$("frAdd");
if(addBtn)addBtn.addEventListener("click",function(){
  tab="friends";query="";inp.value="";render();
  if(typeof nav==="function")nav("friends");
  setTimeout(function(){inp.focus()},120);
});
syncHead();
/* ---------- Hồ sơ một người: nội dung hiển thị theo quan hệ ---------- */
var curProfile=null;
function allTracks(n){return (window.FRIEND_RECENT&&FRIEND_RECENT[n])||(BY[n]&&BY[n].rec)||[]}
function lockRow(icon,text){return '<div class="flock"><span aria-hidden="true">'+mjIcon(icon)+'</span><p>'+text+'</p></div>'}
function decorate(n){
  var u=BY[n],view=$("view-artist");if(!u||!view)return;
  curProfile=n;
  var r=rel(n),all=allTracks(n),q=function(x){return String(x).replace(/'/g,"")},row=function(t){
    return '<div class="row" onclick="setNowPlaying(\''+q(t[0])+'\',\''+q(t[1])+'\',\''+t[2]+'\')"><div class="cv im-'+t[2]+'"></div><div class="n"><b>'+esc(t[0])+'</b><span>'+esc(t[1])+'</span></div><em>'+(window.mjDur?mjDur(t[0],t[1]):"")+'</em></div>'};
  var chip,title,html;
  if(r==="friend"){
    var np=all[0];
    chip='<div class="fnow">'+(np?'<span class="eq" aria-hidden="true"><s></s><s></s><s></s></span><div><b>'+T("Đang nghe")+": "+esc(np[0])+' · '+esc(np[1])+'</b><small>@'+esc(u.h)+' · '+T("{k} bài nghe gần đây",{k:all.length})+'</small></div>':'<div><b>@'+esc(u.h)+'</b></div>')+'</div>';
    title=T("Đã nghe gần đây");html=all.map(row).join("");
  }else if(has("following",n)){
    chip='<span class="fchip">'+mjIcon("eye")+' '+T("Chỉ xem được bài vừa nghe")+'</span>';
    title=T("Vừa nghe");
    html=(all[0]?row(all[0]):"")+(all.length>1?lockRow("lock",T("Kết bạn với {n} để xem thêm {k} bài đã nghe",{n:esc(n),k:all.length-1})):"");
  }else{
    chip='<span class="fchip">'+mjIcon("lock")+' '+T("Chưa xem được hoạt động nghe")+'</span>';
    title=T("Hoạt động nghe");
    html=lockRow("lock",T("Theo dõi {n} để xem họ đang nghe gì, hoặc kết bạn để xem đầy đủ.",{n:esc(n)}));
  }
  var hd=$("fhandle");
  if(!hd){hd=document.createElement("div");hd.id="fhandle";hd.className="fhandle";var h1=$("art-name");h1.parentNode.insertBefore(hd,h1.nextSibling)}
  hd.textContent="@"+u.h;
  var bar=$("fprel");
  if(!bar){bar=document.createElement("div");bar.id="fprel";bar.className="fprel";var hd=view.querySelector(".hd");hd.parentNode.insertBefore(bar,hd.nextSibling)}
  bar.innerHTML=chip+'<div class="facts">'+actions(u)+'</div>';
  var t=$("art-box-title");if(t)t.textContent=title;
  $("art-tracks").innerHTML=html;
}
var _friend=window.friend,_artist=window.artist;
if(typeof _artist==="function")window.artist=function(){var b=$("fprel");if(b)b.remove();var fh=$("fhandle");if(fh)fh.remove();curProfile=null;return _artist.apply(this,arguments)};
if(typeof _friend==="function")window.friend=function(name,img){var r=_friend.apply(this,arguments);decorate(name);return r};
document.addEventListener("click",function(e){
  var bar=e.target.closest&&e.target.closest("#fprel");if(!bar)return;
  var b=e.target.closest("[data-act]");if(!b||!curProfile)return;
  e.stopPropagation();doAct(b.dataset.act,b.dataset.n);
});

/* gợn sóng (ripple) tại điểm chạm trên các nút của tab Bạn bè và thanh bên */
document.addEventListener("pointerdown",function(e){
  var b=e.target.closest&&e.target.closest(".fbtn,.ftab,.fr-add,#fClear");
  if(!b||b.disabled||window.matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,x=document.createElement("span");
  x.className="fripple";x.style.cssText="width:"+d+"px;height:"+d+"px;left:"+(e.clientX-r.left-d/2)+"px;top:"+(e.clientY-r.top-d/2)+"px";
  b.appendChild(x);setTimeout(function(){x.remove()},600);
},{passive:true});
render();
st.sent.forEach(function(n){autoAccept(n)});
/* đổi ngôn ngữ: dựng lại phần do JS sinh ra */
var old=window.mjLangRefresh;window.mjLangRefresh=function(){if(old)old.apply(this,arguments);render()};
window.mjFriends={render:render};
})();
