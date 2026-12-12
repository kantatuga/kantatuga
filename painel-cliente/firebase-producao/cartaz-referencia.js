export function colocarQrCartaz(ctx,code,x=0,y=0,scale=1){
 const n=code.getModuleCount(),pad=4,step=Math.floor(384*scale/(n+2*pad)),area=(n+2*pad)*step;
 if(step<1)throw Error('QR demasiado pequeno');
 const left=Math.round(x+644*scale-area/2),top=Math.round(y+658*scale-area/2);
 ctx.fillStyle='#fff';ctx.fillRect(left,top,area,area);
 ctx.fillStyle='#000';
 for(let row=0;row<n;row++)for(let col=0;col<n;col++)if(code.isDark(row,col))ctx.fillRect(left+(col+pad)*step,top+(row+pad)*step,step,step);
}
