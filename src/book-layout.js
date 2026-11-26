export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
}
const overlap = (a, b) => Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)) * Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));

// Score many random positions, preferring clear space around the foreground controls.
// Rotation is included in the bounds so card corners stay inside the viewing area.
export function scatterCards(width, height, cards, obstacle, seed) {
  const random=seededRandom(seed),placed=[],margin=8;
  for (const card of cards) {
    const angle=(random()-.5)*12,rad=Math.abs(angle)*Math.PI/180;
    const boxWidth=Math.abs(card.width*Math.cos(rad))+Math.abs(card.height*Math.sin(rad));
    const boxHeight=Math.abs(card.height*Math.cos(rad))+Math.abs(card.width*Math.sin(rad));
    const availableX=Math.max(0,width-boxWidth-margin*2),availableY=Math.max(0,height-boxHeight-margin*2);
    let best=null;
    for(let i=0;i<120;i++) {
      const candidate={x:margin+random()*availableX,y:margin+random()*availableY,width:boxWidth,height:boxHeight};
      const score=overlap(candidate,obstacle)*12+placed.reduce((sum,p)=>sum+overlap(candidate,p)*2,0);
      if(!best||score<best.score)best={...candidate,score};
    }
    placed.push({...best,angle});
  }
  return placed.map((box,i)=>({x:box.x+(box.width-cards[i].width)/2,y:box.y+(box.height-cards[i].height)/2,width:cards[i].width,height:cards[i].height,angle:box.angle}));
}

// Ready dice are three times their former scale; the wider cup grows with the load.
// On very small surfaces the entire assembly scales down together to stay usable.
export function cupPresentation(count, baseScale, availablePixels) {
  const radialScale=1.6+.65*Math.sqrt(Math.max(0,count-1));
  const fitScale=Math.min(baseScale,Math.max(60,availablePixels)/(2.1*radialScale*60));
  return {diceScale:1.65*fitScale,cupRadius:radialScale*fitScale,cupHeight:1.3*fitScale,baseScale:fitScale};
}
