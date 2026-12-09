/* عارض الصور (معاينة الكتب وتكبير الملخصات) */
window.__viewer=function(list,title,dl,full){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.85);display:flex;flex-direction:column;direction:rtl';
var h=document.createElement('div');h.style.cssText='display:flex;gap:8px;align-items:center;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px));color:#fff';
var t=document.createElement('b');t.textContent=title||'';t.style.flex='1';h.appendChild(t);
function btn(x,hr){var a=document.createElement('a');a.textContent=x;a.href=hr;a.target='_blank';a.rel='noopener';a.style.cssText='background:#fff;color:#111;border-radius:8px;padding:6px 10px;text-decoration:none;font-size:.85rem';h.appendChild(a)}
if(dl)btn('⬇ تحميل الكامل',dl);var c=document.createElement('button');c.textContent='✕';c.style.cssText='background:none;border:0;color:#fff;font-size:1.4rem;cursor:pointer';c.onclick=function(){o.remove()};h.appendChild(c);
var b=document.createElement('div');b.style.cssText='flex:1;overflow:auto;padding:8px;text-align:center';(list||[]).forEach(function(s){var i=document.createElement('img');i.src=s;i.loading='lazy';i.style.cssText='max-width:100%;display:block;margin:0 auto 10px;border-radius:8px;background:#fff';b.appendChild(i)});
if(list&&list.length>1){var n=document.createElement('p');n.style.cssText='color:#ddd;font-size:.85rem';n.textContent='دي معاينة أول صفحات الكتاب. للنسخة الكاملة اضغط تحميل.';b.appendChild(n)}
o.appendChild(h);o.appendChild(b);document.body.appendChild(o)};
/* دليل الأدوية: كتاب روشتة (A-Z) + الملخصات والأدوية القديمة. بيقرأ C.DB و data/brands.json */
(function(){try{
var SHOW_DOSE=true; /* غيّرها لـ false لو عايز تخفي «الجرعة الشائعة» من صفحة الدوا */
var DB=(window.C&&C.DB)||[];if(typeof go!=='function')return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function nz(s){return String(s||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]/g,'')}
var BR=[],BY={},BG={},loaded=false;
var p=el('section','panel');p.id='p-meds';var w=el('div','in');w.style.justifyContent='flex-start';p.appendChild(w);
w.appendChild(el('h2','','💊 دليل الأدوية'));var sub=el('p','sub','');w.appendChild(sub);
var q=document.createElement('input');q.type='search';q.placeholder='ابحث باسم الدوا أو المشكلة: صداع، ضغط، Voltaren...';q.style.cssText='width:100%;padding:11px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;margin:6px 0 10px;direction:ltr;text-align:right';w.appendChild(q);var qc=el('div','chips');qc.style.cssText='flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px';['صداع','ضغط','سكر','حموضة','برد','كحة','حساسية','مضاد حيوي','فيتامين','قلق','نوم','مغص'].forEach(function(k){var c=el('button','chip',k);c.onclick=function(){q.value=k;shown=60;r()};qc.appendChild(c)});w.appendChild(qc);
var src='all',cat='All',let_='All',shown=60;
var cs=el('div','chips'),ls=el('div','chips');ls.style.cssText='flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px';
var sel=document.createElement('select');sel.style.cssText='width:100%;padding:9px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;margin:2px 0 8px';
var g=el('div','gg');g.style.gridTemplateColumns='repeat(auto-fill,minmax(150px,1fr))';
var more=el('button','btn o','عرض المزيد');more.style.cssText='display:none;margin:12px auto';
function chipTo(box,l,v,cur,fn){var b=el('button','chip'+(v===cur?' on':''),l);b.onclick=function(){fn(v)};box.appendChild(b);return b}
function drawSrc(){cs.innerHTML='';[['all','الكل'],['book','📘 كتاب روشتة ('+BR.length+')'],['old','ملخصات وأدوية تانية']].forEach(function(x){chipTo(cs,x[1],x[0],src,function(v){src=v;shown=60;drawSrc();drawLet();r()})})}
function drawLet(){ls.innerHTML='';if(src==='old'||!BR.length)return;var L={};BR.forEach(function(b){L[b.l]=1});chipTo(ls,'الكل','All',let_,function(v){let_=v;shown=60;drawLet();r()});Object.keys(L).sort().forEach(function(k){chipTo(ls,k,k,let_,function(v){let_=v;shown=60;drawLet();r()})})}
function drawSel(){var C={};BR.forEach(function(b){if(b.ca)C[b.ca]=1});DB.forEach(function(d){if(d[3])C[d[3]]=1});sel.innerHTML='';var o=document.createElement('option');o.value='All';o.textContent='كل التصنيفات';sel.appendChild(o);Object.keys(C).sort(function(a,b){return a.localeCompare(b,'ar')}).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=k;sel.appendChild(o)});sel.value=cat}
sel.onchange=function(){cat=sel.value;shown=60;r()};
w.appendChild(cs);w.appendChild(ls);w.appendChild(sel);w.appendChild(g);w.appendChild(more);
/* ===== شاشة تفاصيل الدوا ===== */
function sheet(){var o=el('div');o.style.cssText='position:fixed;inset:0;z-index:75;background:rgba(5,20,18,.72);display:flex;align-items:flex-end;justify-content:center;direction:rtl';
var b=el('div');b.style.cssText='background:var(--bg,#0d1f1c);color:var(--ink);width:100%;max-width:640px;max-height:94vh;overflow:auto;border-radius:20px 20px 0 0;padding:0 0 calc(18px + env(safe-area-inset-bottom,0px))';o.appendChild(b);
o.onclick=function(e){if(e.target===o)close()};function close(){o.remove()}o.__close=close;document.body.appendChild(o);return {o:o,b:b,close:close}}
function sect(parent,title,color){var s=el('div');s.style.cssText='margin:10px 14px;padding:11px 13px;background:var(--card);border:1px solid var(--line);border-radius:14px;'+(color?'border-inline-start:4px solid '+color:'');var h=el('div','',title);h.style.cssText='font-weight:800;font-size:.85rem;color:'+(color||'var(--brand)')+';margin-bottom:5px';s.appendChild(h);parent.appendChild(s);return s}
function para(s,t){var x=el('p','',t);x.style.cssText='margin:0;line-height:1.85;font-size:.97rem';s.appendChild(x)}
function list(s,a,mark){a.forEach(function(t){var x=el('div','',(mark||'•')+' '+t);x.style.cssText='line-height:1.8;font-size:.95rem;margin:3px 0';s.appendChild(x)})}
function head(S,title,img,onshare){var h=el('div');h.style.cssText='position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--bg,#0d1f1c);border-bottom:1px solid var(--line)';var t=el('b','',title);t.style.cssText='flex:1;direction:ltr;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';h.appendChild(t);if(onshare&&navigator.share){var s=el('button','mode','↗');s.setAttribute('aria-label','مشاركة');s.onclick=onshare;h.appendChild(s)}var x=el('button','mode','✕');x.setAttribute('aria-label','إغلاق');x.onclick=S.close;h.appendChild(x);S.b.appendChild(h)}
function openBrand(b){var S=sheet();
head(S,b.n,b.i,function(){try{navigator.share({title:b.n+' | روشتة',text:b.n+' ('+b.g+'): '+b.u,url:location.origin+location.pathname+'?med='+b.id})}catch(e){}});

var top=el('div');top.style.cssText='display:flex;gap:12px;padding:14px;align-items:center';
if(b.i){var im=document.createElement('img');im.src=b.i;im.alt=b.n;im.style.cssText='width:132px;max-width:42%;border-radius:12px;background:#fff;object-fit:contain';top.appendChild(im)}
var ti=el('div');ti.style.cssText='flex:1;min-width:0';var h1=el('div','',b.n);h1.style.cssText='font-weight:800;font-size:1.15rem;direction:ltr;text-align:right;word-break:break-word';ti.appendChild(h1);
var gg=el('div','',b.g);gg.style.cssText='color:var(--brand);direction:ltr;text-align:right;font-weight:700;margin-top:3px;font-size:.92rem';ti.appendChild(gg);
var ff=el('div','',b.f);ff.style.cssText='color:var(--mute);direction:ltr;text-align:right;font-size:.8rem;margin-top:3px';ti.appendChild(ff);
var cc=el('div','',b.ca);cc.style.cssText='margin-top:8px;font-size:.88rem;font-weight:800';ti.appendChild(cc);if(b.ce){var ce=el('div','',b.ce);ce.style.cssText='direction:ltr;text-align:right;color:var(--mute);font-size:.76rem;margin-top:2px';ti.appendChild(ce)}top.appendChild(ti);S.b.appendChild(top);
if(b.fl&&b.fl.length){var fw=el('div');fw.style.cssText='display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 4px';b.fl.forEach(function(f){var c=el('span','',f);c.style.cssText='background:rgba(229,160,50,.16);color:#f0b24a;border:1px solid rgba(229,160,50,.45);padding:3px 10px;border-radius:99px;font-size:.8rem;font-weight:700';fw.appendChild(c)});S.b.appendChild(fw)}
if(b.u)para(sect(S.b,'يُستخدم في'),b.u);
if(b.h)para(sect(S.b,'بيشتغل إزاي'),b.h);
if(b.d){if(SHOW_DOSE)para(sect(S.b,'الجرعة الشائعة','#4aa3ff'),b.d);else para(sect(S.b,'الجرعة'),'الجرعة بتتحدد بمعرفة الطبيب أو الصيدلي حسب حالتك.')}
if(b.c&&b.c.length)list(sect(S.b,'نصايح للمريض','#2ec4b0'),b.c,'✓');
if(b.r&&b.r.length)list(sect(S.b,'تحذيرات','#e5604f'),b.r,'⚠');
if(b.s&&b.s.length){var ss=sect(S.b,'نفس المادة الفعالة (علامات تجارية تانية)');var wr=el('div');wr.style.cssText='display:flex;flex-wrap:wrap;gap:7px';b.s.forEach(function(n){var t=BY[nz(n)];var c=el(t?'button':'span','chip',n);c.style.direction='ltr';if(t)c.onclick=function(){S.close();openBrand(t)};wr.appendChild(c)});ss.appendChild(wr)}
if(b.p){var pe=sect(S.b,'💡 معلومة سريرية','#e5a032');para(pe,b.p)}
foot(S.b,'صفحة '+b.pg+' في كتاب «روشتة: دليل الأدوية A–Z»')}
function foot(box,t){var f=el('p','',t+'. معلومات تعليمية للصيادلة والمرضى، مش بديل لاستشارة الطبيب أو الصيدلي.');f.style.cssText='margin:14px 16px 0;color:var(--mute);font-size:.78rem;line-height:1.7;text-align:center';box.appendChild(f)}
function openOld(d){var S=sheet();var slide=d.length>5;head(S,d[0]);
var top=el('div');top.style.cssText='padding:12px 14px';var im=document.createElement('img');im.src=d[4];im.alt=d[0];im.style.cssText='width:100%;border-radius:12px;background:#fff';top.appendChild(im);S.b.appendChild(top);
var ti=el('div');ti.style.cssText='padding:0 14px';var h1=el('div','',d[0]);h1.style.cssText='font-weight:800;font-size:1.1rem;direction:ltr;text-align:right';ti.appendChild(h1);if(d[1]&&d[1]!==d[0]){var gg=el('div','',d[1]);gg.style.cssText='color:var(--brand);direction:ltr;text-align:right;font-weight:700;font-size:.9rem';ti.appendChild(gg)}S.b.appendChild(ti);
if(d[2])para(sect(S.b,'يُستخدم في'),d[2]);if(d[3])para(sect(S.b,'التصنيف'),d[3]);
var key=nz(d[1]),m=BG[key]||[];if(m.length){var ss=sect(S.b,'📘 نفس المادة الفعالة في كتاب روشتة (تفاصيل كاملة)');var wr=el('div');wr.style.cssText='display:flex;flex-wrap:wrap;gap:7px';m.slice(0,24).forEach(function(t){var c=el('button','chip',t.n);c.style.direction='ltr';c.onclick=function(){S.close();openBrand(t)};wr.appendChild(c)});ss.appendChild(wr)}
foot(S.b,slide?'ملخص من مكتبة روشتة':'من دليل روشتة')}
/* ===== القايمة ===== */
function an(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')}
var SYN={'ضغط':['hypertension','antihypertensive','خافض'],'سكر':['سكري','diabetes','glucose','هيموجلوبين'],'سكري':['سكر','diabetes'],'حموضه':['حرقان','ارتجاع','معده','antacid','ppi','reflux'],'معده':['قرحه','حموضه','هضم'],'برد':['نزلات','زكام','سعال','كحه','cold'],'زكام':['برد','نزلات'],'كحه':['سعال','cough','صدر'],'سعال':['كحه','cough'],'صداع':['مسكن','migraine','نصفي'],'حساسيه':['هيستامين','antihistamine','allerg','حساسيه'],'قلق':['اكتئاب','anxiety','مهدئ'],'اكتئاب':['قلق','depress'],'نوم':['ارق','منوم','insomnia'],'ارق':['نوم','منوم'],'كوليسترول':['دهون','statin'],'دهون':['كوليسترول','statin'],'اسهال':['diarrhea','امساك'],'امساك':['ملين','constipation'],'غثيان':['قيء','استفراغ','nausea'],'استفراغ':['قيء','غثيان'],'مغص':['تقلصات','antispasmodic','قولون'],'انتفاخ':['غازات','gas','هضم'],'غازات':['انتفاخ','gas'],'حمل':['تبويض','فوليك','فيتامين'],'بروستاتا':['prostate','tamsulosin'],'مثانه':['بول','مسالك'],'فطريات':['antifungal','فطري'],'حيوي':['antibiotic','عدوي','بكتيريا'],'التهاب':['nsaid','مضاد للالتهاب'],'الم':['مسكن','pain','analgesic'],'مسكن':['الم','analgesic'],'فيتامين':['vitamin','مكمل'],'حديد':['انيميا','iron','فقر'],'انيميا':['حديد','فقر','iron'],'عضلات':['مرخي','relaxant','شد'],'عظام':['كالسيوم','هشاشه','مفاصل'],'درقيه':['thyroid','levothyroxine','غده'],'غده':['درقيه','thyroid'],'ربو':['صدر','bronch','asthma','تنفس'],'صدر':['ربو','كحه','تنفس'],'تبويض':['clomiphene','خصوبه'],'قلب':['cardio','ذبحه','نبض'],'صرع':['epilep','تشنج'],'تشنج':['صرع','epilep'],'دوخه':['دوار','vertigo'],'دوار':['دوخه','vertigo'],'نقرس':['gout','حمض اليوريك'],'جلد':['derm','طفح','حكه'],'حكه':['حساسيه','جلد']};
var STOP={'عندي':1,'عايز':1,'عاوز':1,'ايه':1,'دوا':1,'ادويه':1,'علاج':1,'لو':1,'في':1,'من':1,'مع':1,'علي':1,'انا':1,'ده':1,'دي':1,'هل':1,'اللي':1,'ازاي':1,'بتاع':1,'كام':1,'for':1,'the':1,'and':1};
function toks(q){return an(q).split(/\s+/).filter(function(t){return t&&!STOP[t]}).map(function(t){return t.replace(/^ال/,'')}).filter(Boolean)}
function hay(o,isB){if(o._h)return o._h;o._h=isB?{n:an(o.n),g:an(o.g),c:an(o.ca+' '+o.ce+' '+(o.fl||[]).join(' ')),u:an(o.u),h:an(o.h+' '+o.p),s:an((o.s||[]).join(' '))}:{n:an(o[0]),g:an(o[1]),c:an(o[3]),u:an(o[2]),h:'',s:''};return o._h}
function score(o,isB,T,or){var H=hay(o,isB),tot=0;for(var i=0;i<T.length;i++){var t0=T[i],A=[t0].concat((SYN[t0]||[]).map(an)),best=0;if(t0.length>3&&t0.charAt(0)==='و'){var t1=t0.slice(1);A.push(t1);(SYN[t1]||[]).forEach(function(x){A.push(an(x))})}A.forEach(function(a,ix){var w=ix?0.6:1;var v=0;if(H.n.indexOf(a)>=0)v=H.n.indexOf(a)===0?15:10;else if(H.g.indexOf(a)>=0)v=7;else if(H.c.indexOf(a)>=0)v=5;else if(H.u.indexOf(a)>=0)v=4;else if(H.s.indexOf(a)>=0)v=2;else if(H.h.indexOf(a)>=0)v=1;if(v*w>best)best=v*w});if(!best){if(or)continue;return 0}tot+=best}return tot}
function items(){var T=toks(q.value),out=build(T,false);if(!out.length&&T.length>1)out=build(T,true);return out}
function build(T,or){var out=[];
if(src!=='old')BR.forEach(function(b){if(cat!=='All'&&b.ca!==cat)return;if(let_!=='All'&&b.l!==let_)return;var sc=T.length?score(b,true,T,or):1;if(!sc)return;out.push({b:b,s:sc})});
if(src!=='book'&&let_==='All')DB.forEach(function(d){if(BY[nz(d[0])])return;if(cat!=='All'&&d[3]!==cat)return;var sc=T.length?score(d,false,T,or):1;if(!sc)return;out.push({o:d,s:sc*0.9})});
if(T.length)out.sort(function(a,b){return b.s-a.s});return out}
function r(){g.innerHTML='';var all=items(),n=0;
all.forEach(function(x){if(n++>=shown)return;var c=el('div','gcard');c.style.cursor='pointer';
if(x.b){var b=x.b;if(b.i){var i=document.createElement('img');i.src=b.i;i.alt=b.n;i.loading='lazy';i.style.cssText='width:100%;height:110px;object-fit:contain;background:#fff;border-radius:10px';c.appendChild(i)}else{var ph=el('div','','💊');ph.style.cssText='height:110px;display:flex;align-items:center;justify-content:center;font-size:2.4rem;background:var(--card);border-radius:10px';c.appendChild(ph)}
c.appendChild(el('small','',b.ca));var bb=el('b','',b.n);bb.style.direction='ltr';c.appendChild(bb);var a=el('p','dnote',b.g);a.style.cssText='direction:ltr;margin:2px 0';c.appendChild(a);c.onclick=function(){openBrand(b)}}
else{var d=x.o,sl=d.length>5;if(sl)c.style.gridColumn='span 2';var i0=document.createElement('img');i0.src=d[4];i0.alt=d[0];i0.loading='lazy';i0.style.cssText=sl?'width:100%;border-radius:10px;background:#fff':'width:100%;height:110px;object-fit:contain;background:#fff;border-radius:10px';c.appendChild(i0);c.appendChild(el('small','',(sl?'ملخص · ':'')+d[3]));var b0=el('b','',d[0]);b0.style.direction='ltr';c.appendChild(b0);if(!sl){var a0=el('p','dnote',d[1]);a0.style.cssText='direction:ltr;margin:2px 0';c.appendChild(a0)}c.onclick=function(){openOld(d)}}
g.appendChild(c)});
if(!all.length)g.appendChild(el('p','sub','مفيش نتيجة. جرّب اسم تاني.'));
more.style.display=all.length>shown?'block':'none';more.textContent='عرض المزيد ('+(all.length-shown)+')';
sub.textContent=(BR.length?BR.length+' دواء بالتفاصيل الكاملة من كتاب روشتة، + ':'')+DB.length+' ملخص وعلامة تجارية بالصور. ابحث بالاسم أو المادة الفعالة أو المشكلة (صداع، ضغط، حموضة...)'}
more.onclick=function(){shown+=60;r()};q.oninput=function(){shown=60;r()};
function ready(list){BR=list;BR.forEach(function(b){String(b.n).split(/\s*[·\/]\s*(?=[A-Za-z])/).forEach(function(x){if(!BY[nz(x)])BY[nz(x)]=b});BY[nz(b.n)]=b;var k=nz(b.g);(BG[k]=BG[k]||[]).push(b)});loaded=true;drawSrc();drawLet();drawSel();r();
var m=/[?&]med=(b\d+)/.exec(location.search);if(m){var t=BR.filter(function(b){return b.id===m[1]})[0];if(t){go('meds');openBrand(t)}}}
drawSrc();drawSel();r();
fetch('data/brands.json').then(function(x){if(!x.ok)throw 0;return x.text()}).then(function(t){try{localStorage.setItem('rs_brands',t)}catch(e){}ready(JSON.parse(t))}).catch(function(){try{var t=localStorage.getItem('rs_brands');if(t)ready(JSON.parse(t))}catch(e){}});
document.querySelector('main').appendChild(p);
if(P.indexOf('meds')<0)P.push('meds');
var t=el('button','tab');t.dataset.p='meds';t.innerHTML='<span>📘</span>دليل الأدوية';t.onclick=function(){go('meds')};
var ref=document.querySelector('.tab[data-p="quiz"]');ref.parentNode.insertBefore(t,ref);
}catch(e){}})();
