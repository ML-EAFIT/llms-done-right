// Dibuja una neurona de McCulloch y Pitts en SVG (devuelve string)
const INK="#1A1A1A",RED="#E63027",PAPER="#F3EDE2";
function mpUnit(o){
  // o: {x,y (centro de la suma), r, inputs:[{label,w,y}], inX, theta, out:{x,label}, fs}
  let s="";const r=o.r||40,fs=o.fs||18;
  o.inputs.forEach(inp=>{
    const neg=inp.w<0;
    s+=`<line x1="${o.inX+22}" y1="${inp.y}" x2="${o.x-r}" y2="${o.y+(inp.y-o.y)*.25}" stroke="${neg?RED:INK}" stroke-width="3" ${neg?'stroke-dasharray="7 5"':''}/>`;
    const mx=(o.inX+22+o.x-r)/2,my=(inp.y+o.y+(inp.y-o.y)*.25)/2;
    s+=`<rect x="${mx-24}" y="${my-15}" width="48" height="30" fill="${neg?RED:INK}"/><text x="${mx}" y="${my+7}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="${fs-1}" fill="${PAPER}">${inp.w>0?'+':''}${inp.w===-1?'−1':inp.w}</text>`;
    if(!inp.noNode)s+=`<circle cx="${o.inX}" cy="${inp.y}" r="22" fill="${PAPER}" stroke="${INK}" stroke-width="3"/><text x="${o.inX}" y="${inp.y+7}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="${fs+2}" fill="${INK}">${inp.label}</text>`;
  });
  s+=`<circle cx="${o.x}" cy="${o.y}" r="${r}" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/><text x="${o.x}" y="${o.y+8}" text-anchor="middle" font-family="DejaVu Serif" font-size="${fs+4}" fill="${INK}">≥ ${o.theta}</text>`;
  if(o.out){s+=`<line x1="${o.x+r}" y1="${o.y}" x2="${o.out.x-14}" y2="${o.y}" stroke="${INK}" stroke-width="3.5"/><path d="M${o.out.x-24} ${o.y-9}L${o.out.x-6} ${o.y}L${o.out.x-24} ${o.y+9}" fill="${INK}"/>`;
    s+=`<text x="${o.out.x+4}" y="${o.y+8}" font-family="DejaVu Serif" font-style="italic" font-size="${fs+4}" fill="${INK}">${o.out.label}</text>`}
  return s;
}
function truth(x,y,cols,rows,cw,rh,fs){
  let s="";fs=fs||18;
  cols.forEach((c,j)=>s+=`<text x="${x+j*cw+cw/2}" y="${y}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="${fs}" fill="${j==cols.length-1?RED:INK}">${c}</text>`);
  s+=`<line x1="${x}" y1="${y+10}" x2="${x+cw*cols.length}" y2="${y+10}" stroke="${INK}" stroke-width="2"/>`;
  rows.forEach((r,i)=>r.forEach((v,j)=>{const last=j==r.length-1;
    if(last&&v==1)s+=`<rect x="${x+j*cw+cw/2-15}" y="${y+12+i*rh+rh/2-15}" width="30" height="30" fill="${RED}"/>`;
    s+=`<text x="${x+j*cw+cw/2}" y="${y+12+i*rh+rh/2+7}" text-anchor="middle" font-family="DejaVu Sans" font-weight="${last?'bold':'normal'}" font-size="${fs}" fill="${last&&v==1?'#fff':INK}">${v}</text>`}));
  return s;
}
