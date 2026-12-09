// يراقب قناة يوتيوب (RSS) ويبعت إشعار لكل الأجهزة المسجلة أول ما ينزل فيديو جديد.
// بيتشغل من GitHub Actions كل 10 دقايق. آخر فيديوهات اتشافت بتتحفظ في Firestore (meta/youtube) عشان ما يتبعتش إشعار مرتين.
const admin=require('firebase-admin');
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const CH=process.env.YT_CHANNEL_ID||'UCu_6hNeqKwkLyQdAIJcRgeA';
const FEED=process.env.YT_FEED_URL||('https://www.youtube.com/feeds/videos.xml?channel_id='+CH);
const dec=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'");
function parse(xml){return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m=>{const e=m[1],g=r=>{const x=e.match(r);return x?dec(x[1].trim()):''};
 return{id:g(/<yt:videoId>([^<]+)<\/yt:videoId>/),title:g(/<title>([\s\S]*?)<\/title>/),pub:Date.parse(g(/<published>([^<]+)<\/published>/))||0}}).filter(v=>v.id)}
(async()=>{
 const r=await fetch(FEED,{headers:{'User-Agent':'Mozilla/5.0 RoshettaBot'}});
 if(!r.ok)throw new Error('feed '+r.status);
 const vids=parse(await r.text()).sort((a,b)=>b.pub-a.pub);
 console.log('feed videos',vids.length,vids[0]?('latest: '+vids[0].id+' | '+vids[0].title):'');
 if(!vids.length)return;
 const db=admin.firestore(),ref=db.collection('meta').doc('youtube'),doc=await ref.get();
 const seen=new Set(doc.exists?(doc.data().seen||[]):[]);
 if(!doc.exists){await ref.set({seen:vids.map(v=>v.id),updated:Date.now()});console.log('first run: remembered',vids.length,'videos, no notification sent');return}
 const fresh=vids.filter(v=>!seen.has(v.id));
 if(!fresh.length){console.log('no new videos');return}
 await ref.set({seen:[...new Set([...fresh.map(v=>v.id),...seen])].slice(0,60),updated:Date.now()});
 const toSend=fresh.filter(v=>Date.now()-v.pub<2*864e5).sort((a,b)=>a.pub-b.pub).slice(-3);
 if(!toSend.length){console.log('new videos are older than 2 days, skipped');return}
 const snap=await db.collection('tokens').get(),tokens=snap.docs.map(d=>d.id);
 console.log('tokens',tokens.length,'new videos',toSend.length);
 for(const v of toSend){
  const link='https://www.youtube.com/watch?v='+v.id,image='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';
  for(let i=0;i<tokens.length;i+=500){
   const chunk=tokens.slice(i,i+500);
   const res=await admin.messaging().sendEachForMulticast({tokens:chunk,notification:{title:'▶️ فيديو جديد على روشتة',body:v.title.slice(0,180),image},data:{url:link},webpush:{fcmOptions:{link}}});
   await Promise.all(res.responses.map((x,j)=>(!x.success&&/not-registered|invalid-argument|invalid-registration/.test(x.error.code))?db.collection('tokens').doc(chunk[j]).delete():0));
   console.log('sent',res.successCount,'failed',res.failureCount,'|',v.title);
  }
 }
})().catch(e=>{console.error(e);process.exit(1)});
