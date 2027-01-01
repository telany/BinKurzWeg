// Painted openings measured in quarter-size scene coordinates.
// Each leaf is [material, left, right, topLeft, topRight, bottomLeft, bottomRight].
const roomDoors=(()=>{
  const green=0, oak=1, steel=2, clinic=3;
  const leaves={
    galerie:[[clinic,99,136,88,94,185,184]],
    ostflur:[[green,355,404,94,87,192,190]],
    kueche:[[oak,374,408,61,51,185,192]],
    hinterflur:[[green,293,330,84,82,188,188]],
    kellerflur:[[green,99,149,91,91,184,184],[steel,273,319,90,90,183,183],[oak,361,403,91,85,184,189]],
    werkstatt:[[steel,19,73,60,60,188,188],[steel,352,406,59,59,188,188]],
    wartung:[[steel,8,52,55,61,196,193],[steel,369,407,68,59,190,192]],
    partybad:[[green,25.5,68.25,65.5,70.75,177,175.25]],
    spielrunde:[[green,12,52,45,53,179,174]],
    malzimmer:[[green,26,73,53,59,197,192]],
    personal:[[green,360,400,100,95,194,194]],
  };
  // Open sightlines: target, crop in the target painting, opening in this scene.
  const views={
    waesche:[['telefon',206,2,100,231,20.75,65.5,74.75,78,195,194,
      [92,299,262,312,255,776,83,780]]],
    lift:[['hinterflur',131,8,98,220,29,71.25,95.5,99,194.5,194.5],
          ['waschkueche',159,6,104,224,107.5,150.5,102,105.5,194,194]],
    waschkueche:[['lift',208,13,91,221,364.5,408.5,66,58,188.5,191.75,
      [1458,264,1627,232,1634,767,1462,754]]],
    // The security gate belongs one room further along, at the cells.
    treppenhaus:[['station',131,50,157,167,314.5,392.5,23,10,82,81,
      [1258,92,1555,39,1562,45,1570,324,1258,329]]],
    station:[['stationstreppe.webp',0,0,80,160,14,57.5,64,69,178.5,174,
      [58,255,230,272,220,697,56,714]],
      ['gitter',24,65,39,122,297,341.5,68,64,172,174]],
    telefon:[['badflur',171,15,86,219,23,71,66,74,193,192],
             ['waesche',229,5,96,228,356,401,75,64,191,193]],
    aufenthalt:[['fernsehen',205,7,91,224,17,66,46,54,183,178,
      [68,185,262,216,264,711,71,733]]],
    fernsehen:[['westflur',166,4,71,229,16.75,55.75,62.5,70,185.5,179,
      [67,250,223,280,213,717,73,743]],
      ['aufenthalt',110,4,91,230,77,115.5,76,82,177,172,
      [324,303,462,329,444,689,309,707]],
      ['spielrunde',152,8,105,225,358,403,73,58,172,184]],
    // Keep the painted half-open leaves. Trace their hinges and lower edges in scene pixels.
    badflur:[
      ['patienten',151,7,97,228,16,59,63,70,187,181],
      ['bad',205,8,90,225,89,127,73,77,179,176,[356,294,507,308,507,702,360,714,422,682,422,335]],
      ['schlafsaal',250,8,95,225,291,333.5,76,71,176,179,[1166,306,1334,285,1334,718,1169,705,1223,680,1222,340]],
      ['telefon',205,3,106,232,362,403.5,70,64,181,186],
    ],
    westflur:[['fernsehen',208,5,92,227,284,328.5,96.5,91.5,190,191.5],
      ['galerie',159,10,109,225,357,402,87,76,194,196]],
    galerie:[['hinterflur',133,10,100,225,281,315,94,86,184,184]],
    hinterflur:[['galerie',162,9,102,226,11,57,68,80,196,190],
                ['ostflur',167,12,105,222,84,127,81,82,191,189]],
    ostflur:[['treppenhaus',147,49,85,185,102,139,96,98,189,190]],
    kellerflur:[['treppenhaus',148,41,95,193,17,54,85,91,188,186]],
    kammer:[['kammertreppe.webp',0,0,80,160,24,71,74,78,183,181]],
  };
  const viewSource=([to])=>rooms[to]?.art??to;
  let cachedRoom,layer;
  function paintView(paint,image,[,sx,sy,sw,sh,l,r,tl,tr,bl,br,outline]){
    paint.save();
    paint.scale(4,4);
    paint.beginPath();
    if(outline){
      paint.moveTo(outline[0]/4,outline[1]/4);
      for(let i=2;i<outline.length;i+=2)paint.lineTo(outline[i]/4,outline[i+1]/4);
    }else{
      paint.moveTo(l,tl);paint.lineTo(r,tr);paint.lineTo(r,br);paint.lineTo(l,bl);
    }
    paint.closePath();paint.clip();
    const top=Math.min(tl,tr),height=Math.max(bl,br)-top;
    paint.drawImage(image,sx*4,sy*4,sw*4,sh*4,l,top,r-l,height);
    const shade=paint.createLinearGradient(l,0,r,0);
    shade.addColorStop(0,'#1c1022aa');shade.addColorStop(.15,'#20162633');
    shade.addColorStop(.87,'#20162633');shade.addColorStop(1,'#1c1022aa');
    paint.fillStyle=shade;paint.fillRect(l,top,r-l,height);
    paint.strokeStyle='#1f1618';paint.lineWidth=2;paint.stroke();
    paint.restore();
  }
  function draw(id,bg,exits){
    if(id==='zellenflur'){
      // Frame the single level at the same door height as the adjoining rooms.
      ctx.drawImage(bg,0,135,1672,806,0,0,1672,941);
      if(inventory.isolationUnlocked()){
        const cell=picture(rooms.isolation.art);
        if(cell.naturalWidth)paintView(ctx,cell,[null,234,25,82,204,147,198,69.5,69.5,191,191]);
      }
      return true;
    }
    if(id!=='wache'&&id!=='isolation'&&!leaves[id]&&!views[id]){
      ctx.drawImage(bg,0,0,1672,941);
      return true;
    }
    if(id!==cachedRoom){
      const sheet=picture('zimmertueren.webp');
      const windows=views[id]||[];
      const sources=windows.map(viewSource);
      const scenes=sources.map(src=>picture(src));
      const cell=id==='isolation'?picture(rooms.gummizelle.art):null;
      const wcDoor=id==='wache'?picture(rooms.wachwc.art):null;
      if(wcDoor&&!wcDoor.complete)return false;
      if(cell&&!cell.complete)return false;
      if(!sheet.complete||scenes.some(img=>!img.complete))return false;
      layer??=document.createElement('canvas');
      layer.width=1672;layer.height=941;
      const paint=layer.getContext('2d');
      paint.drawImage(bg,0,0,1672,941);
      if(wcDoor?.naturalWidth){
        // Reverse the WC door leaf, fitting both sloping lintels and thresholds.
        for(let x=0;x<192;x++){
          const u=x/191,top=Math.round(201-32*u),bottom=Math.round(719+38*u);
          const sourceTop=249-19*u;
          paint.drawImage(wcDoor,298-195*u,sourceTop,1,784+10*u-sourceTop,
            1397+x,top,1,bottom-top);
        }
      }
      const width=sheet.naturalWidth/4;
      const doors=width?leaves[id]||[]:[];
      for(const [type,l,r,tl,tr,bl,br] of doors){
        // Fit each column between lintel and threshold, even when the two edges differ in height.
        const span=4*(r-l);
        for(let i=0;i<span;i++){
          const t=i/span;
          const y=Math.round(4*(tl+(tr-tl)*t));
          const bottom=Math.round(4*(bl+(br-bl)*t));
          paint.drawImage(sheet,width*(type+t),0,width/span,sheet.naturalHeight,4*l+i,y,1,bottom-y);
        }
      }
      scenes.forEach((img,i)=>{
        if(img.naturalWidth)paintView(paint,img,windows[i]);
        pictures.delete(sources[i]);
      });
      if(id==='treppenhaus'){
        // Keep the tip of the handrail in front of the open landing.
        paint.save();
        paint.clip(new Path2D('M1250 198L1298 213L1297 225L1250 211Z'));
        paint.drawImage(bg,0,0,1672,941);
        paint.restore();
      }
      if(id==='badflur'){
        // Replace the frozen drips with neighbouring tiles and undisturbed water.
        paint.drawImage(bg,868,602,8,91,881,602,8,91);
        paint.drawImage(bg,847,682,24,12,873,682,24,12);
        paint.drawImage(bg,864,704,40,8,864,694,40,8);
      }
      cachedRoom=id;
    }
    ctx.drawImage(layer,0,0);
    return true;
  }
  function prepare(id){
    if(id===cachedRoom)return;
    if(id==='wache')picture(rooms.wachwc.art);
    if(leaves[id]||views[id])picture('zimmertueren.webp');
    for(const view of views[id]||[])picture(viewSource(view));
  }
  return {draw,prepare,background:id=>cachedRoom===id?layer:null};
})();
