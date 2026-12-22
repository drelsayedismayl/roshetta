/* بنك أسئلة الصيدلة (Pharmacy Licensing Practice): أسئلة مكتوبة + حسابات صيدلانية مولّدة + أسئلة من دليل الأدوية. بالإنجليزي، تدريب حر واختبار تجريبي. */
(function(){try{
if(typeof go!=='function')return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function nz(s){return String(s||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]/g,'')}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var KEY='rs_qb',S;function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){S={}}S.seen=S.seen||{};S.wrong=S.wrong||{};S.flag=S.flag||{};S.stats=S.stats||{};S.tot=S.tot||[0,0];S.days=S.days||{}}
function save(){try{var k=Object.keys(S.seen);if(k.length>3000)k.slice(0,k.length-3000).forEach(function(x){delete S.seen[x]});localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}load();
var HAND=[],BR=[],BY={},DERM=null,COS=null;
/* ===== مولّد عشوائي بذرة ===== */
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pick(r,a){return a[Math.floor(r()*a.length)]}
function shuf(r,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function fmt(n){return String(Math.round(n*100)/100)}
function build(id,t,q,c,d,e,r){var seen={},ds=[];d.forEach(function(x){if(x!==c&&!seen[x]){seen[x]=1;ds.push(x)}});if(ds.length<3)return null;var o=shuf(r,[c].concat(ds.slice(0,3)));return{id:id,t:t,q:q,o:o,a:o.indexOf(c),e:e}}
function nums(r,c,cands,unit,min){var out=[],seen={};seen[fmt(c)]=1;cands.forEach(function(x){if(x==null||!isFinite(x)||x<=0||(min&&x<min))return;var k=fmt(x);if(!seen[k]){seen[k]=1;out.push(k+(unit?' '+unit:''))}});return out}
/* ===== حسابات صيدلانية ===== */
var CALC={
 dose:function(r){var W=pick(r,[8,10,12,15,18,20,24,30]),D=pick(r,[15,20,30,40,45,60,90]),f=pick(r,[2,3,4]),c=W*D/f;if(c%1)return null;var lab={2:'every 12 hours',3:'every 8 hours',4:'every 6 hours'}[f];return{q:'A child weighs '+W+' kg. The prescribed dose is '+D+' mg/kg/day divided '+lab+'. How many mg should be given per dose?',c:c+' mg',d:nums(r,c,[W*D,W*D/(f+1),W*D/(f-1||1),c*2],'mg').concat([]),e:'Total daily dose = '+W+' x '+D+' = '+(W*D)+' mg/day. Divided into '+f+' doses = '+c+' mg per dose.'}},
 susp:function(r){var st=pick(r,[125,200,250,400]),k=pick(r,[1,2,3,4]),dose=st*k;var mL=dose/st*5;return{q:'A prescription requires '+dose+' mg of an antibiotic. The suspension strength is '+st+' mg/5 mL. How many mL should be measured?',c:fmt(mL)+' mL',d:nums(r,mL,[dose/st,mL*2,mL/2,dose/(st/5)*0+mL*5],'mL'),e:'Volume = dose / concentration = '+dose+' mg / ('+st+' mg / 5 mL) = '+fmt(mL)+' mL.'}},
 ivrate:function(r){var V=pick(r,[250,500,1000,100,50]),T=pick(r,[1,2,4,5,8,10,12]),c=V/T;if(c%0.5)return null;return{q:'A pharmacist prepares '+V+' mL of IV fluid to be infused over '+T+' hour'+(T>1?'s':'')+'. What is the infusion rate in mL/hour?',c:fmt(c)+' mL/hour',d:nums(r,c,[V*T,c*2,c/2,V/(T*60)],'mL/hour'),e:'Rate = volume / time = '+V+' mL / '+T+' h = '+fmt(c)+' mL/hour.'}},
 drip:function(r){var V=pick(r,[250,500,1000]),T=pick(r,[2,4,5,6,8]),DF=pick(r,[10,15,20,60]),c=V*DF/(T*60);if(c%1)return null;return{q:'An IV of '+V+' mL must be infused over '+T+' hours using a set that delivers '+DF+' drops/mL. What is the drip rate in drops per minute?',c:c+' drops/min',d:nums(r,c,[V*DF/T,c*2,c/2,V/(T*60)*DF*2],'drops/min'),e:'Drops/min = (volume x drop factor) / time in minutes = ('+V+' x '+DF+') / ('+T+' x 60) = '+c+'.'}},
 pct:function(r){var V=pick(r,[100,250,500,1000]),p=pick(r,[0.9,2,5,10,20]),c=V*p/100;return{q:'How many grams of the active ingredient are in '+V+' mL of a '+p+'% w/v solution?',c:fmt(c)+' g',d:nums(r,c,[c*10,c/10,c*100,V/p],'g'),e:'A '+p+'% w/v solution has '+p+' g per 100 mL, so '+V+' mL contains '+V+' x '+p+' / 100 = '+fmt(c)+' g.'}},
 pctmg:function(r){var p=pick(r,[0.5,1,2,5,10]),c=p*10;return{q:'A '+p+'% w/v solution contains how many mg of drug per mL?',c:fmt(c)+' mg/mL',d:nums(r,c,[p,p/10,p*100,p*1000],'mg/mL'),e:p+'% w/v = '+p+' g/100 mL = '+fmt(c)+' mg/mL.'}},
 ratio:function(r){var X=pick(r,[1000,2000,5000,10000]),c=1000/X;return{q:'Epinephrine is available as a 1:'+X+' solution (w/v). How many mg of epinephrine are in 1 mL?',c:fmt(c)+' mg',d:nums(r,c,[c*10,c/10,X/1000,c*100],'mg'),e:'1:'+X+' means 1 g in '+X+' mL, so 1000 mg / '+X+' mL = '+fmt(c)+' mg/mL.'}},
 crcl:function(r){var age=pick(r,[45,50,55,60,65,70,75,80,85]),wt=pick(r,[50,55,60,65,70,75,80,90,95]),scr=pick(r,[0.8,1,1.2,1.5,2,2.5]),f=r()<0.5,c=(140-age)*wt/(72*scr)*(f?0.85:1);c=Math.round(c);var ds=[Math.round((140-age)*wt/(72*scr)*(f?1:0.85)),Math.round((140-age)*wt/(70*scr)*(f?0.85:1)),Math.round((140-age)*wt/scr/72*2*(f?0.85:1)),Math.round((age)*wt/(72*scr))];return{q:'Estimate the creatinine clearance (Cockcroft-Gault) for a '+age+'-year-old '+(f?'female':'male')+' weighing '+wt+' kg with a serum creatinine of '+scr+' mg/dL.',c:c+' mL/min',d:nums(r,c,ds,'mL/min').map(function(x){return x}),e:'CrCl = (140 - age) x weight / (72 x SCr)'+(f?' x 0.85 for females':'')+' = '+c+' mL/min.'}},
 halflife:function(r){var t=pick(r,[2,4,6,8,12]),k=pick(r,[2,3,4,5]),c=100/Math.pow(2,k);return{q:'A drug has an elimination half-life of '+t+' hours. What percentage of the dose remains in the body after '+(t*k)+' hours (assuming first-order elimination and no further dosing)?',c:fmt(c)+'%',d:nums(r,c,[100/k,100/(2*k),50/k,c*2],'%').map(function(x){return x.replace(' %','%')}),e:(t*k)+' h = '+k+' half-lives, so remaining = 100% / 2^'+k+' = '+fmt(c)+'%.'}},
 dilute:function(r){var C1=pick(r,[50,70,80,90,95]),C2=pick(r,[10,20,25,30,40]),V2=pick(r,[100,200,250,400,500,1000]),V1=C2*V2/C1;if(Math.round(V1*10)/10!==V1&&Math.abs(V1*10-Math.round(V1*10))>1e-6)return null;return{q:'How many mL of a '+C1+'% solution are required to prepare '+V2+' mL of a '+C2+'% solution?',c:fmt(V1)+' mL',d:nums(r,V1,[C1*V2/C2,V2-V1,V2*C2/100,V2/2],'mL'),e:'C1 x V1 = C2 x V2, so V1 = '+C2+' x '+V2+' / '+C1+' = '+fmt(V1)+' mL.'}},
 bmi:function(r){var h=pick(r,[1.55,1.6,1.65,1.7,1.75,1.8]),w=pick(r,[48,55,62,70,78,85,95,105]),c=Math.round(w/(h*h)*10)/10;return{q:'What is the BMI of a patient who weighs '+w+' kg and is '+h+' m tall?',c:c+' kg/m2',d:nums(r,c,[Math.round(w/h*10)/10,Math.round(w*h*10)/10,Math.round(w/(h*h*100)*100)/100,Math.round(w/(h*h)*10)/10+5],'kg/m2'),e:'BMI = weight (kg) / height (m)^2 = '+w+' / '+fmt(h*h)+' = '+c+' kg/m2.'}},
 temp:function(r){var C=pick(r,[0,5,10,15,20,25,30,35,40]),c=C*9/5+32;return{q:'Convert '+C+' degrees Celsius to degrees Fahrenheit.',c:fmt(c)+' F',d:nums(r,c,[C*9/5,C*1.8-32,(C+32)*5/9,C+32],'F'),e:'F = C x 9/5 + 32 = '+fmt(c)+'.'}},
 days:function(r){var f=pick(r,[1,2,3,4]),n=f*pick(r,[10,14,15,20,30]),lab={1:'once daily',2:'twice daily',3:'three times daily',4:'four times daily'}[f],c=n/f;return{q:'A prescription reads: "1 tablet '+lab+'", quantity '+n+' tablets. How many days will the supply last?',c:c+' days',d:nums(r,c,[n*f,n/(f+1),n-f,n/2],'days'),e:'Days supply = quantity / tablets per day = '+n+' / '+f+' = '+c+' days.'}},
 load:function(r){var Vd=pick(r,[0.5,0.6,1,2,4]),w=pick(r,[50,60,70,80]),Cp=pick(r,[2,5,10,15,20]),c=Vd*w*Cp;return{q:'A drug has a volume of distribution of '+Vd+' L/kg. What loading dose (mg) is needed to achieve a target plasma concentration of '+Cp+' mg/L in a '+w+' kg patient (bioavailability 100%)?',c:fmt(c)+' mg',d:nums(r,c,[Vd*Cp,w*Cp,Vd*w,c/2],'mg'),e:'Loading dose = Vd x weight x target concentration = '+Vd+' x '+w+' x '+Cp+' = '+fmt(c)+' mg.'}},
 mcg:function(r){var d=pick(r,[0.125,0.25,0.5,1,2]),tab=pick(r,[62.5,125,250,500]),c=d*1000/tab;if(c%0.5||c<1)return null;return{q:'A patient needs '+d+' mg of a drug. The available tablets contain '+tab+' mcg each. How many tablets are needed?',c:fmt(c)+' tablets',d:nums(r,c,[c*1000,c/1000,c*2,c/2],'tablets'),e:d+' mg = '+(d*1000)+' mcg. Tablets = '+(d*1000)+' / '+tab+' = '+fmt(c)+'.'}}
};
var CK=Object.keys(CALC);
function genCalc(seed){var r=rng(seed),keys=shuf(r,CK);for(var i=0;i<keys.length;i++){for(var t=0;t<6;t++){var rr=rng(seed*31+i*7+t),o=CALC[keys[i]](rr);if(!o)continue;var q=build('C:'+keys[i]+':'+seed,'Calculations',o.q,o.c,o.d,o.e,rr);if(q)return q}}return null}
/* ===== أسئلة من دليل الأدوية ===== */
function genBrand(seed,ft,easy){if(BR.length<30)return null;var r=rng(seed),type=ft||pick(r,[1,1,2,3,4]);
 for(var tr=0;tr<30;tr++){var b=pick(r,BR);if(!b.g||b.g.length>46||(b.g.match(/\+/g)||[]).length>1)continue;
  if(type===1){var pool=BR.filter(function(x){return (easy?x.ca!==b.ca:x.ca===b.ca)&&nz(x.g)!==nz(b.g)&&x.g.length<=46&&nz(x.g).slice(0,6)!==nz(b.g).slice(0,6)});if(pool.length<3)pool=BR.filter(function(x){return nz(x.g)!==nz(b.g)&&x.g.length<=46&&nz(x.g).slice(0,6)!==nz(b.g).slice(0,6)});var ds=shuf(r,pool).slice(0,3).map(function(x){return x.g});var q=build('B1:'+b.id,'Brands & Drug Classes','Which active ingredient is found in the brand "'+b.n.split(' · ')[0]+'"?',b.g,ds,b.n+' contains '+b.g+' ('+b.ce+').',r);if(q)return q}
  if(type===2&&b.ce){var pool2=BR.filter(function(x){return x.ca!==b.ca&&x.ce&&nz(x.ce)!==nz(b.ce)&&x.ce.length<70});var cs={},ds2=[];shuf(r,pool2).forEach(function(x){if(!cs[nz(x.ce)]&&ds2.length<3){cs[nz(x.ce)]=1;ds2.push(x.ce)}});var q2=build('B2:'+b.id,'Brands & Drug Classes','To which pharmacological class or group does '+b.g+' belong?',b.ce,ds2,b.g+' is classified as: '+b.ce+'.',r);if(q2&&b.ce.length<70)return q2}
  if(type===3&&b.ce&&b.ce.length<70){var pool3=BR.filter(function(x){return x.ca!==b.ca&&nz(x.ce)!==nz(b.ce)&&x.g.length<=46&&nz(x.g)!==nz(b.g)});var gs={},ds3=[];shuf(r,pool3).forEach(function(x){if(!gs[nz(x.g)]&&ds3.length<3){gs[nz(x.g)]=1;ds3.push(x.g)}});var q3=build('B3:'+b.id,'Brands & Drug Classes','Which of the following drugs is classified as: '+b.ce+'?',b.g,ds3,b.g+' is classified as '+b.ce+'.',r);if(q3)return q3}
  if(type===4&&b.s&&b.s.length){var same=b.s.filter(function(n){var t=BY[nz(n)];return t&&nz(t.g)===nz(b.g)});if(!same.length)continue;var c=pick(r,same);var pool4=BR.filter(function(x){return nz(x.g)!==nz(b.g)});var ds4=shuf(r,pool4).slice(0,3).map(function(x){return x.n.split(' · ')[0]});var q4=build('B4:'+b.id+':'+nz(c).slice(0,8),'Brands & Drug Classes','Which brand contains the same active ingredient as "'+b.n.split(' · ')[0]+'" ('+b.g+')?',c,ds4,c+' and '+b.n+' both contain '+b.g+'.',r);if(q4)return q4}
 }return null}
/* ===== أسئلة مكتوبة ===== */
function handQ(row,seed){var r=rng(seed);var o=shuf(r,[row[3]].concat(row[4]));return{id:row[0],t:row[1],q:row[2],o:o,a:o.indexOf(row[3]),e:row[5]}}

var CL={temp:1,days:1,pctmg:1,ratio:1,mcg:1,pct:1,dose:2,susp:2,ivrate:2,bmi:2,halflife:2,drip:3,crcl:3,dilute:3,load:3};
function genCalcL(seed,lv){var r=rng(seed),keys=shuf(r,CK.filter(function(k){return !lv||CL[k]===lv}));if(!keys.length)keys=shuf(r,CK);for(var i=0;i<keys.length;i++){for(var t=0;t<6;t++){var rr=rng(seed*31+i*7+t),o=CALC[keys[i]](rr);if(!o)continue;var q=build('C:'+keys[i]+':'+seed,'Calculations',o.q,o.c,o.d,o.e,rr);if(q){q.lv=CL[keys[i]];return q}}}return null}
var DIFFH={'Counselling & OTC':1,'Practice & Ethics':1,'Pharmaceutics':2,'Pharmacology':2,'Antimicrobials':2,'Therapeutics':2,'Interactions':3,'Pharmacokinetics':3};
function handLv(r){var l=DIFFH[r[1]]||2;if(r[1]==='Pharmacology'&&r[2].length<80)l=1;if(r[1]==='Antimicrobials'&&r[2].length>110)l=3;if(r[1]==='Therapeutics'&&r[2].length>110)l=3;return l}
function handQL(row,seed){var q=handQ(row,seed);q.lv=handLv(row);return q}
function mkAr(id,t,q,c,d,e,r,lv){var o=build(id,t,q,c,d,e,r);if(o){o.ar=1;o.lv=lv}return o}
function uniq(a){var s={},o=[];a.forEach(function(x){var k=an(x);if(x&&!s[k]){s[k]=1;o.push(x)}});return o}
function an(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')}
function rows(D){var o=[];D.d.forEach(function(d){d.t.forEach(function(g){g.r.forEach(function(x){if(/^[A-Za-z]/.test(x[0])&&x[1])o.push({d:d,b:x[0],a:x[1]})})})});return o}
/* ===== أسئلة الجلدية (من كتاب الأمراض الجلدية) ===== */
var GD={
 d1:function(seed,lv){var r=rng(seed),d=pick(r,DERM.d);if(!d.w||d.w.length<30)return null;var toks=an(d.a).split(' ').filter(function(t){return t.length>=4}).map(function(t){return t.replace(/^ال/,'')});var w=an(d.w);for(var i=0;i<toks.length;i++)if(w.indexOf(toks[i])>=0)return null;var pool=DERM.d.filter(function(x){return x.id!==d.id&&(lv>1?x.ch===d.ch:true)});return mkAr('DQ1:'+d.id,'الأمراض الجلدية','المرض اللي ده وصفه اسمه إيه؟\n«'+d.w+'»',d.a,shuf(r,pool).slice(0,6).map(function(x){return x.a}),d.a+' ('+d.e+'): '+d.w,r,lv)},
 d2:function(seed,lv){var r=rng(seed),d=pick(r,DERM.d);var pool=DERM.d.filter(function(x){return x.id!==d.id&&(lv>1?x.ch===d.ch:true)});return mkAr('DQ2:'+d.id,'الأمراض الجلدية','الاسم الإنجليزي لمرض «'+d.a+'»؟',d.e,shuf(r,pool).slice(0,6).map(function(x){return x.e}),d.a+' = '+d.e+'.',r,lv)},
 d6:function(seed,lv){var r=rng(seed),d=pick(r,DERM.d),c=DERM.ch[d.ch][0];return mkAr('DQ6:'+d.id,'الأمراض الجلدية','مرض «'+d.a+'» ('+d.e+') بيتصنف تحت أنهي فصل؟',c,shuf(r,DERM.ch.map(function(x){return x[0]}).filter(function(x){return x!==c})).slice(0,3),d.a+' بيتصنف تحت: '+c+'.',r,lv)},
 d3:function(seed,lv){var r=rng(seed),R=rows(DERM),x=pick(r,R);var pool=R.filter(function(y){return nz(y.a)!==nz(x.a)&&(lv>2?y.d.ch===x.d.ch:true)});return mkAr('DQ3:'+x.d.id+':'+nz(x.b),'الأمراض الجلدية — الأدوية','المادة الفعالة في دوا «'+x.b+'» (المذكور في '+x.d.a+')؟',x.a,uniq(shuf(r,pool).map(function(y){return y.a})).slice(0,6),x.b+' = '+x.a+'.',r,lv)},
 d4:function(seed,lv){var r=rng(seed),d=pick(r,DERM.d),mine=[];d.t.forEach(function(g){g.r.forEach(function(x){if(/^[A-Za-z]/.test(x[0]))mine.push(x[0])})});if(!mine.length)return null;var c=pick(r,mine),R=rows(DERM).filter(function(y){return mine.indexOf(y.b)<0&&nz(y.b)!==nz(c)&&y.d.ch!==d.ch});return mkAr('DQ4:'+d.id+':'+nz(c),'الأمراض الجلدية — الأدوية','حسب كتاب روشتة، أنهي دوا من دول مذكور ضمن علاج «'+d.a+'»؟',c,uniq(shuf(r,R).map(function(y){return y.b})).slice(0,6),c+' من أدوية '+d.a+' في الكتاب.',r,lv)}};
var LD={1:['d1','d2','d6'],2:['d1','d2','d3','d4'],3:['d1','d3','d4']};
/* ===== أسئلة منتجات البشرة ===== */
function bn(b){return b[0]+(b[1]?' ('+b[1]+')':'')}
var GC={
 c1:function(seed,lv){var r=rng(seed),p=pick(r,COS.p),b=COS.b[p.b];return mkAr('CQ1:'+p.id,'منتجات البشرة','منتج «'+p.n+'» تابع لأنهي براند؟',bn(b),shuf(r,COS.b.filter(function(x,i){return i!==p.b}).map(bn)).slice(0,3),p.n+' من '+bn(b)+'.',r,lv)},
 c2:function(seed,lv){var r=rng(seed),p=pick(r,COS.p);if(!p.d||COS.p.filter(function(x){return x.d===p.d}).length>1)return null;var pool=COS.p.filter(function(x){return x.id!==p.id&&(lv>2?x.b===p.b:x.b!==p.b)});return mkAr('CQ2:'+p.id,'منتجات البشرة','الوصف ده لأنهي منتج؟\n«'+p.d+'»',p.n,uniq(shuf(r,pool).map(function(x){return x.n})).slice(0,6),p.n+' ('+bn(COS.b[p.b])+'): '+p.d,r,lv)},
 c3:function(seed,lv){var r=rng(seed),p=pick(r,COS.p.filter(function(x){return x.i}));if(!p)return null;var c=pick(r,p.i.split(', ')),low=an(p.i),pool=[];COS.p.forEach(function(x){if(x.i&&x.id!==p.id&&(lv>2?x.b===p.b:true))x.i.split(', ').forEach(function(g){if(low.indexOf(an(g))<0)pool.push(g)})});return mkAr('CQ3:'+p.id,'منتجات البشرة','أي مكوّن من دول موجود في «'+p.n+'»؟',c,uniq(shuf(r,pool)).slice(0,6),p.n+' فيه: '+p.i+'.',r,lv)},
 c4:function(seed,lv){var r=rng(seed),p=pick(r,COS.p.filter(function(x){return x.f}));if(!p)return null;return mkAr('CQ4:'+p.id,'منتجات البشرة','معامل الحماية (SPF) لمنتج «'+p.n+'»؟',p.f,shuf(r,uniq(COS.p.map(function(x){return x.f}).filter(function(x){return x&&x!==p.f}))).slice(0,3),p.n+': '+p.f+'.',r,lv)},
 c6:function(seed,lv){var r=rng(seed),p=pick(r,COS.p.filter(function(x){return x.i}));if(!p)return null;var ing=pick(r,p.i.split(', ')),key=an(ing),have=COS.p.filter(function(x){return x.i&&an(x.i).indexOf(key)>=0});if(have.length>6||have.length<1)return null;var pool=COS.p.filter(function(x){return x.i&&an(x.i).indexOf(key)<0&&(lv>2?x.b===p.b:true)});return mkAr('CQ6:'+p.id+':'+nz(ing).slice(0,8),'منتجات البشرة','أنهي منتج من دول بيحتوي على «'+ing+'»؟',p.n,uniq(shuf(r,pool).map(function(x){return x.n})).slice(0,6),p.n+' فيه '+ing+'.',r,lv)}};
var LC={1:['c1','c2'],2:['c2','c3','c4'],3:['c3','c6','c2']};
var TILES=[['derm','🩺','الأمراض الجلدية','أسئلة من دليل الأمراض الجلدية'],['cosmo','🧴','منتجات البشرة (كوزمو)','براندات ومنتجات ومكونات'],['drugs','💊','الأدوية','علم الأدوية والعلاج والتداخلات (English)'],['brands','🏷️','الأسماء التجارية','اسم تجاري ← مادة فعالة'],['actives','🧪','المواد الفعالة والتصنيفات','مادة فعالة ← مجموعة دوائية'],['calc','🧮','حسابات صيدلانية','جرعات وتخفيف ومحاليل'],['mix','🎲','مختلط','من كل المحاور']];
var SEQ=Date.now()%1000003;
function gen(topic,lv,seed){var r=rng(seed);
 if(topic==='derm'){if(!DERM)return null;return GD[pick(r,LD[lv])](seed,lv)}
 if(topic==='cosmo'){if(!COS)return null;return GC[pick(r,LC[lv])](seed,lv)}
 if(topic==='calc')return genCalcL(seed,lv);
 if(topic==='brands'){if(BR.length<30)return null;var q=lv===1?genBrand(seed,1,true):(lv===2?genBrand(seed,1,false):genBrand(seed,4,false));if(q)q.lv=lv;return q}
 if(topic==='actives'){if(BR.length<30)return null;var q2=lv===1?genBrand(seed,2,false):(lv===2?genBrand(seed,pick(r,[2,3]),false):genBrand(seed,3,false));if(q2)q2.lv=lv;return q2}
 if(topic==='drugs'){var pool=HAND.filter(function(h){return handLv(h)===lv}),fresh=pool.filter(function(h){return !S.seen[h[0]]});if(!fresh.length){pool.forEach(function(h){delete S.seen[h[0]]});fresh=pool}if(!fresh.length){fresh=HAND.filter(function(h){return !S.seen[h[0]]});if(!fresh.length)fresh=HAND}return fresh.length?handQL(fresh[seed%fresh.length],seed):null}
 return null}
function nextQ(topic,lv,avoid){var tries=0;
 if(topic==='mistakes'||topic==='flag'){var m=topic==='mistakes'?S.wrong:S.flag,ids=Object.keys(m).filter(function(i){return !(avoid&&avoid[i])});if(!ids.length)return null;SEQ=(SEQ*48271+12345)%2147483647;return JSON.parse(JSON.stringify(m[ids[SEQ%ids.length]]))}
 while(tries++<60){SEQ=(SEQ*48271+12345)%2147483647;var seed=SEQ,r=rng(seed),t=topic;
  if(topic==='mix'){var x=r();t=x<0.3?'drugs':(x<0.45?'derm':(x<0.6?'cosmo':(x<0.75?'brands':(x<0.88?'actives':'calc'))))}
  var l=lv||(function(){var y=r();return y<0.34?1:(y<0.67?2:3)})();
  var q=gen(t,l,seed);if(q&&!(avoid&&avoid[q.id])){if(!q.lv)q.lv=l;return q}}
 return null}
var p=el('section','panel');p.id='p-qbank';var w=el('div','in');w.style.justifyContent='flex-start';p.appendChild(w);
var box=el('div');w.appendChild(box);
var ST={topic:null,lv:0,n:7,cur:null,idx:0,right:0,list:[],log:[],answered:false};
function btn(txt,cls,fn){var b=el('button',cls||'btn p',txt);b.onclick=fn;return b}
function toast(t){var d=el('div','',t);d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:95;background:#103a50;color:#fff;padding:10px 16px;border-radius:12px;font-size:.9rem;direction:rtl;max-width:90%;text-align:center';document.body.appendChild(d);setTimeout(function(){d.remove()},3200)}
function pct(a){return a[1]?Math.round(a[0]*100/a[1]):0}
var LVN={0:'مختلط',1:'سهل',2:'متوسط',3:'صعب'};
function home(){box.innerHTML='';ST.cur=null;ST.topic=null;
 box.appendChild(el('h2','','اختبر نفسك'));
 box.appendChild(el('p','sub','اختار المحور، وبعدين المستوى، وهتاخد 7 أسئلة في كل جولة. تقدر تعيد جولات من غير ما الأسئلة تخلص (فيه حسابات وأسئلة بتتولّد بأرقام جديدة كل مرة).'));
 var done=S.days[today()]||0,st=el('div');st.style.cssText='display:flex;gap:8px;margin:8px 0 12px;direction:rtl';
 [['النهارده',done],['إجمالي المحلول',S.tot[1]],['نسبة الصح',pct(S.tot)+'%']].forEach(function(x){var c=el('div');c.style.cssText='flex:1;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;text-align:center';var n=el('b','',String(x[1]));n.style.cssText='display:block;font-size:1.2rem;color:var(--brand)';c.appendChild(n);c.appendChild(el('small','',x[0]));st.appendChild(c)});box.appendChild(st);
 var g=el('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px';
 TILES.forEach(function(t){var c=el('button','');c.style.cssText='text-align:center;padding:14px 8px;border:1.5px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer';var ic=el('div','',t[1]);ic.style.cssText='font-size:1.8rem';c.appendChild(ic);var b=el('b','',t[2]);b.style.cssText='display:block;margin:4px 0 2px';c.appendChild(b);var s=el('small','',t[3]);s.style.cssText='color:var(--mute);line-height:1.5;display:block';c.appendChild(s);c.onclick=function(){ST.topic=t[0];level()};g.appendChild(c)});box.appendChild(g);
 var wr=Object.keys(S.wrong).length,fl=Object.keys(S.flag).length,ex=el('div');ex.style.cssText='display:flex;gap:8px;margin-top:12px';
 ex.appendChild(btn('أخطائي ('+wr+')','btn o',function(){ST.topic='mistakes';start()}));ex.appendChild(btn('المميّزة ★ ('+fl+')','btn o',function(){ST.topic='flag';start()}));box.appendChild(ex)}
function level(){box.innerHTML='';var tt=TILES.filter(function(t){return t[0]===ST.topic})[0];
 var bk=btn('← رجوع','mode',home);bk.style.marginBottom='8px';box.appendChild(bk);
 box.appendChild(el('h2','',tt[1]+' '+tt[2]));box.appendChild(el('p','sub','اختار مستوى الصعوبة'));
 var info={1:'أسئلة مباشرة على المعلومات الأساسية',2:'أسئلة محتاجة تفكير وتركيز',3:'أسئلة صعبة بخيارات متقاربة'};
 [[1,'سهل 🟢'],[2,'متوسط 🟡'],[3,'صعب 🔴'],[0,'مختلط 🎲']].forEach(function(x){var b=el('button','');b.style.cssText='display:block;width:100%;text-align:right;padding:14px 16px;margin:8px 0;border:1.5px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer';var h=el('b','',x[1]);h.style.fontSize='1.05rem';b.appendChild(h);var s=el('div','',x[0]?info[x[0]]:'من كل المستويات');s.style.cssText='color:var(--mute);font-size:.85rem;margin-top:2px';b.appendChild(s);b.onclick=function(){ST.lv=x[0];start()};box.appendChild(b)})}
function start(){ST.idx=0;ST.right=0;ST.log=[];ST.list=[];var avoid={};
 for(var i=0;i<ST.n;i++){var q=nextQ(ST.topic,ST.lv,avoid);if(!q)break;avoid[q.id]=1;ST.list.push(q)}
 if(!ST.list.length){toast(ST.topic==='mistakes'?'مفيش أخطاء محفوظة لسه 👍':(ST.topic==='flag'?'مفيش أسئلة مميّزة لسه':'البيانات لسه بتتحمّل، جرّب بعد ثانيتين'));if(ST.topic==='mistakes'||ST.topic==='flag')home();else level();return}
 show()}
function record(q,ch){var ok=ch===q.a;ST.log.push({q:q,ch:ch,ok:ok});if(ok)ST.right++;
 var tp=q.t;S.stats[tp]=S.stats[tp]||[0,0];S.stats[tp][1]++;S.tot[1]++;if(ok){S.stats[tp][0]++;S.tot[0]++}
 S.days[today()]=(S.days[today()]||0)+1;if(q.id.charAt(0)==='H')S.seen[q.id]=1;
 if(ok){if(ST.topic==='mistakes'&&S.wrong[q.id])delete S.wrong[q.id]}else{var ks=Object.keys(S.wrong);if(ks.length>=250)delete S.wrong[ks[0]];S.wrong[q.id]=q}
 save();if(window.RStreak&&RStreak.did)try{RStreak.did('qbank')}catch(e){}}
function show(){box.innerHTML='';var q=ST.list[ST.idx];ST.answered=false;ST.cur=q;var rtl=!!q.ar;
 var hd=el('div');hd.style.cssText='display:flex;align-items:center;gap:8px;margin-bottom:10px;direction:rtl';
 hd.appendChild(btn('✕','mode',function(){if(ST.log.length)finish();else home()}));
 var pr=el('b','','سؤال '+(ST.idx+1)+' من '+ST.list.length);pr.style.cssText='flex:1;text-align:center';hd.appendChild(pr);
 var lvb=el('span','',LVN[q.lv||ST.lv||2]);lvb.style.cssText='font-size:.78rem;padding:2px 9px;border-radius:99px;border:1px solid var(--line);color:var(--mute)';hd.appendChild(lvb);
 var fl=btn(S.flag[q.id]?'★':'☆','mode',function(){if(S.flag[q.id]){delete S.flag[q.id];fl.textContent='☆'}else{S.flag[q.id]=q;fl.textContent='★'}save()});fl.setAttribute('aria-label','تمييز السؤال');hd.appendChild(fl);box.appendChild(hd);
 var bar=el('div');bar.style.cssText='height:5px;background:var(--line);border-radius:9px;overflow:hidden;margin-bottom:12px';var bi=el('div');bi.style.cssText='height:100%;background:var(--brand);width:'+Math.round(ST.idx*100/ST.list.length)+'%';bar.appendChild(bi);box.appendChild(bar);
 var dir=rtl?'rtl':'ltr',al=rtl?'right':'left';
 var tg=el('small','',q.t);tg.style.cssText='color:var(--brand);font-weight:700;display:block;direction:'+dir+';text-align:'+al;box.appendChild(tg);
 var qq=el('div','',q.q);qq.style.cssText='direction:'+dir+';text-align:'+al+';font-weight:700;font-size:1.05rem;line-height:1.7;margin:6px 0 12px;white-space:pre-line';box.appendChild(qq);
 var ob=el('div');ob.style.cssText='display:flex;flex-direction:column;gap:9px;direction:'+dir;var opts=[];
 q.o.forEach(function(t,i){var b=el('button','',(rtl?['أ','ب','ج','د'][i]:String.fromCharCode(65+i))+'.  '+t);b.style.cssText='text-align:'+al+';padding:12px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;line-height:1.6;cursor:pointer';b.onclick=function(){pickA(i)};opts.push(b);ob.appendChild(b)});box.appendChild(ob);
 var fb=el('div');box.appendChild(fb);
 function pickA(i){if(ST.answered)return;ST.answered=true;record(q,i);
  opts.forEach(function(b,j){b.disabled=true;if(j===q.a){b.style.borderColor='#2ec4b0';b.style.background='rgba(46,196,176,.18)'}else if(j===i){b.style.borderColor='#e5604f';b.style.background='rgba(229,96,79,.14)'}});
  var ex=el('div');ex.style.cssText='margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);direction:'+dir+';text-align:'+al+';line-height:1.8';
  var vt=el('b','',i===q.a?(rtl?'✓ إجابة صح':'✓ Correct'):(rtl?'✗ غلط. الإجابة الصح: '+opts[q.a].textContent.slice(0,1):'✗ Incorrect. Correct answer: '+String.fromCharCode(65+q.a)));vt.style.color=i===q.a?'#2ec4b0':'#e5604f';ex.appendChild(vt);ex.appendChild(el('div','',q.e));fb.appendChild(ex);
  var last=ST.idx+1>=ST.list.length;var nx=btn(last?'شوف النتيجة':'السؤال التالي ▶','btn p',function(){if(last)finish();else{ST.idx++;show()}});nx.style.cssText='width:100%;margin-top:12px';fb.appendChild(nx);
  var rp=btn('بلّغ عن خطأ في السؤال','btn o',function(){var t='Roshetta quiz report | ID: '+q.id+' | '+q.q;try{navigator.clipboard.writeText(t)}catch(e){}toast('اتنسخ رقم السؤال. ابعته لنا على Telegram');var lk=(window.C&&C.LINKS&&C.LINKS.tg)||'https://t.me/pharmacology_with_Elsayed';window.open(lk,'_blank')});rp.style.cssText='margin-top:8px;font-size:.8rem;padding:6px 12px';fb.appendChild(rp)}}
function finish(){box.innerHTML='';var n=ST.log.length,r=ST.right,pc=n?Math.round(r*100/n):0;
 box.appendChild(el('h2','','نتيجة الجولة'));
 var sc=el('div');sc.style.cssText='text-align:center;margin:10px 0;padding:18px;background:var(--card);border:1px solid var(--line);border-radius:18px';var big=el('div','',r+' / '+n);big.style.cssText='font-size:2.6rem;font-weight:800;color:'+(pc>=70?'#2ec4b0':(pc>=50?'#e5a032':'#e5604f'));sc.appendChild(big);sc.appendChild(el('div','',pc+'% إجابات صح'+(pc>=85?' 🔥':'')));box.appendChild(sc);
 var wr=ST.log.filter(function(l){return !l.ok});
 if(wr.length){var h=el('h3','','راجع أخطاءك ('+wr.length+')');h.style.margin='14px 0 6px';box.appendChild(h);wr.forEach(function(l){var rtl=!!l.q.ar,c=el('div');c.style.cssText='direction:'+(rtl?'rtl':'ltr')+';text-align:'+(rtl?'right':'left')+';margin:8px 0;padding:11px 13px;background:var(--card);border:1px solid var(--line);border-radius:14px;line-height:1.7;white-space:pre-line';c.appendChild(el('b','',l.q.q));var ya=el('div','',(rtl?'إجابتك: ':'Your answer: ')+(l.ch==null?'-':l.q.o[l.ch]));ya.style.color='#e5604f';c.appendChild(ya);var ca=el('div','',(rtl?'الصح: ':'Correct: ')+l.q.o[l.q.a]);ca.style.color='#2ec4b0';c.appendChild(ca);var ex=el('div','',l.q.e);ex.style.cssText='font-size:.88rem;opacity:.9;margin-top:4px';c.appendChild(ex);box.appendChild(c)})}
 var ac=el('div');ac.style.cssText='display:flex;gap:8px;margin-top:14px;flex-wrap:wrap';
 ac.appendChild(btn('جولة جديدة ▶','btn p',function(){start()}));ac.appendChild(btn('غيّر المحور','btn o',home));
 if(navigator.share)ac.appendChild(btn('شارك النتيجة','btn o',function(){try{navigator.share({title:'روشتة',text:'جبت '+r+' من '+n+' في «اختبر نفسك» على تطبيق روشتة',url:location.origin+location.pathname})}catch(e){}}));
 box.appendChild(ac);save()}
document.querySelector('main').appendChild(p);if(P.indexOf('qbank')<0)P.push('qbank');
var t=el('button','tab');t.dataset.p='qbank';t.innerHTML='<span>📝</span>اختبر نفسك';t.onclick=function(){go('qbank');if(!ST.cur)home()};
var old=document.querySelector('.tab[data-p="quiz"]');if(old){old.parentNode.insertBefore(t,old);old.style.display='none'}
var _go=window.go;window.go=function(id){if(id==='quiz'){_go('qbank');if(!ST.cur)home();return}return _go(id)};
window.__qb={CALC:CALC,build:build,rng:rng,genCalcL:genCalcL,genBrand:genBrand,nextQ:nextQ,gen:gen,hand:function(){return HAND},GD:GD,GC:GC};
home();
function jl(url,key,fn){fetch(url).then(function(x){if(!x.ok)throw 0;return x.text()}).then(function(tx){try{localStorage.setItem(key,tx)}catch(e){}fn(JSON.parse(tx))}).catch(function(){try{var tx=localStorage.getItem(key);if(tx)fn(JSON.parse(tx))}catch(e){}})}
jl('data/qbank.json','rs_qbank',function(a){HAND=a});
jl('data/brands.json','rs_brands',function(a){BR=a;BR.forEach(function(b){String(b.n).split(/\s*[·\/]\s*(?=[A-Za-z])/).forEach(function(x){if(!BY[nz(x)])BY[nz(x)]=b});BY[nz(b.n)]=b})});
jl('data/derm.json','rs_derm',function(a){DERM=a});
jl('data/cosmo.json','rs_cosmo',function(a){COS=a});
}catch(e){}})();
