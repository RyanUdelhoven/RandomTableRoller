import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { collisionShellScale } from './physics.js';
import { makeMarbleMaterial, numeralInk } from './dice-material.js';

// Merge coplanar hull triangles into numbered polygon faces.
export function hull(points) {
  const faces=[];
  for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++)for(let c=b+1;c<points.length;c++){
    let n=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]));
    if(n.length()<1e-6)continue;n.normalize();let dist=n.dot(points[a]);
    const sides=points.map(p=>n.dot(p)-dist);
    if(sides.some(v=>v>1e-5)&&sides.some(v=>v< -1e-5))continue;
    if(dist<0){n.negate();dist=-dist;}
    if(faces.some(f=>f.normal.dot(n)>.99999))continue;
    const ids=points.map((p,i)=>Math.abs(n.dot(p)-dist)<1e-5?i:-1).filter(i=>i>=0);
    const center=ids.reduce((v,i)=>v.add(points[i]),new THREE.Vector3()).divideScalar(ids.length);
    const u=points[ids[0]].clone().sub(center).normalize(),v=n.clone().cross(u);
    ids.sort((i,j)=>Math.atan2(points[i].clone().sub(center).dot(v),points[i].clone().sub(center).dot(u))-Math.atan2(points[j].clone().sub(center).dot(v),points[j].clone().sub(center).dot(u)));
    faces.push({normal:n,center,ids});
  }
  return faces;
}
export function polyhedron(sides) {
  let geometry;
  if(sides===6)geometry=new THREE.BoxGeometry(.86,.86,.86);
  if(sides===8)geometry=new THREE.OctahedronGeometry(.69);
  if(sides===12)geometry=new THREE.DodecahedronGeometry(.65);
  if(sides===20)geometry=new THREE.IcosahedronGeometry(.67);
  let points=[];
  if(sides===4){
    // Four long numbered sides with tapered, unnumbered ends (crystal/barrel D4).
    for(const y of [-.44,.44])for(const [x,z] of [[-.34,-.34],[.34,-.34],[.34,.34],[-.34,.34]])points.push(new THREE.Vector3(x,y,z));
    points.push(new THREE.Vector3(0,-.84,0),new THREE.Vector3(0,.84,0));
  }else if(sides===10){
    const antiprism=[];
    for(let i=0;i<5;i++)for(let row=0;row<2;row++){const a=(i+row*.5)*Math.PI*2/5;antiprism.push(new THREE.Vector3(Math.cos(a),row?.55:-.55,Math.sin(a)));}
    points=hull(antiprism).map(f=>f.normal.clone().divideScalar(f.normal.dot(f.center)));
    // Ten equal kite faces with a slightly taller 45:55 width-to-height profile.
    const radial=Math.max(...points.map(p=>Math.hypot(p.x,p.z))),height=Math.max(...points.map(p=>Math.abs(p.y)));
    // Allow for the bevel shortening the two poles more than the equator.
    const halfWidth=.74,halfHeight=.934;
    points.forEach(p=>{p.x*=halfWidth/radial;p.z*=halfWidth/radial;p.y*=halfHeight/height;});
  }else{const p=geometry.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);if(!points.some(q=>q.distanceTo(v)<1e-5))points.push(v);}geometry.dispose();}
  const hullFaces=hull(points);
  const faces=hullFaces.filter(f=>sides!==4||Math.abs(f.normal.y)<1e-5).map(f=>({...f,vertices:f.ids.map(id=>points[id].clone())}));
  // Inset each face's vertices toward its center, creating narrow edge and corner bevels.
  // Keep the original numbered face normals, so bevels never become extra outcomes.
  const bevelPoints=hullFaces.flatMap(f=>f.ids.map(id=>points[id].clone().lerp(f.center,.08)));
  const bevelFaces=hull(bevelPoints),positions=[];
  for(const f of bevelFaces)for(let i=1;i<f.ids.length-1;i++)for(const id of [f.ids[0],f.ids[i],f.ids[i+1]])positions.push(...bevelPoints[id].toArray());
  const meshGeometry=new THREE.BufferGeometry();meshGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));meshGeometry.computeVertexNormals();
  // The enlarged invisible shell keeps a visible gap between contacting dice.
  const shape=new CANNON.ConvexPolyhedron({vertices:bevelPoints.map(p=>new CANNON.Vec3(p.x*collisionShellScale,p.y*collisionShellScale,p.z*collisionShellScale)),faces:bevelFaces.map(f=>f.ids)});
  return {geometry:meshGeometry,shape,faces,points:bevelPoints};
}
const numeralFont='600 180px Arial';
function drawNumeral(number,ink){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font=numeralFont;
  const metrics=ctx.measureText(String(number)),left=-metrics.actualBoundingBoxLeft,right=metrics.actualBoundingBoxRight,top=-metrics.actualBoundingBoxAscent;
  const underline=number===6||number===9,bottom=Math.max(metrics.actualBoundingBoxDescent,underline?16:0);
  canvas.width=Math.ceil(right-left)+8;canvas.height=Math.ceil(bottom-top)+8;
  ctx.font=numeralFont;ctx.fillStyle=ink;ctx.strokeStyle='#050307';ctx.lineWidth=4;ctx.lineJoin='round';ctx.textAlign='left';ctx.textBaseline='alphabetic';
  const baseline=4-top;ctx.strokeText(String(number),4-left,baseline);ctx.fillText(String(number),4-left,baseline);
  if(underline)ctx.fillRect(4+(right-left)*.2,baseline+8,(right-left)*.6,7);
  return canvas;
}
let uniformNumeralScale;
function getUniformNumeralScale(){
  if(uniformNumeralScale!==undefined)return uniformNumeralScale;
  const reference=polyhedron(20);
  // One physical font scale, chosen to fit every D20 face, including two-digit values.
  uniformNumeralScale=Math.min(...reference.faces.map((face,i)=>{
    const canvas=drawNumeral(i+1,'#000');
    return faceLabelLayout(face,canvas.width/canvas.height).height/canvas.height;
  }));
  reference.geometry.dispose();
  return uniformNumeralScale;
}
export function makeDie(style){
  const model=polyhedron(style.sides),mesh=new THREE.Group();
  const core=new THREE.Mesh(model.geometry,makeMarbleMaterial());core.castShadow=true;core.receiveShadow=true;mesh.add(core);
  const scale=getUniformNumeralScale();
  model.faces.forEach((face,i)=>{
    const canvas=drawNumeral(i+1,numeralInk),texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const label=new THREE.Mesh(new THREE.PlaneGeometry(canvas.width*scale,canvas.height*scale),new THREE.MeshBasicMaterial({map:texture,toneMapped:false,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    label.position.copy(face.center).addScaledVector(face.normal,.002);label.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),face.normal);mesh.add(label);
  });
  return {mesh,style,model,body:null,value:0};
}

export function faceLabelLayout(face,aspect){
  const quaternion=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),face.normal);
  const u=new THREE.Vector3(1,0,0).applyQuaternion(quaternion),v=new THREE.Vector3(0,1,0).applyQuaternion(quaternion);
  const polygon=face.vertices.map(p=>{const offset=p.clone().sub(face.center);return {x:offset.dot(u),y:offset.dot(v)};});
  let height=Infinity;
  for(let i=0;i<polygon.length;i++){
    const a=polygon[i],b=polygon[(i+1)%polygon.length],nx=b.y-a.y,ny=a.x-b.x;
    const distance=nx*a.x+ny*a.y;
    const support=(Math.abs(nx)*aspect+Math.abs(ny))/2;
    height=Math.min(height,.8*distance/support);
  }
  return {width:height*aspect,height,quaternion};
}
