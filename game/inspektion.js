// Coordinates follow the standing pose of tanya-telany.png, facing left.
const inspection=(()=>{
  const ink='#0b080c';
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
  function eyes(x,blink){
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
      }else oval(cx===166?159:219,165,7,7,'#090709',0,false);
    }
    ctx.restore();
  }
  // Each cel contains the complete grip, hair, head and toy. Register the
  // dress at the hips so that the original shoes stay planted throughout.
  const sheets=[
    ['blick',431,[225,660,1106,1545,216,660,1103,1547]],
    ['wurf',433,[222,600,1105,1545,217,660,1105]],
    ['pflege',434,[202,612,1056,1499,192,636,1079,1524]],
    ['pause',437,[221,664,1106,1550,220,664,1106,1550]]
  ];
  // Pairs of cel number and exposure in milliseconds.
  const actions=[
    [0,[[1,360],[2,160],[3,170],[4,730],[5,540],[6,115],[5,350],[7,810],[4,330],[3,140],[2,140],[1,240]]],
    [1,[[0,460],[1,230],[0,85],[2,85],[3,820],[5,390],[6,660],[0,180]]],
    [2,[[0,480],[2,1810],[0,300]]],
    [2,[[4,380],[5,160],[6,170],[7,340],[6,140],[5,110],[4,180],[5,140],[6,170],[7,620],[5,160],[4,180]]],
    [3,[[0,470],[1,280],[0,660]]],
    [3,[[2,240],[3,980],[2,470],[3,670],[2,170]]],
    [3,[[4,900],[5,740],[6,310],[7,600],[4,430]]]
  ];
  // Outer ink lines and folds at y=543 in standing coordinates.
  const skirtLines=[
    [[190,251,291,349],[189,251,294,346],[185,252,297,350],[190,234,292,345],
     [190,236,293,344],[189,234,292,344],[190,235,292,344],[190,236,293,345]],
    [[188,244,294,348],[188,248,293,348],[183,250,296,351],[186,235,293,350],
     [186,238,294,350],[183,235,294,350],[183,236,294,350]],
    [[187,241,293,346],[190,242,292,345],[190,242,292,345],[190,242,292,345],
     [185,241,295,349],[186,241,296,349],[185,241,295,349],[187,244,298,351]],
    [[182,246,290,349],[182,255,301,353],[179,256,302,353],[180,258,304,354],
     [180,254,302,353],[180,255,302,354],[179,255,302,353],[180,257,303,354]]
  ];
  function dress(sheet,id,cel){
    cut(sheet,'M150 951 L216 927 V919 H324 V935 L390 958 V1024 H150Z');
    const [l,a,b,r]=skirtLines[id][cel];
    const fabric=ctx.createLinearGradient(0,543,0,918);
    fabric.addColorStop(0,['#413736','#423737','#473c3b','#403534'][id]);
    fabric.addColorStop(1,'#40373a');
    // Keep the top open: a closing stroke would draw a horizontal seam.
    shape(`M${l} 540 Q${l-13} 635 135 905 Q252 955 409 904 Q${r+18} 675 ${r} 540`,fabric,7,'#070607');
    const folds=new Path2D(`M${a-3} 541 Q${a-5} 688 206 878 Q${a+8} 705 ${a+3} 541Z
      M${b-4} 541 Q${b+1} 692 343 820 Q${b+12} 676 ${b+4} 541Z
      M184 653 Q174 742 168 849 Q184 747 184 653Z
      M325 702 Q344 826 382 887 Q347 812 325 702Z`);
    ctx.fillStyle='#070607';ctx.fill(folds);
    // Keep the lowered hand and the toy outside the fabric clip.
    const hand=id===2&&cel===2?307:id===3&&cel===0?295:450;
    ctx.clip(new Path2D(`M-300 -200 H500 V600 H${hand} V543 H160 V600 H-300Z`));
  }
  function render(sheet,atlas,id,cel,u){
    const [,base,hips]=sheets[id];
    const x=Math.round(cel%4*443.5),y=cel<4?0:444;
    ctx.save();
    dress(sheet,id,cel);
    ctx.translate(267,554);
    ctx.scale(-1.22,1.22);
    ctx.translate(-hips[cel],-base-y);
    if(id===2&&cel===2){
      // The hoof stays in the grip. Swing the plush as a single rigid body.
      ctx.drawImage(atlas,x,y,443,145,x,y,443,145);
      ctx.drawImage(atlas,x,145,318,64,x,145,318,64);
      ctx.drawImage(atlas,x,209,288,234,x,209,288,234);
      ctx.translate(1227,145);
      ctx.rotate(-.30*Math.sin(4*Math.PI*u)*Math.exp(-1.6*u));
      ctx.drawImage(atlas,1205,145,125,64,-22,0,125,64);
      ctx.drawImage(atlas,1175,209,155,156,-52,64,155,156);
    }else{
      ctx.drawImage(atlas,x,y,443,443,x,y,443,443);
    }
    if(id===1&&cel===3){
      // Release and catch above the palms, with a slow apex.
      ctx.translate(hips[cel]+128-16*u+38*Math.sin(Math.PI*u),base-239+7*u-4*u*(1-u)*228);
      ctx.rotate(.28*Math.sin(Math.PI*u));
      ctx.drawImage(atlas,1440,520,234,254,-85,-92,170,184);
    }
    ctx.restore();
  }
  let start=12000,lastIdle=0,choice=0,remaining=[];
  function next(){
    if(!remaining.length)remaining=actions.map((_,i)=>i).filter(i=>i!==choice);
    choice=remaining.splice(Math.floor(Math.random()*remaining.length),1)[0];
  }
  function animate(sheet,idle){
    if(idle<lastIdle){
      if(lastIdle>=start)next();
      start=12000;
    }
    lastIdle=idle;
    if(idle<start-2000)return false;
    const [id,frames]=actions[choice];
    const atlas=picture('afk-'+sheets[id][0]+'.webp');
    let t=idle-start;
    if(t<0)return false;
    for(const [cel,duration] of frames){
      if(t<duration){
        if(!atlas.naturalWidth)return false;
        render(sheet,atlas,id,cel,t/duration);
        return true;
      }
      t-=duration;
    }
    next();
    start=idle+15000+Math.random()*15000;
    return false;
  }
  function draw(sheet,now,frame,kicking,idle){
    const [left,center,right,pupilX]=frame;
    ctx.save();ctx.translate(-center,-995);
    if(!animate(sheet,idle)){
      if(!kicking)ctx.drawImage(sheet,left,0,right-left,1024,left,0,right-left,1024);
      eyes(pupilX,now%9900<110||(now+3870)%9900<120);
    }
    ctx.restore();
  }
  return {draw};
})();
