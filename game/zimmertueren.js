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
    badflur:[[green,87,129,70,77,184,176],[clinic,287,335,77,68,176,184]],
    partybad:[[green,26,68,66,72,178,177]],
    schlafsaal:[[steel,358,403,55,55,191,191]],
    telefon:[[oak,108,155,69,75,192,192],[green,351,402,76,61,193,194]],
    fernsehen:[[oak,15,56,59,66,188,181]],
    spielrunde:[[green,12,52,45,53,179,174]],
    zelt:[[oak,25,66,62,69,191,187]],
    bar:[[green,21,68,54,59,192,190]],
    malzimmer:[[green,26,73,53,59,197,192]],
    wache:[[steel,346,395,52,40,179,190]],
    waschraum:[[green,26,69,50,59,190,187],[steel,343,396,59,46,186,190]],
    zellenflur:[[clinic,74,114,105,114,198,195],[oak,302,344,112,104,197,197]],
    gedenken:[[oak,25,68,74,82,199,196]],
    personal:[[green,360,400,100,95,194,194]],
  };
  // Open sightlines: target, crop in the target painting, opening in this scene.
  const views={
    westflur:[['galerie',159,10,109,225,357,402,87,76,194,196]],
    galerie:[['hinterflur',133,10,100,225,281,315,94,86,184,184]],
    hinterflur:[['galerie',162,9,102,226,11,57,68,80,196,190],
                ['ostflur',167,12,105,222,84,127,81,82,191,189]],
    ostflur:[['treppenhaus',147,49,85,185,102,139,96,98,189,190]],
    kellerflur:[['treppenhaus',148,41,95,193,17,54,85,91,188,186]],
    kammer:[['zellenflur',112,14,106,221,24,71,74,78,183,181]],
    schacht:[['direktor',272,25,96,210,46,80,89,101,187,182],
             ['gummizelle',144,6,94,228,335,375,103,92,182,188]],
  };
  let cachedRoom,layer;
  function paintView(paint,image,[,sx,sy,sw,sh,l,r,tl,tr,bl,br]){
    paint.save();
    paint.scale(4,4);
    paint.beginPath();
    paint.moveTo(l,tl);paint.lineTo(r,tr);paint.lineTo(r,br);paint.lineTo(l,bl);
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
  function draw(id,bg){
    if(!leaves[id]&&!views[id]){
      ctx.drawImage(bg,0,0,1672,941);
      return true;
    }
    if(id!==cachedRoom){
      const sheet=picture('zimmertueren.webp');
      const windows=views[id]||[];
      const scenes=windows.map(([to])=>picture(rooms[to].art));
      if(!sheet.complete||scenes.some(img=>!img.complete))return false;
      layer??=document.createElement('canvas');
      layer.width=1672;layer.height=941;
      const paint=layer.getContext('2d');
      paint.drawImage(bg,0,0,1672,941);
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
        pictures.delete(rooms[windows[i][0]].art);
      });
      cachedRoom=id;
    }
    ctx.drawImage(layer,0,0);
    return true;
  }
  function prepare(id){
    if(id===cachedRoom)return;
    if(leaves[id]||views[id])picture('zimmertueren.webp');
    for(const [to] of views[id]||[])picture(rooms[to].art);
  }
  return {draw,prepare};
})();
