// يبعت إشعار لكل الأجهزة المسجلة. بيتشغل من GitHub Actions.
// الساعات الزوجية: نصيحة دوائية. الساعات الفردية: «دواء اليوم» من كتاب روشتة (بيفتح صفحة الدوا لما يضغط عليه).
const admin=require('firebase-admin'),fs=require('fs');
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
(async()=>{
const SITE=process.env.SITE_URL;
const C=JSON.parse(fs.readFileSync('content.json','utf8'));
let BR=[];try{BR=JSON.parse(fs.readFileSync('brands.json','utf8'))}catch(e){console.log('no brands.json, using old drug list')}
const h=Math.floor(Date.now()/36e5);let title,body,image,link=SITE;
if(h%2===0){const t=C.TIPS[Math.floor(h/2)%C.TIPS.length];title='💊 معلومة دوائية: '+t[0];body=t[1]}
else if(BR.length){
  // ترتيب متفرّق (607 عدد أولي، فالقفزة 37 بتعدّي على كل الأدوية قبل ما تكرر)
  const b=BR[(Math.floor(h/2)*37)%BR.length];
  title='💊 دواء اليوم: '+b.n;body=(b.g?b.g+' — ':'')+(b.u||b.ca);link=SITE+'?med='+b.id;
  if(b.i)image=SITE+b.i;
}else{const d=C.DB[Math.floor(h/2)%C.DB.length];title='💊 '+d[0];body=d[1]+': '+d[2];if(d[4])image=SITE+d[4]}
const db=admin.firestore(),snap=await db.collection('tokens').get();
const tokens=snap.docs.map(d=>d.id);console.log('tokens',tokens.length,'|',title,'|',link);
for(let i=0;i<tokens.length;i+=500){
 const chunk=tokens.slice(i,i+500);
 const r=await admin.messaging().sendEachForMulticast({tokens:chunk,notification:Object.assign({title,body:body.slice(0,180)},image?{image}:{}),data:{url:link},webpush:{fcmOptions:{link}}});
 await Promise.all(r.responses.map((x,j)=>(!x.success&&/not-registered|invalid-argument|invalid-registration/.test(x.error.code))?db.collection('tokens').doc(chunk[j]).delete():0));
 console.log('sent',r.successCount,'failed',r.failureCount);
}})().catch(e=>{console.error(e);process.exit(1)});
