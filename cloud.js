"use strict";
(()=> {
const C=window.BuddyCore,baseKey="buddyhub-hybrid-v2:"+new URL("./",location.href).pathname;
const get=k=>{try{return JSON.parse(localStorage.getItem(baseKey+":"+k)||"null")}catch{return null}};
const put=(k,v)=>{if(v===null)localStorage.removeItem(baseKey+":"+k);else localStorage.setItem(baseKey+":"+k,JSON.stringify(v))};
function validateURL(v){const u=new URL(String(v).trim());if(u.protocol!=="https:"&&!(u.protocol==="http:"&&["localhost","127.0.0.1"].includes(u.hostname)))throw Error("Use your HTTPS Cloudflare Worker address.");if(u.username||u.password||u.search||u.hash||u.pathname!=="/")throw Error("Enter the Worker address only, without a path.");return u.origin}
const url="https://buddyhub-api.rv-work-claude.workers.dev";
let session=get("url")===url?get("session"):null;
if(get("url")!==url){put("session",null);put("url",url)}
function key(user=session?.user){return "records:"+url+":"+user?.id}
function data(){return session?.user?get(key())||{state:null,queue:[],rev:-1}: {state:null,queue:[],rev:-1}}
function store(v){put(key(),v)}
function saveSession(v){session=v;put("session",v)}
function setURL(v){if(validateURL(v)!==url)throw Error("This app uses the configured BuddyHub server.");return url}
async function api(path,body,authenticated=true){
 if(!url)throw Error("Connect to your Worker first.");
 const headers={"Accept":"application/json"};if(body!==undefined)headers["Content-Type"]="application/json";if(authenticated&&session?.token)headers.Authorization="Bearer "+session.token;
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),20000);
 try{
  let res;try{res=await fetch(url+path,{method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",credentials:"omit",signal:abort.signal})}catch{throw Object.assign(Error("Cannot reach BuddyHub server. Check your connection."),{offline:true})}
  let json;try{json=await res.json()}catch(err){if(abort.signal.aborted||err instanceof TypeError)throw Object.assign(Error("BuddyHub response was interrupted. Your pending records will retry."),{offline:true});throw Error("The Worker did not return BuddyHub data. Check deployment.")}
  if(!res.ok)throw Object.assign(Error(json.error||"Server request failed."),{status:res.status});return json
 }finally{clearTimeout(timer)}
}
function changes(before,after){const out=[];for(const key of ["punches","requests","metrics","messages","events","notes"]){const old=new Map(before[key].map(x=>[x.id,x])),next=new Map(after[key].map(x=>[x.id,x]));for(const id of new Set([...old.keys(),...next.keys()])){const a=old.get(id)||null,b=next.get(id)||null;if(JSON.stringify(a)!==JSON.stringify(b))out.push({key,id,before:a,after:b})}}return out}
function overlay(state,queue){let s=structuredClone(state);for(const op of queue)for(const ch of op.changes){let a=s[ch.key];if(ch.after)C.upsert(a,structuredClone(ch.after));else s[ch.key]=a.filter(x=>x.id!==ch.id)}return s}
function b64(b){return btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function un64(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))}
async function proof(password,salt){
 if(!crypto.subtle)throw Error("Open BuddyHub over HTTPS.");
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
 return b64(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:un64(salt),iterations:600000},key,256))
}
async function newPassword(password){
 if(typeof password!=="string"||password.length<12||password.length>128)throw Error("Use a password of 12–128 characters.");
 const salt=b64(crypto.getRandomValues(new Uint8Array(16)));return {salt,proof:await proof(password,salt)}
}
async function existingPassword(username,password){
 if(!password||password.length>128)throw Error("Enter your password.");
 const {salt}=await api("/auth/salt",{username},false);return {proof:await proof(password,salt)}
}
async function changePassword(current,password){
 if(current===password)throw Error("Choose a different password.");
 let old=await existingPassword(session.user.username,current),next=await newPassword(password);
 return api("/password",{currentProof:old.proof,...next})
}
function abandon(){saveSession(null)}
function clear(){if(session){put(key(),null)}saveSession(null)}
window.BuddyCloud={get url(){return url},get session(){return session},setURL,saveSession,data,store,api,changes,overlay,abandon,clear,validateURL,newPassword,existingPassword,changePassword}
})();
