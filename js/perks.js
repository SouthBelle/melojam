/* Chất lượng phát và các bài đã tải về trên trình duyệt này. */
(function(){
var $=function(i){return document.getElementById(i)};
var OFFLINE_KEY="mj-offline",CACHE_NAME="melojam-downloads-v1";
var localFiles=location.protocol==="file:";
var tracks=new Map(MJ_TRACKS.map(function(t){return[t.k,t]}));
var sources=new Map(),pending=new Set(),retired=new Set();
var downloadIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m-5-5 5 5 5-5M5 17v3h14v-3"/></svg>';
function rd(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function pre(){return !!window.isPremium}
function quality(){return pre()&&rd("mj-quality",320)===320?320:128}
function toast(m){var t=$("mjToast");if(!t)return;t.hidden=false;t.innerHTML="<i>✓</i><span></span>";t.querySelector("span").textContent=m;t.classList.remove("show");void t.offsetWidth;t.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(function(){t.hidden=true;t.classList.remove("show")},3100)}
function upsell(msg){toast(msg);setTimeout(function(){if(typeof nav==="function")nav("premium")},900)}

function readDownloads(){
  var stored=rd(OFFLINE_KEY,[]);
  if(!Array.isArray(stored))return [];
  var valid=stored.map(function(k){
    if(tracks.has(k))return k;
    // Phiên bản cũ lưu tên bài và nghệ sĩ thay cho mã bài hát.
    if(typeof k!=="string")return null;
    var parts=k.split("|"),track=mjTrack(parts[0],parts[1]);
    return track&&track.k;
  });
  return Array.from(new Set(valid.filter(Boolean)));
}
var downloads=readDownloads();

function updateDownload(key,on){
  var list=readDownloads().filter(function(k){return k!==key});
  if(on)list.unshift(key);
  localStorage.setItem(OFFLINE_KEY,JSON.stringify(list));
}

function currentKey(){return MJ.audio.getAttribute("data-k")}
function trackUrl(track){return new URL(track.src,document.baseURI).href}
async function cacheSource(track){
  var cache=await window.caches.open(CACHE_NAME),url=trackUrl(track);
  var response=await cache.match(url),blob;
  if(response)blob=await response.blob();
  else{
    response=await fetch(url);
    if(!response.ok||response.status!==200)throw new Error("Audio download failed");
    blob=await response.clone().blob();
    if(!blob.size||blob.type.indexOf("text/")===0)throw new Error("Invalid audio download");
    await cache.put(url,response);
  }
  return URL.createObjectURL(blob);
}

function restoreSources(){
  if(localFiles||!window.caches)return;
  downloads.forEach(function(key){
    if(sources.has(key)||pending.has(key))return;
    pending.add(key);
    cacheSource(tracks.get(key)).then(function(url){
      if(downloads.includes(key))sources.set(key,url);
      else URL.revokeObjectURL(url);
    }).catch(function(){
      // Giữ danh sách cũ để có thể thử khôi phục tệp khi có kết nối.
    }).finally(function(){pending.delete(key);sync()});
  });
}

function renderDownloads(){
  var list=$("offList"),empty=$("offEmpty"),rows=document.createDocumentFragment();
  downloads.forEach(function(key){
    var track=tracks.get(key),row=document.createElement("div");
    row.className="row";
    var args=[track.t,track.a,track.c].map(function(value){return JSON.stringify(value)});
    row.setAttribute("onclick","setNowPlaying("+args.join(",")+")");
    row.innerHTML='<div class="cv"></div><div class="n"><b></b><span></span></div><em></em>';
    row.querySelector(".cv").classList.add("im-"+track.c);
    row.querySelector("b").textContent=track.t;
    row.querySelector(".n span").textContent=track.a;
    row.querySelector("em").textContent=mjFmt(track.d);
    rows.appendChild(row);
  });
  list.textContent="";
  list.appendChild(rows);
  list.hidden=!downloads.length;
  empty.hidden=!!downloads.length;
  MJ.refresh();
}

function paintMarks(){
  document.querySelectorAll(".main .row").forEach(function(row){
    var label=row.querySelector(".n b"),artist=row.querySelector(".n span");
    var track=label&&artist&&mjTrack(label.textContent,artist.textContent);
    var mark=row.querySelector(".offline-mark"),saved=track&&downloads.includes(track.k);
    if(!saved){if(mark)mark.remove();return}
    if(mark)return;
    mark=document.createElement("span");
    mark.className="offline-mark";
    mark.setAttribute("role","img");
    mark.setAttribute("aria-label","Đã tải về");
    mark.title="Đã tải về";
    mark.innerHTML=downloadIcon;
    row.insertBefore(mark,row.querySelector(".heart"));
  });
}

function refreshDownloads(){
  downloads=readDownloads();
  sources.forEach(function(url,key){
    if(downloads.includes(key))return;
    sources.delete(key);
    if(MJ.audio.getAttribute("src")===url)retired.add(url);
    else URL.revokeObjectURL(url);
  });
  renderDownloads();paintMarks();restoreSources();sync();
}

/* thanh nhỏ dưới trình phát bên phải */
var bar=document.createElement("div");bar.className="np-perks";
bar.innerHTML='<b class="qb" id="qBadge"></b><button type="button" class="dl" id="dlBtn" data-offline-download></button>';
var np=document.querySelector(".right .np");if(np&&np.parentNode)np.parentNode.insertBefore(bar,np.nextSibling);

function sync(){
  retired.forEach(function(url){if(MJ.audio.getAttribute("src")!==url){retired.delete(url);URL.revokeObjectURL(url)}});
  var q=quality();
  var qb=$("qBadge");if(qb){qb.textContent=q===320?"HQ · 320 kbps":"128 kbps";qb.className="qb"+(q===320?" hq":"")}
  var key=currentKey(),on=downloads.includes(key),busy=pending.has(key);
  var action=busy?"Đang tải về…":on?(pre()?"Xoá bản tải về":"Đã tải về"):"Tải về";
  document.querySelectorAll("[data-offline-download]").forEach(function(button){
    button.classList.toggle("on",on);
    button.disabled=busy||!tracks.has(key);
    button.title=action;
    button.setAttribute("aria-label",action);
    if(button.id==="dlBtn")button.textContent=busy?action:on?"✓ Đã tải về":pre()?"⬇ Tải về":"🔒 Tải về";
  });
  document.querySelectorAll("#qSeg button").forEach(function(b){b.classList.toggle("on",+b.dataset.q===q);b.classList.toggle("lk",+b.dataset.q===320&&!pre())});
  if($("qSub"))$("qSub").textContent=pre()?"Đang phát ở "+q+" kbps":"Gói Miễn phí: 128 kbps. Nâng cấp để nghe 320 kbps.";
  var n=downloads.length;$("offSub").textContent=n?n+" bài đã tải về":pre()?"Chưa có bài nào. Bấm “Tải về” ở trình phát.":"Chỉ có ở Premium. Tải bài hát để nghe khi không có mạng.";
}

async function toggleDownload(){
  if(!pre()){upsell("Tải về nghe offline chỉ có ở Premium.");return}
  var key=currentKey(),track=tracks.get(key),on=readDownloads().includes(key),url;
  if(!track||pending.has(key))return;
  pending.add(key);sync();
  try{
    if(on){
      if(!localFiles&&window.caches){
        var cache=await window.caches.open(CACHE_NAME);
        await cache.delete(trackUrl(track));
      }
    }else if(!localFiles)url=await cacheSource(track);
    updateDownload(key,!on);
    if(url)sources.set(key,url);
    toast(on?"Đã xoá bản tải về":"Đã tải về để nghe offline");
  }catch(e){
    if(url)URL.revokeObjectURL(url);
    toast(on?"Không thể xoá bản tải về. Vui lòng thử lại.":"Không thể tải bài hát. Vui lòng thử lại.");
  }finally{
    pending.delete(key);refreshDownloads();
  }
}
document.addEventListener("click",function(e){
  var s=e.target.closest&&e.target.closest("#qSeg button");
  if(s){if(+s.dataset.q===320&&!pre()){upsell("Âm thanh 320 kbps chỉ có ở Premium.");return}wr("mj-quality",+s.dataset.q);sync();toast("Đã chuyển sang "+s.dataset.q+" kbps");return}
  if(e.target.closest&&e.target.closest("[data-offline-download]"))toggleDownload();
});
var needsPaint=false;
new MutationObserver(function(){
  if(needsPaint)return;
  needsPaint=true;requestAnimationFrame(function(){needsPaint=false;paintMarks()});
}).observe(document.querySelector(".main"),{childList:true,subtree:true});
new MutationObserver(sync).observe(MJ.audio,{attributes:true,attributeFilter:["data-k","src"]});
window.addEventListener("storage",function(e){if(e.key===OFFLINE_KEY||e.key===null)refreshDownloads()});
window.addEventListener("online",function(){restoreSources();sync()});
var sp=window.setPremium;if(typeof sp==="function"){window.setPremium=function(v){var r=sp.apply(this,arguments);sync();return r}}
window.MJOffline={source:function(key){return sources.get(key)}};
refreshDownloads();
})();
