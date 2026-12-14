const functions=require('firebase-functions/v1');
const admin=require('firebase-admin');
admin.initializeApp();
const SITE='https://orchidselia.github.io/Selia-system/';
async function push(roles,title,body){
  const db=admin.firestore();
  const snap=await db.collection('pushTokens').get();
  const docs=snap.docs.filter(d=>roles.includes(d.data().role));
  const tokens=[...new Set(docs.map(d=>d.data().token).filter(Boolean))];
  if(!tokens.length)return;
  const res=await admin.messaging().sendEachForMulticast({tokens,
    notification:{title,body},
    webpush:{notification:{icon:SITE+'icon-192.png',badge:SITE+'icon-192.png',requireInteraction:false},fcmOptions:{link:SITE},headers:{Urgency:'high'}},
    android:{priority:'high',notification:{sound:'default'}}});
  const dead=[];
  res.responses.forEach((r,i)=>{if(!r.success&&r.error&&/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(r.error.code||''))dead.push(tokens[i])});
  for(const d of docs)if(dead.includes(d.data().token))await d.ref.delete();
}
exports.onNewOrder=functions.firestore.document('orders/{id}').onCreate(async(snap)=>{
  const o=snap.data();
  if(o.unreg||o.status==='shipped'||o.status==='delivered'||o.status==='cancelled')return;
  await push(['office','owner','admin'],'🆕 أوردر جديد','في أوردر جديد بانتظارك في سيليا');
});
exports.onOrderChange=functions.firestore.document('orders/{id}').onUpdate(async(chg)=>{
  const a=chg.before.data(),b=chg.after.data();
  if(!a.retFlag&&b.retFlag&&b.status==='shipped')
    return push(['office','owner','admin'],'🚩 أوردر اتلغى وهو في الشحن','افتحي سيليا: في أوردر محتاج تتابعه قبل ما يرجع');
  if(a.status!=='confirmed'&&b.status==='confirmed')
    return push(['office'],'✅ أوردر مؤكد','في أوردر مؤكد بانتظار الشحن');
});
