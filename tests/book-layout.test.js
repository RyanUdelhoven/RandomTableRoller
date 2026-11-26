import test from 'node:test';
import assert from 'node:assert/strict';
import { scatterCards, cupPresentation } from '../src/book-layout.js';
import { polyhedron } from '../src/dice.js';

test('randomized card corners stay in the viewing area, including compact layouts',()=>{
  for(const [width,height,cardWidth,cardHeight] of [[1000,620,205,210],[600,450,140,110],[214,640,70,85]]){
    const cards=Array.from({length:5},()=>({width:cardWidth,height:cardHeight}));
    for(let seed=1;seed<=50;seed++){
      const layout=scatterCards(width,height,cards,{x:width/2-100,y:40,width:200,height:height-170},seed);
      for(const p of layout){
        const a=p.angle*Math.PI/180,halfX=(Math.abs(p.width*Math.cos(a))+Math.abs(p.height*Math.sin(a)))/2;
        const halfY=(Math.abs(p.height*Math.cos(a))+Math.abs(p.width*Math.sin(a)))/2;
        const cx=p.x+p.width/2,cy=p.y+p.height/2;
        assert.ok(cx-halfX>=7.99&&cx+halfX<=width-7.99);
        assert.ok(cy-halfY>=7.99&&cy+halfY<=height-7.99);
      }
    }
  }
});
test('card positions vary between scenes and remain stable within a scene',()=>{
  const args=[1000,620,Array.from({length:5},()=>({width:160,height:130})),{x:350,y:150,width:300,height:300}];
  assert.deepEqual(scatterCards(...args,42),scatterCards(...args,42));
  assert.notDeepEqual(scatterCards(...args,42),scatterCards(...args,43));
  for(const p of scatterCards(...args,42)){
    assert.ok(p.x+p.width<350||p.x>650||p.y+p.height<150||p.y>450,'prefer clear space around the foreground');
  }
});
test('ready dice triple their former scale and the cup grows to fit the load',()=>{
  for(const count of [1,3,6,12]){
    const p=cupPresentation(count,.78,1000);
    assert.ok(Math.abs(p.diceScale/(.55*.78)-3)<1e-10);
    assert.ok(p.cupRadius>p.diceScale*.74);
  }
  assert.ok(cupPresentation(12,.78,1000).cupRadius>cupPresentation(1,.78,1000).cupRadius);
  const compact=cupPresentation(12,.78,180);
  assert.ok(compact.cupRadius*2.1*60<=180.001);
  assert.ok(compact.diceScale>0&&compact.baseScale<.78);
});
test('D10 keeps ten kite outcomes with an approximately 45:55 profile',()=>{
  const model=polyhedron(10),extent=axis=>Math.max(...model.points.map(p=>p[axis]))-Math.min(...model.points.map(p=>p[axis]));
  assert.equal(model.faces.length,10);
  assert.ok(model.faces.every(face=>face.vertices.length===4));
  for(const axis of ['x','z']){
    const ratio=extent(axis)/extent('y');
    assert.ok(ratio>.77&&ratio<.84,`${axis} width-to-height ratio: ${ratio}`);
  }
  model.geometry.dispose();
});
