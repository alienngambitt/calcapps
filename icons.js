const z=require('zlib'),fs=require('fs');
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(d.length+12);o.writeUInt32BE(d.length);b.copy(o,4);o.writeUInt32BE(z.crc32(b),d.length+8);return o};
for(const n of[192,512]){const u=n/10,R=[[2,2,8,4,.25,[255,255,255]]];
for(let x=0;x<3;x++)for(let y=0;y<2;y++)R.push([2+2.2*x,5+1.6*y,3.6+2.2*x,6.2+1.6*y,.2,[201,196,255]]);
const p=Buffer.alloc(n*(n*3+1));
for(let y=0;y<n;y++)for(let x=0;x<n;x++){let c=[84,67,217];for(const[a,b,e,f,r,k]of R){const X=x/u,Y=y/u,i=X-Math.min(Math.max(X,a+r),e-r),j=Y-Math.min(Math.max(Y,b+r),f-r);if(i*i+j*j<=r*r)c=k}p.set(c,y*(n*3+1)+1+x*3)}
const h=Buffer.alloc(13);h.writeUInt32BE(n);h.writeUInt32BE(n,4);h.set([8,2],8);
fs.writeFileSync(`icon-${n}.png`,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',z.deflateSync(p)),chunk('IEND',Buffer.alloc(0))]))}
