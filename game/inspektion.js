// Coordinates follow the standing pose of tanya-telany.png, facing left.
const inspection=(()=>{
  const ink='#0b080c',skin='#ffe0be',pink='#ff92c9';
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function shape(d,fill,weight=6,line=ink){
    const path=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(path);}
    ctx.lineWidth=weight;ctx.strokeStyle=line;ctx.stroke(path);
  }
  function cut(sheet,path){
    ctx.save();ctx.clip(new Path2D(path));
    ctx.drawImage(sheet,0,0,470,1024,0,0,470,1024);
    ctx.restore();
  }
  function eyes(x,blink,down=0){
    // Wipe both painted pupils before changing the gaze.
    ctx.save();ctx.translate(x-159,0);
    oval(213,165,6,7,'#fcfcfc',0,false);
    if(blink){
      shape('M139 166 Q141 147 153 148 L187 154 L196 161 L199 159 L255 143 Q281 169 256 194 Q225 218 195 187 Q164 206 148 183Z','#ffdbb6',0.1,'#ffdbb6');
      shape('M148 140 Q183 158 187 149 M200 149 Q202 157 255 141',null,8);
    }
    for(const [cx,rx] of [[166,19],[233,29]]){
      if(blink){
        shape(`M${cx-rx} 165 q${rx} 13 ${2*rx} 0`,null,7);
      }else oval(cx===166?159:219,165+down,7,7,'#090709',0,false);
    }
    ctx.restore();
  }
  function toy(heldSheet,tilt,swing,blink){
    ctx.save();
    ctx.rotate(swing);
    for(const [i,c] of ['#ff733a','#ffdf36','#69c66e','#56bde7','#9c6edb'].entries()){
      const tail=new Path2D(`M27 ${61+i*7} C82 ${46+i*10} 56 119 95 114`);
      ctx.strokeStyle=ink;ctx.lineWidth=14;ctx.stroke(tail);
      ctx.strokeStyle=c;ctx.lineWidth=8;ctx.stroke(tail);
    }
    shape('M-29 31 Q-39 49 -35 92 Q-38 128 -9 117 L-4 99 Q-5 131 25 116 Q43 54 25 31Z','#fffaf6');
    shape('M-35 98 Q-22 92 -8 98 Q-9 124 -26 118 Q-37 117 -35 98Z M-4 100 Q13 94 29 99 Q29 120 12 120 Q-3 120 -4 100Z',pink,5);
    ctx.restore();
    ctx.save();ctx.rotate(tilt);ctx.scale(-1,1);
    // Keep the original ears, horn, forelock and thread colours.
    ctx.translate(-310,-386);
    cut(heldSheet,'M250 386 L258 380 L236 379 L257 355 Q239 344 247 326 Q257 311 277 330 L285 322 L294 289 L321 316 L330 328 Q341 309 355 321 Q370 332 358 354 Q383 404 340 426 L277 431 Q251 416 250 386Z');
    shape('M263 383 Q286 360 321 357 L345 351 Q378 365 359 405 Q343 439 299 433 Q254 426 263 383Z','#fffaf8',5);
    cut(heldSheet,'M240 379 Q271 357 270 348 L296 336 L316 322 Q349 328 348 361 L339 353 L331 369 L324 359 L303 375 L310 363 L289 374Z');
    ctx.translate(310,386);
    for(const [x,y,r] of [[-30,-2,10],[6,4,16]]){
      if(!blink){
        oval(x,y,r+3,r+3,ink,0,false);
        oval(x,y,r,r,'#632684',0,false);
        oval(x-3,y,r*.64,r*.8,'#280f37',0,false);
        oval(x+2,y-4,r*.34,r*.34,'white',0,false);
      }
      shape(`M${x-r-3} ${blink?y:y-10} l${2*r+5} ${blink?1:-5}`,null,4);
    }
    shape('M-23 23 l3 2 M-9 24 l3 -2',null,3);
    ctx.restore();
  }
  function pose(sheet,t){
    const up=smooth(t/1.05)*smooth((4.9-t)/1.05);
    const tilt=smooth((t-1.42)/.38)-smooth((t-2.27)/.43)
      -.78*(smooth((t-2.69)/.37)-smooth((t-3.45)/.32));
    const arc=Math.sin(Math.PI*up);
    ctx.lineJoin='round';ctx.lineCap='round';
    cut(sheet,'M0 530 V260 H220 L204 322 L219 413 L195 530Z');
    shape('M245 187 Q353 207 435 462 L381 414 L408 472 L288 411Z','#171419',4);
    const cloth=ctx.createLinearGradient(0,395,0,532);
    cloth.addColorStop(0,'#342e33');
    cloth.addColorStop(1,'#40383a');
    shape('M200 292 Q235 266 307 289 Q354 329 342 405 L354 532 L190 532 L204 426 Q169 388 177 340Z',cloth);
    cut(sheet,'M0 526 H470 V1024 H0Z');
    shape('M191 526 L200 476 M354 528 L346 475',null,5);
    shape('M217 218 L279 198 Q271 268 295 287 Q250 342 217 287 L231 280Z',skin);
    ctx.save();
    ctx.translate(239,271);ctx.rotate(-.16*arc+.19*tilt);ctx.translate(-239,-271);
    cut(sheet,'M0 0 H470 V482 L395 434 L348 310 L317 290 L281 268 L278 239 L232 270 L218 281 L177 305 L0 452Z');
    eyes(159,t>2.42&&t<2.54,10*arc);
    ctx.restore();
    // The wrist travels around the torso first, then rises to eye level.
    const x=310-287*up-56*arc,y=386-212*up+72*arc;
    const wx=x-15+50*up,wy=y+69+24*up;
    const ex=372-198*up+12*arc,ey=423+104*arc;
    const sleeve=new Path2D(`M301 331 Q${(301+ex)/2+12} ${(331+ey)/2} ${ex} ${ey} Q${(ex+wx)/2} ${(ey+wy)/2+8} ${wx} ${wy}`);
    ctx.lineWidth=84;ctx.strokeStyle=ink;ctx.stroke(sleeve);
    ctx.lineWidth=70;ctx.strokeStyle='#352e34';ctx.stroke(sleeve);
    ctx.save();ctx.translate(x,y);
    toy(sheet,-.2*(1-up)-.24*tilt,.25*arc*(t<2?-1:1),t>3.18&&t<3.31);
    ctx.save();ctx.translate(wx-x,wy-y);ctx.rotate(.95*up);
    shape('M9 -21 Q-8 -35 -27 -25 Q-48 -28 -52 -13 Q-60 -5 -54 3 Q-57 14 -48 19 Q-36 36 -1 23 L12 22Z',skin);
    shape('M-52 -13 L-34 -12 M-54 2 L-36 3 M-48 18 L-33 17',null,4);
    ctx.restore();ctx.restore();
    for(const side of [-1,1]){
      ctx.save();ctx.translate(x+side*22,y+35);ctx.rotate(.26*arc+up*.16*side);
      shape('M-12 0 Q-24 47 -5 49 Q15 54 14 32 L13 1 Q4 -10 -12 0Z','#fff7f9',5);
      shape('M-14 32 Q-1 24 14 31 Q17 51 -2 50 Q-15 48 -14 32Z',pink,5);
      ctx.restore();
    }
  }
  function draw(sheet,now,frame,kicking,idle){
    const [left,center,right,pupilX]=frame;
    const t=((idle-12000)%31000)/1000;
    ctx.save();ctx.translate(-center,-995);
    const inspecting=t>=0&&t<4.9;
    if(inspecting){
      const blend=smooth(Math.min(t,4.9-t)/.16);
      if(blend<1){
        ctx.drawImage(sheet,0,0,470,1024,0,0,470,1024);
        eyes(159,false);
        ctx.globalAlpha=blend;
      }
      pose(sheet,t);
    }
    else {
      if(!kicking)ctx.drawImage(sheet,left,0,right-left,1024,left,0,right-left,1024);
      eyes(pupilX,now%9900<110||(now+3870)%9900<120);
    }
    ctx.restore();
  }
  return {draw};
})();
