import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,setPersistence,browserLocalPersistence,signInAnonymously} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getDatabase,ref,set,get,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
import {firebaseConfig} from './firebase-config.js';
const app=initializeApp(firebaseConfig,'pasados-student');const auth=getAuth(app);const db=getDatabase(app);
let ready;
async function student(){if(!ready)ready=(async()=>{try{await setPersistence(auth,browserLocalPersistence)}catch{}await auth.authStateReady();if(auth.currentUser?.isAnonymous)return auth.currentUser;return (await signInAnonymously(auth)).user})().catch(e=>{ready=null;throw e});return ready}
function timeout(p,ms=9000){let t;return Promise.race([p,new Promise((_,reject)=>{t=setTimeout(()=>reject(new Error('timeout')),ms)})]).finally(()=>clearTimeout(t))}
export async function saveResults(queue,onSaved){const user=await timeout(student());for(const [id,value] of Object.entries(queue)){const r=ref(db,`pasadosQuizV1/${user.uid}/${id}`);try{await timeout(set(r,{...value,savedAt:serverTimestamp()}));onSaved(id)}catch(e){try{const snap=await timeout(get(r),3000);if(snap.exists()&&snap.val().tense===value.tense&&snap.val().score===value.score&&snap.val().finishedAt===value.finishedAt){onSaved(id);continue}}catch{}throw e}}}
