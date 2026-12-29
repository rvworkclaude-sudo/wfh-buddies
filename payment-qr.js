/* Extract the actual sampled QR modules only. The decoded bytes are compared
   against the result before any image can be stored or shown. No network calls. */
"use strict";
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./vendor/jsQR.js"));else root.BuddyPaymentQR=factory(root.jsQR)})(typeof window!=="undefined"?window:globalThis,function(decode){
 const MAX_SIDE=2200,MAX_FILE=15*1024*1024,MAX_IMAGE_PIXELS=60000000;
 const options={inversionAttempts:"attemptBoth"};
 function sameBytes(a,b){return !!a&&!!b&&a.length===b.length&&a.every((v,i)=>v===b[i])}
 function extractPixels(data,width,height){
  if(typeof decode!=="function")throw Error("QR reader is not ready. Reopen BuddyHub online.");
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<21||height<21||width>MAX_SIDE||height>MAX_SIDE||data.length!==width*height*4)throw Error("Choose a clear screenshot with a readable QR code.");
  // Composite transparency against white so transparent PNGs decode correctly.
  for(let i=0;i<data.length;i+=4){if(data[i+3]!==255){let a=data[i+3]/255;for(let k=0;k<3;k++)data[i+k]=Math.round(data[i+k]*a+255*(1-a));data[i+3]=255}}
  const found=decode(data,width,height,options);
  if(!found?.moduleMatrix)throw Error("No readable QR code found. Upload a clear screenshot of one complete QR code.");
  const matrix=found.moduleMatrix,dim=matrix.width;
  if(dim!==matrix.height||dim!==17+4*found.version||dim<21||dim>177||matrix.data.length!==dim*dim)throw Error("The QR code could not be extracted safely.");
  // When the screenshot contains another QR, require a new unambiguous upload.
  const points=["topLeftCorner","topRightCorner","bottomLeftCorner","bottomRightCorner"].map(k=>found.location[k]);
  if(points.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))){
   const left=Math.max(0,Math.floor(Math.min(...points.map(p=>p.x)))-2),right=Math.min(width,Math.ceil(Math.max(...points.map(p=>p.x)))+2);
   const top=Math.max(0,Math.floor(Math.min(...points.map(p=>p.y)))-2),bottom=Math.min(height,Math.ceil(Math.max(...points.map(p=>p.y)))+2);
   if((right-left)*(bottom-top)<width*height*.85){
    const rest=new Uint8ClampedArray(data);
    for(let y=top;y<bottom;y++)rest.fill(255,(y*width+left)*4,(y*width+right)*4);
    if(decode(rest,width,height,options))throw Error("More than one QR code was found. Upload a screenshot containing only the intended payment QR.");
   }
  }
  // This is the observed bitmap (not a QR re-encoded from a string). A four-module
  // white quiet zone makes it easy for payment apps to scan in either theme.
  const scale=dim<=97?6:4,side=(dim+8)*scale,pixels=new Uint8ClampedArray(side*side*4);pixels.fill(255);
  for(let y=0;y<dim;y++)for(let x=0;x<dim;x++)if(matrix.data[y*dim+x]){
   for(let py=(y+4)*scale;py<(y+5)*scale;py++)for(let px=(x+4)*scale;px<(x+5)*scale;px++){const i=(py*side+px)*4;pixels[i]=pixels[i+1]=pixels[i+2]=0}
  }
  const verification=decode(pixels,side,side,options);
  if(!verification||!sameBytes(found.binaryData,verification.binaryData)||found.version!==verification.version)throw Error("The extracted QR could not be verified. Use a sharper screenshot.");
  return {pixels,width:side,height:side};
 }
 function readImage(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error("Could not open the image. Try PNG or JPEG."));image.src=src})}
 async function crop(src){
  let url=src,revoke=false;
  if(typeof src!=="string"){if(!src||src.size>MAX_FILE||!/^image\/(png|jpeg|webp|gif)$/.test(src.type||""))throw Error("Choose a PNG, JPEG, WebP or GIF screenshot under 15 MB.");url=URL.createObjectURL(src);revoke=true}
  else if(!/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src))throw Error("Invalid QR image.");
  try{
   const img=await readImage(url),w=img.naturalWidth,h=img.naturalHeight;
   if(w<21||h<21||w*h>MAX_IMAGE_PIXELS)throw Error("Choose a smaller, clearer screenshot.");
   let size=Math.min(1,MAX_SIDE/Math.max(w,h)),canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(w*size));canvas.height=Math.max(1,Math.round(h*size));
   let ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error("This browser cannot read images.");
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const result=extractPixels(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
   canvas.width=result.width;canvas.height=result.height;ctx=canvas.getContext("2d");const out=ctx.createImageData(result.width,result.height);out.data.set(result.pixels);ctx.putImageData(out,0,0);
   const png=canvas.toDataURL("image/png");if(png.length>350000)throw Error("The extracted QR is too large. Try a clearer screenshot.");return png;
  }finally{if(revoke)URL.revokeObjectURL(url)}
 }
 return {extractPixels,crop};
});
