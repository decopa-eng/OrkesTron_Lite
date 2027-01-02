// Deterministic local ORBIT raster master. No image library or runtime dependency.
// Geometry is authored for OrkesTron Lite; docs sizes are design proof only.
export function renderOrbitIcon(size){
 if(![16,32,48,128].includes(size))throw Error("Invalid icon size");
 const colors={plate:[24,35,48,255],border:[109,129,153,255],accent:[171,200,245,255],core:[214,183,131,255],clear:[0,0,0,0]};
 const segment=(x,y,x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-x1-t*dx,y-y1-t*dy)};
 const rounded=(x,y)=>Math.hypot(Math.max(Math.abs(x-24)-11,0),Math.max(Math.abs(y-24)-11,0))-12;
 function sample(x,y){
  const edge=rounded(x,y),r=Math.hypot(x-24,y-24);if(edge>.5)return colors.clear;
  let c=edge>-.5?colors.border:colors.plate;
  const small=size===16,track=small?2.7:1.6,node=small?3.2:2.5;
  if(!small&&Math.abs(r-9)<=.5)c=colors.border;
  let angle=((Math.atan2(y-24,x-24)*180/Math.PI+35)%360+360)%360;
  if(Math.abs(r-15)<=track/2&&(angle<=286||angle>=358))c=colors.accent;
  if(!small&&Math.min(segment(x,y,24,9,24,15),segment(x,y,37,33,32,30),segment(x,y,11,33,16,30))<=.5)c=colors.accent;
  if(r<=5.5)c=colors.core;
  if([[24,9],[37,33],[11,33]].some(([a,b])=>Math.hypot(x-a,y-b)<=node))c=colors.accent;
  return c;
 }
 const raw=[];
 for(let y=0;y<size;y++){raw.push(0);for(let x=0;x<size;x++){
  const sum=[0,0,0,0];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const c=sample((x+(i+.5)/4)*48/size,(y+(j+.5)/4)*48/size);for(let k=0;k<3;k++)sum[k]+=c[k]*c[3];sum[3]+=c[3]}
  raw.push(...sum.slice(0,3).map(v=>sum[3]?Math.round(v/sum[3]):0),Math.round(sum[3]/16));
 }}
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
 const crc=a=>{let c=0xffffffff;for(const v of a){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 const chunk=(name,data)=>{const body=[...Array.from(name,c=>c.charCodeAt(0)),...data];return [...u32(data.length),...body,...u32(crc(body))]};
 const z=[0x78,0x01];let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521}
 for(let i=0;i<raw.length;i+=65535){const block=raw.slice(i,i+65535),n=block.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...block)}
 z.push(...u32((b<<16)|a));
 return new Uint8Array([137,80,78,71,13,10,26,10,...chunk("IHDR",[...u32(size),...u32(size),8,6,0,0,0]),...chunk("IDAT",z),...chunk("IEND",[])]);
}
