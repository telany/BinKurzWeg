// Painted openings measured in quarter-size scene coordinates.
// Each leaf is [material, left, right, topLeft, topRight, bottomLeft, bottomRight].
const roomDoors=(()=>{
  const green=0, oak=1, steel=2, clinic=3;
  const leaves={
    westflur:[[green,281,329,97,89,192,192]],
    galerie:[[clinic,99,136,88,94,185,184]],
    ostflur:[[green,355,404,94,87,192,190]],
    kueche:[[oak,374,408,61,51,185,192]],
    hinterflur:[[green,293,330,84,82,188,188]],
    kellerflur:[[green,99,149,91,91,184,184],[steel,273,319,90,90,183,183],[oak,361,403,91,85,184,189]],
    waschkueche:[[green,364,408,69,57,189,193]],
    lager:[[green,20,71,51,59,184,181]],
    werkstatt:[[steel,19,73,60,60,188,188],[steel,352,406,59,59,188,188]],
    wartung:[[steel,8,52,55,61,196,193],[steel,369,407,68,59,190,192]],
    partybad:[[green,25.5,68.25,65.5,70.75,177,175.25]],
    fernsehen:[[oak,15,56,59,66,188,181]],
    spielrunde:[[green,12,52,45,53,179,174]],
    malzimmer:[[green,26,73,53,59,197,192]],
    wache:[[steel,346,395,52,40,179,190]],
    personal:[[green,360,400,100,95,194,194]],
  };
  // Open sightlines: target, crop in the target painting, opening in this scene.
  const views={
    // The security gate belongs one room further along, at the cells.
    station:[['gitter',24,65,39,122,297,341.5,68,64,172,174]],
    telefon:[['badflur',171,15,86,219,23,71,66,74,193,192],
             ['waesche',229,5,96,228,356,401,75,64,191,193]],
    fernsehen:[['spielrunde',152,8,105,225,358,403,73,58,172,184]],
    // Keep the painted half-open leaves. Trace their hinges and lower edges in scene pixels.
    badflur:[
      ['patienten',151,7,97,228,16,59,63,70,187,181],
      ['bad',205,8,90,225,89,127,73,77,179,176,[356,294,507,308,507,702,360,714,422,682,422,335]],
      ['schlafsaal',250,8,95,225,291,333.5,76,71,176,179,[1166,306,1334,285,1334,718,1169,705,1223,680,1222,340]],
      ['telefon',205,3,106,232,362,403.5,70,64,181,186],
    ],
    westflur:[['galerie',159,10,109,225,357,402,87,76,194,196]],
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
        if(cell.naturalWidth)paintView(ctx,cell,[null,234,25,82,204,147,198,79,79,191,191]);
      }
      return true;
    }
    if(id!=='gedenken'&&id!=='isolation'&&!leaves[id]&&!views[id]){
      ctx.drawImage(bg,0,0,1672,941);
      return true;
    }
    if(id!==cachedRoom){
      const sheet=picture('zimmertueren.webp');
      const windows=views[id]||[];
      const sources=windows.map(viewSource);
      const scenes=sources.map(src=>picture(src));
      const cell=id==='isolation'?picture(rooms.gummizelle.art):null;
      const treatment=id==='gedenken'?picture(rooms.behandlung.art):null;
      if(treatment&&!treatment.complete)return false;
      if(cell&&!cell.complete)return false;
      if(!sheet.complete||scenes.some(img=>!img.complete))return false;
      layer??=document.createElement('canvas');
      layer.width=1672;layer.height=941;
      const paint=layer.getContext('2d');
      paint.drawImage(bg,0,0,1672,941);
      if(treatment?.naturalWidth){
        // Reverse the treatment room's right door and follow both lintels.
        const panel=document.createElement('canvas');
        panel.width=156;panel.height=555;
        const door=panel.getContext('2d');
        for(let y=0;y<555;y++){
          const shift=19*y/555;
          door.drawImage(treatment,1427+shift,198+y,175,1,0,y,156,1);
        }
        for(let x=0;x<156;x++){
          const u=x/156,top=Math.round(299+27*u);
          paint.drawImage(panel,155-x,4+45*u,1,542-64*u,101+x,top,1,789-top);
        }
      }
      if(cell?.naturalWidth){
        const x=exits.find(d=>d.to==='schacht').foot;
        paint.drawImage(cell,164,376,146,90,x-82,569,164,101);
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
    if(id==='gedenken')picture(rooms.behandlung.art);
    if(leaves[id]||views[id])picture('zimmertueren.webp');
    for(const view of views[id]||[])picture(viewSource(view));
  }
  return {draw,prepare,background:id=>cachedRoom===id?layer:null};
})();
