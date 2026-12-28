// Convertit une photographie choisie par le gestionnaire en PDF local, sans transfert externe.
// Le fichier original n'est jamais téléversé tant que le gestionnaire n'a pas validé l'import.
export function jpegPDF(jpeg,width,height){
 const enc=new TextEncoder(),chunks=[],offsets=[0];let length=0;
 const push=v=>{const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);length+=b.length};
 const obj=(n,body)=>{offsets[n]=length;push(n+' 0 obj\n'+body+'\nendobj\n')};
 const pageW=595,pageH=842,scale=Math.min((pageW-32)/width,(pageH-32)/height),w=(width*scale).toFixed(2),h=(height*scale).toFixed(2),x=((pageW-Number(w))/2).toFixed(2),y=((pageH-Number(h))/2).toFixed(2);
 push('%PDF-1.4\n%WAPILOT\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
 offsets[4]=length;push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');push(jpeg);push('\nendstream\nendobj\n');
 const ops='q\n'+w+' 0 0 '+h+' '+x+' '+y+' cm\n/Im0 Do\nQ\n';obj(5,'<< /Length '+enc.encode(ops).length+' >>\nstream\n'+ops+'endstream');
 const start=length;push('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
export async function scanToPDF(file){
 if(!file?.size)throw Error('Sélectionnez un fichier.');if(/\.pdf$/i.test(file.name))return file;
 if(!file.type.startsWith('image/')||file.size>30*1024*1024)throw Error('Choisissez un PDF ou une photographie (30 Mo maximum).');
 let bitmap;
 try{bitmap=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{const url=URL.createObjectURL(file);try{bitmap=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Format de photographie non lisible. Utilisez JPEG ou PNG.'));img.src=url})}finally{URL.revokeObjectURL(url)}}
 const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height)),width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale)),canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);ctx.drawImage(bitmap,0,0,width,height);bitmap.close?.();const jpeg=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Impossible de préparer la photo.')),'image/jpeg',.91));const pdf=jpegPDF(new Uint8Array(await jpeg.arrayBuffer()),width,height);return new File([pdf],file.name.replace(/\.[^.]+$/,'')+'.pdf',{type:'application/pdf'});
}
