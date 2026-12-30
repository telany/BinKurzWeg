// Distances in metres, speeds in m/s, lateral coordinates in road half-widths.
const championship=(()=>{
  const length=1240;
  // Apex, half-length, signed curvature, suggested dry speed.
  const turns=[[208,98,1,39],[410,85,-.76,47],[635,118,-1.2,33],[850,75,.7,49],[982,74,-.86,43]];
  function bend(at){
    const s=at%length;
    for(const [mid,radius,k] of turns){
      if(Math.abs(s-mid)<radius)return k*Math.cos((s-mid)/radius*Math.PI/2);
    }
    return 0;
  }
  function advice(at){
    const s=at%length;
    return turns.find(([mid,r])=>s>mid-r-95 && s<mid+25);
  }
  const pace=[22,22.9,23.8,24.7,25.6,26.7,28,30,33];
  function field(grid){
    return pace.map((target,i)=>{
      const slot=i+(i>=grid-1?1:0);
      return {at:(grid-1-slot)*7,lane:slot%2? .43:-.43,paint:i,
        pace:25/target,speed:0,contact:-5,delay:0,served:false,
        mistake:length*(1+Math.random())};
    });
  }
  function advance(cars,dt,wet,yellow){
    for(const car of cars){
      if(car.at>=3*length)continue;
      if(car.at>=2*length && !car.served){
        car.served=true;car.delay=3.7+car.paint*.16;
      }
      if(car.delay>0){car.delay=Math.max(0,car.delay-dt);car.speed=0;continue}
      const curve=bend(car.at+30);
      const error=car.at>car.mistake && car.at<car.mistake+42;
      const front=cars.find(c=>c!==car && !c.delay && c.at>car.at && c.at-car.at<19 && Math.abs(c.lane-car.lane)<.39);
      const line=error? .94:front?(front.lane>0?-.53:.53):curve*.36+Math.sin(car.at/69+car.paint*2)*.34;
      car.lane+=clamp(line-car.lane,-dt*.76,dt*.76);
      const target=yellow?27:error?22:(62-Math.abs(curve)*23)*car.pace*(wet? .83:1);
      car.speed+=clamp(target-car.speed,-dt*31,dt*16);
      car.at+=dt*car.speed;
    }
  }
  function obstacles(){
    return [
      {at:340,lane:-.39,type:'Öl'},
      {at:770,lane:.42,type:'Trümmer'},
      {at:length+290,lane:.12,type:'Öl'},
      {at:length+740,lane:-.5,type:'Trümmer'},
      {at:2*length+465,lane:.44,type:'Öl'},
      {at:2*length+1080,lane:0,type:'Charlie'}
    ];
  }
  // Charlie owns P1 but takes no physical slot on the starting grid.
  const rank=carsAhead=>2+carsAhead;
  return {length,bend,advice,field,advance,obstacles,rank,grid:t=>1+pace.filter(p=>p<t).length};
})();
