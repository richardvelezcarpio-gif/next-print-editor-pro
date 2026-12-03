// Local RGB raster PDF. Exact physical page dimensions, no external dependencies.
export function makePrintPDF(pages){
 const enc=new TextEncoder(), chunks=[], offsets=[0];let length=0;
 const put=v=>{const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);length+=b.length;};
 const obj=(id,body,stream)=>{offsets[id]=length;put(`${id} 0 obj\n${body}`);if(stream){put('\nstream\n');put(stream);put('\nendstream');}put('\nendobj\n');};
 put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
 pages.forEach((p,i)=>{const id=3+i*3,w=p.w*72,h=p.h*72;const data=enc.encode(`q\n${w} 0 0 ${h} 0 0 cm\n/Im0 Do\nQ\n`);obj(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`);obj(id+1,`<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`,p.jpeg);obj(id+2,`<< /Length ${data.length} >>`,data);});
 const xref=length;put(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(let i=1;i<offsets.length;i++)put(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);put(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);return new Blob(chunks,{type:'application/pdf'});
}
export function printPage(canvas,physical,requested){
 const {w,h}=physical;if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('Invalid print dimensions');
 const dpi=Math.min(requested,Math.floor(8000/Math.max(w,h)),Math.floor(Math.sqrt(24000000/(w*h))));if(dpi<1)throw Error('Print size exceeds browser limits');
 const pw=Math.round(w*dpi),ph=Math.round(h*dpi);const source=canvas.toCanvasElement(Math.min(pw/canvas.width,ph/canvas.height));const out=document.createElement('canvas');out.width=pw;out.height=ph;const ctx=out.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,pw,ph);ctx.drawImage(source,0,0,pw,ph);const jpeg=Uint8Array.from(atob(out.toDataURL('image/jpeg',.98).split(',')[1]),c=>c.charCodeAt(0));return {w,h,pw,ph,dpi,jpeg};
}
