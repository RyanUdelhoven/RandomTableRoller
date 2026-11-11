import * as CANNON from 'cannon-es';

export const diceRestitution = .8;
export const wallRestitution = .8;
export const contactFriction = .3;
export const throwSpeedMultiplier = 1.5;
export const rollingDiceScale = 1.5;
export const rollingDiceRadius = 1.3;
export const collisionShellScale = 1.025;
export const sleepSpeedLimit = .15;
export const sleepTimeLimit = .75;
export const physicsTimeStep = 1 / 120;
export const maxPhysicsSubSteps = 8;

export function createPhysicsWorld() {
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -24, 0), allowSleep: true });
  world.solver.iterations = 120;
  world.solver.tolerance = 1e-7;
  world.defaultContactMaterial.friction = contactFriction;
  world.defaultContactMaterial.restitution = diceRestitution;
  const physicsMaterial = new CANNON.Material('dice');
  const wallMaterial = new CANNON.Material('walls');
  const diceContact = new CANNON.ContactMaterial(physicsMaterial, physicsMaterial, {
    friction: contactFriction, restitution: diceRestitution,
  });
  const wallContact = new CANNON.ContactMaterial(physicsMaterial, wallMaterial, {
    friction: 0, restitution: wallRestitution,
  });
  world.addContactMaterial(diceContact);
  world.addContactMaterial(wallContact);
  function setBounce(value) {
    if (!Number.isFinite(value)) return world.defaultContactMaterial.restitution;
    const bounce = Math.max(0, Math.min(1.2, value));
    world.defaultContactMaterial.restitution = bounce;
    diceContact.restitution = bounce;
    wallContact.restitution = bounce;
    return bounce;
  }
  return { world, physicsMaterial, wallMaterial, setBounce };
}

export function setViewportBounds(world, wallMaterial, width, depth, previous = []) {
  for (const body of previous) world.removeBody(body);
  const boundaries = [];
  const plane = (position, normal, material) => {
    const body = new CANNON.Body({ mass: 0, material, shape: new CANNON.Plane(), position });
    body.quaternion.setFromVectors(new CANNON.Vec3(0, 0, 1), normal);
    world.addBody(body);
    boundaries.push(body);
  };
  // Vertical planes have no ledges, ceiling, or friction to catch a falling die.
  plane(new CANNON.Vec3(0, 0, 0), new CANNON.Vec3(0, 1, 0));
  plane(new CANNON.Vec3(-width / 2, 0, 0), new CANNON.Vec3(1, 0, 0), wallMaterial);
  plane(new CANNON.Vec3(width / 2, 0, 0), new CANNON.Vec3(-1, 0, 0), wallMaterial);
  plane(new CANNON.Vec3(0, 0, -depth / 2), new CANNON.Vec3(0, 0, 1), wallMaterial);
  plane(new CANNON.Vec3(0, 0, depth / 2), new CANNON.Vec3(0, 0, -1), wallMaterial);
  return boundaries;
}

export function createRollingShape(shape) {
  return new CANNON.ConvexPolyhedron({
    vertices: shape.vertices.map(p => p.scale(rollingDiceScale)),
    faces: shape.faces.map(face => [...face]),
  });
}
export function rollingSpawn(index, count, width, depth, origin = {x:0,z:0}) {
  const margin = rollingDiceRadius + .05, spacing = margin * 2;
  const columns = Math.min(3, count, Math.max(1, Math.floor((width - margin * 2) / spacing) + 1));
  const rows = Math.min(Math.ceil(count / columns), Math.max(1, Math.floor((depth - margin * 2) / spacing) + 1));
  const slots = columns * rows, slot = index % slots;
  const halfX = (columns - 1) * spacing / 2, halfZ = (rows - 1) * spacing / 2;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const x = clamp(origin.x, -width/2 + margin + halfX, width/2 - margin - halfX);
  const z = clamp(origin.z, -depth/2 + margin + halfZ, depth/2 - margin - halfZ);
  return new CANNON.Vec3(x + (slot % columns) * spacing - halfX, 2.2 + Math.floor(index / slots) * spacing, z + Math.floor(slot / columns) * spacing - halfZ);
}

// Uniform rotation in 3D; independently uniform Euler angles favor certain orientations.
export function randomOrientation(random = Math.random) {
  const u=random(),a=2*Math.PI*random(),b=2*Math.PI*random();
  const r=Math.sqrt(1-u),s=Math.sqrt(u);
  return new CANNON.Quaternion(r*Math.sin(a),r*Math.cos(a),s*Math.sin(b),s*Math.cos(b));
}
