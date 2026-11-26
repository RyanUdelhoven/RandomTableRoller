import test from 'node:test';
import assert from 'node:assert/strict';
import * as CANNON from 'cannon-es';
import * as THREE from 'three';
import { polyhedron, faceLabelLayout } from '../src/dice.js';
import { randomOrientation, createPhysicsWorld, createRollingShape, rollingSpawn, rollingDiceScale, rollingDiceRadius, setViewportBounds, physicsTimeStep, collisionShellScale, sleepSpeedLimit, sleepTimeLimit, throwSpeedMultiplier, diceLinearDamping, diceAngularDamping } from '../src/physics.js';

const sides = [4, 6, 8, 10, 12, 20];
const models = new Map(sides.map(n => [n, polyhedron(n)]));

test('bevels preserve numbered faces and produce closed outward collision hulls', () => {
  for (const [n, model] of models) {
    assert.equal(model.faces.length, n);
    assert.ok(model.shape.faces.length > n, `D${n} has edge/corner bevels`);
    const edges = new Map();
    model.shape.faces.forEach((face, index) => {
      const normal = model.shape.faceNormals[index];
      const anchor = model.shape.vertices[face[0]];
      assert.ok(normal.dot(anchor) > 0, `D${n} outward normal`);
      for (const p of model.shape.vertices) {
        assert.ok(normal.dot(p) - normal.dot(anchor) < 1e-5, `D${n} convex shell`);
      }
      for (let i = 0; i < face.length; i++) {
        const key = [face[i], face[(i + 1) % face.length]].sort((a,b) => a-b).join(':');
        edges.set(key, (edges.get(key) ?? 0) + 1);
      }
    });
    assert.ok([...edges.values()].every(count => count === 2), `D${n} watertight shell`);
    for (let i = 0; i < model.points.length; i++) {
      assert.ok(Math.abs(model.shape.vertices[i].length() - model.points[i].length() * collisionShellScale) < 1e-6);
    }
  }
});

function simulate({ count, seed, width, depth, speed, height = 2.2 }) {
  let rng = seed;
  const random = () => ((rng = (1664525 * rng + 1013904223) >>> 0) / 4294967296);
  const { world, physicsMaterial, wallMaterial } = createPhysicsWorld();
  setViewportBounds(world, wallMaterial, width, depth);
  const bodies = Array.from({ length: count }, (_, i) => {
    const body = new CANNON.Body({ mass: 1, sleepSpeedLimit, sleepTimeLimit, linearDamping: diceLinearDamping, angularDamping: diceAngularDamping, material: physicsMaterial, shape: createRollingShape(models.get(sides[i % 6]).shape) });
    body.position.copy(rollingSpawn(i,count,width,depth));
    body.position.y += height - 2.2;
    body.quaternion.copy(randomOrientation(random));
    body.velocity.set(speed * throwSpeedMultiplier, 2 + random() * 2, -speed * throwSpeedMultiplier);
    body.angularVelocity.set((random() - .5) * 22, (random() - .5) * 22, (random() - .5) * 22);
    world.addBody(body);
    return body;
  });
  const active = new Set(bodies);
  let elapsed = 0;
  for (; elapsed < 30 && active.size; elapsed += physicsTimeStep) {
    world.step(physicsTimeStep);
    for (const body of active) {
      assert.ok(Math.abs(body.position.x) < width / 2 + .05, 'contained horizontally');
      assert.ok(Math.abs(body.position.z) < depth / 2 + .05, 'contained vertically on screen');
      assert.ok(body.position.y > -.05, 'stays above floor');
      if (body.sleepState === CANNON.Body.SLEEPING) {
        assert.ok(body.velocity.length() < sleepSpeedLimit && body.angularVelocity.length() < sleepSpeedLimit, 'truly at rest before gathering');
        world.removeBody(body);
        active.delete(body);
      }
    }
  }
  assert.equal(active.size, 0, `seed ${seed}: all ${count} dice settle within 30s`);
  return elapsed;
}

for (const scenario of [
  { count: 6, seed: 1, width: 20, depth: 12, speed: 6 },
  { count: 12, seed: 42, width: 20, depth: 12, speed: 6 },
  { count: 12, seed: 123, width: 9.3, depth: 11.2, speed: 20 },
  { count: 6, seed: 77, width: 10, depth: 8, speed: 12, height: 10 },
]) {
  test(`${scenario.count} mixed dice settle: seed ${scenario.seed}, throw ${scenario.speed}`, t => {
    t.diagnostic(`settled in ${simulate(scenario).toFixed(2)} simulated seconds`);
  });
}

test('numeral rectangles use the 80% inset and stay inside every numbered face', () => {
  for (const [n, model] of models) for (const face of model.faces) for (const aspect of [.55, .8, 1.4]) {
    const layout = faceLabelLayout(face, aspect);
    assert.ok(layout.width > 0 && layout.height > 0);
    assert.ok(Math.abs(layout.width/layout.height-aspect) < 1e-8);
    const u = new THREE.Vector3(1,0,0).applyQuaternion(layout.quaternion);
    const v = new THREE.Vector3(0,1,0).applyQuaternion(layout.quaternion);
    const polygon = face.vertices.map(p=>{const offset=p.clone().sub(face.center);return {x:offset.dot(u),y:offset.dot(v)};});
    let touchesInset=false;
    for(let i=0;i<polygon.length;i++){
      const a=polygon[i],b=polygon[(i+1)%polygon.length],nx=b.y-a.y,ny=a.x-b.x;
      const limit=.8*(nx*a.x+ny*a.y);
      const extent=Math.abs(nx)*layout.width/2+Math.abs(ny)*layout.height/2;
      assert.ok(extent <= limit+1e-7, `D${n} label fits the 80% face boundary`);
      if(Math.abs(extent-limit)<1e-7)touchesInset=true;
    }
    assert.ok(touchesInset, `D${n} glyph is maximized instead of needlessly small`);
  }
});
test('D4 has four elongated numbered sides and unnumbered tapered ends',()=>{
  const model=models.get(4);
  assert.equal(model.faces.length,4);
  for(const face of model.faces){assert.equal(face.vertices.length,4);assert.ok(Math.abs(face.normal.y)<1e-6);}
  assert.ok(Math.max(...model.points.map(p=>p.y))-Math.min(...model.points.map(p=>p.y))>1.5);
  assert.ok(model.shape.faces.length>4);
});

test('larger rolling colliders match the visual scale without changing result geometry',()=>{
  for(const model of models.values()){
    const before=model.shape.vertices.map(v=>v.clone());
    const rolling=createRollingShape(model.shape);
    for(let i=0;i<before.length;i++){
      assert.ok(Math.abs(rolling.vertices[i].length()-before[i].length()*rollingDiceScale)<1e-6);
      assert.ok(model.shape.vertices[i].distanceTo(before[i])<1e-10);
    }
  }
});
test('enlarged dice spawn separated and inside the viewport, including near corners',()=>{
  for(const [width,depth] of [[9.3,11.2],[6,8],[20,12]]){
    const positions=Array.from({length:12},(_,i)=>rollingSpawn(i,12,width,depth,{x:width/2,z:-depth/2}));
    for(let i=0;i<positions.length;i++){
      assert.ok(Math.abs(positions[i].x)<width/2-rollingDiceRadius);
      assert.ok(Math.abs(positions[i].z)<depth/2-rollingDiceRadius);
      for(let j=0;j<i;j++)assert.ok(positions[i].distanceTo(positions[j])>=2*rollingDiceRadius+.099);
    }
  }
});

test('the collision buffer surrounds every rotating die and twelve dice stop promptly',()=>{
  for (const model of models.values()) for (const vertex of createRollingShape(model.shape).vertices) {
    assert.ok(vertex.length() <= rollingDiceRadius, 'spawn spacing includes the complete buffered collider');
  }
  assert.ok(simulate({count:12,seed:1,width:20,depth:12,speed:6}) < 12, 'the seeded crowded roll no longer lingers');
});

test('random starting rotations are normalized and distribute directions evenly',()=>{
  let seed=702;const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const sums=[0,0,0],squares=[0,0,0];
  for(let i=0;i<10000;i++){
    const q=randomOrientation(random);
    assert.ok(Math.abs(q.x*q.x+q.y*q.y+q.z*q.z+q.w*q.w-1)<1e-10);
    const v=q.vmult(new CANNON.Vec3(0,1,0));
    [v.x,v.y,v.z].forEach((n,j)=>{sums[j]+=n;squares[j]+=n*n;});
  }
  for(let j=0;j<3;j++){assert.ok(Math.abs(sums[j]/10000)<.025);assert.ok(Math.abs(squares[j]/10000-1/3)<.025);}
});

test('dice, walls, and floor use fixed 80% restitution',()=>{
  const {world,physicsMaterial,wallMaterial}=createPhysicsWorld();
  const diceContact=world.getContactMaterial(physicsMaterial,physicsMaterial);
  const wallContact=world.getContactMaterial(physicsMaterial,wallMaterial);
  assert.equal(world.defaultContactMaterial.restitution,.8);
  assert.equal(diceContact.restitution,.8);
  assert.equal(wallContact.restitution,.8);
  assert.equal(diceContact.friction,.3);
  assert.equal(wallContact.friction,0);
});
