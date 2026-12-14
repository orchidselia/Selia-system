try{importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');firebase.initializeApp({apiKey:"AIzaSyBtArQhzy9UltjDEiSPdBIO7C23TuvCSjU",authDomain:"selia-system.firebaseapp.com",projectId:"selia-system",storageBucket:"selia-system.firebasestorage.app",messagingSenderId:"580957633004",appId:"1:580957633004:web:d13f11e7d6442479dda8c9"});firebase.messaging()}catch(e){}
const C='selia-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(C).then(k=>k.put(r,c));return x}).catch(()=>caches.match(r)))});
