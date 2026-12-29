/* Device-local appearance; loaded before CSS so reloads don't flash a light theme. */
"use strict";
(()=>{
 const names=["Light","Dark","Midnight","Ocean","Paper","Auto"];
 const key="buddyhub-appearance-v1:"+new URL("./",location.href).pathname;
 const colors={light:"#f7f6fc",dark:"#10141c",midnight:"#0b1221",ocean:"#eef7f9",paper:"#f6f2e9"};
 const media=typeof matchMedia==="function"?matchMedia("(prefers-color-scheme: dark)"):null;
 const normalize=value=>names.find(n=>n.toLowerCase()===String(value??"").toLowerCase())||null;
 let stored=null,current="Light";
 try{stored=normalize(localStorage.getItem(key))}catch{}
 function resolved(){return current==="Auto"?(media?.matches?"dark":"light"):current.toLowerCase()}
 function apply(value){
  current=normalize(value)||"Light";
  const actual=resolved(),html=document.documentElement;
  const changed=html.dataset.theme!==actual;
  html.dataset.theme=actual;html.dataset.themePreference=current.toLowerCase();
  document.querySelector('meta[name="theme-color"]')?.setAttribute?.("content",colors[actual]);
  if(changed&&typeof window.dispatchEvent==="function"&&typeof CustomEvent==="function")
   window.dispatchEvent(new CustomEvent("buddyhub-theme",{detail:{theme:actual}}));
  return current;
 }
 function load(fallback){return stored||normalize(fallback)||"Light"}
 function save(value){stored=normalize(value)||"Light";try{localStorage.setItem(key,stored)}catch{}return apply(stored)}
 function systemChange(){if(current==="Auto")apply(current)}
 if(media?.addEventListener)media.addEventListener("change",systemChange);else media?.addListener?.(systemChange);
 window.BuddyTheme={load,save,apply,get current(){return current},get resolved(){return resolved()},get dark(){return ["dark","midnight"].includes(resolved())}};
 apply(load());
})();
