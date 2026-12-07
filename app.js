const KEY="gym_members_v1", DAY=86400000;
let members=[], filter="all";
try{members=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){}
const $=id=>document.getElementById(id);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(members))}catch(e){}};
const startOf=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x.getTime()};
const today=()=>startOf(Date.now());
const iso=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const fmt=t=>new Date(t).toLocaleDateString("fr-FR");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wa=p=>{let d=p.replace(/\D/g,"");if(d.startsWith("0"))d="212"+d.slice(1);return "https://wa.me/"+d};

function toast(t){const e=$("toast");e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),1800)}

$("date").value=iso(today());

$("add").onclick=()=>{
  const name=$("name").value.trim(),phone=$("phone").value.trim(),cin=$("cin").value.trim();
  if(!name){$("name").focus();toast("كتب السمية أولا");return}
  const s=startOf($("date").value+"T00:00");
  members.unshift({id:Date.now(),name,phone,cin,start:s,expiry:s+30*DAY});
  save();
  ["name","phone","cin"].forEach(i=>$(i).value="");
  $("date").value=iso(today());
  render();toast("تزاد المشترك ✅");
};

function renew(id){
  const m=members.find(x=>x.id===id);if(!m)return;
  m.expiry=Math.max(m.expiry,today())+30*DAY;
  save();render();toast("تجدد الشهر +30 يوم ✅");
}
function del(id){
  const b=document.querySelector('[data-del="'+id+'"]');
  if(b.dataset.sure){members=members.filter(x=>x.id!==id);save();render();return}
  b.dataset.sure=1;b.textContent="تأكيد؟";
  setTimeout(()=>{b.dataset.sure="";b.textContent="🗑 حذف"},3000);
}

document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{
  filter=b.dataset.f;
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on",x===b));
  render();
});
$("q").oninput=render;

$("backup").onclick=()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(members,null,1)],{type:"application/json"}));
  a.download="gym-backup-"+iso(today())+".json";a.click();
};

function render(){
  const t=today(), q=$("q").value.trim().toLowerCase();
  const ok=members.filter(m=>m.expiry>=t).length;
  $("nAll").textContent=members.length;$("nOk").textContent=ok;$("nKo").textContent=members.length-ok;
  const rows=members.filter(m=>{
    const alive=m.expiry>=t;
    if(filter==="ok"&&!alive)return false;
    if(filter==="ko"&&alive)return false;
    return !q||[m.name,m.phone,m.cin].some(v=>(v||"").toLowerCase().includes(q));
  }).sort((a,b)=>a.expiry-b.expiry);
  if(!rows.length){$("list").innerHTML='<div class="empty">'+(members.length?"ما لقينا حتى واحد":"ما كاين حتى مشترك بعد 👆")+'</div>';return}
  $("list").innerHTML=rows.map(m=>{
    const left=Math.ceil((m.expiry-t)/DAY), alive=left>=0;
    const pct=alive?Math.min(100,Math.round(left/30*100)):100;
    return '<div class="m '+(alive?"":"ko")+'"><div class="top"><div class="av">'+esc(m.name.trim()[0]||"?")+'</div>'+
    '<div class="who"><div class="nm">'+esc(m.name)+'</div><div class="sm">🪪 '+esc(m.cin||"—")+' · 📞 '+esc(m.phone||"—")+'</div></div>'+
    '<span class="tag">'+(alive?"باقي "+left+" يوم":"سالا من "+(-left)+" يوم")+'</span></div>'+
    '<div class="bar"><i style="width:'+pct+'%"></i></div>'+
    '<div class="dates"><span>دخل: '+fmt(m.start)+'</span><span>ينتهي: '+fmt(m.expiry)+'</span></div>'+
    '<div class="act">'+(alive?"":'<button class="renew" onclick="renew('+m.id+')">🔄 جدد الشهر (+30 يوم)</button>')+
    (m.phone?'<a href="tel:'+esc(m.phone)+'">📞</a><a href="'+wa(m.phone)+'" target="_blank" rel="noopener">💬</a>':'')+
    '<button class="del" data-del="'+m.id+'" onclick="del('+m.id+')">🗑 حذف</button></div></div>';
  }).join("");
}
render();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));