import * as THREE from 'three';

export const numeralInk = '#fff3d8';
export const diceIconColor = '#171015';

export function makeMarbleMaterial(seed = Math.random() * 10000) {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: .55, metalness: .03, specularIntensity: .25,
    clearcoat: .12, clearcoatRoughness: .6,
  });
  // Chosen before the mesh is shown; stable across motion and shrinking.
  material.userData.marbleSeed = seed;
  material.onBeforeCompile = shader => {
    shader.uniforms.uMarbleSeed = { value: seed };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMarblePosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMarblePosition = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMarblePosition;
      uniform float uMarbleSeed;
      float marbleHash(vec3 p) {
        p = fract(p * .1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      float marbleNoise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(marbleHash(i), marbleHash(i+vec3(1,0,0)), f.x),
                       mix(marbleHash(i+vec3(0,1,0)), marbleHash(i+vec3(1,1,0)), f.x), f.y),
                   mix(mix(marbleHash(i+vec3(0,0,1)), marbleHash(i+vec3(1,0,1)), f.x),
                       mix(marbleHash(i+vec3(0,1,1)), marbleHash(i+vec3(1,1,1)), f.x), f.y), f.z);
      }
      float marbleFbm(vec3 p) {
        return .55*marbleNoise(p) + .28*marbleNoise(p*2.07+7.3) + .12*marbleNoise(p*4.13+19.1) + .05*marbleNoise(p*8.21);
      }
    `).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 mp = vMarblePosition * 4.0 + vec3(uMarbleSeed, uMarbleSeed*.37, uMarbleSeed*.71);
      float warp = marbleFbm(mp*.8);
      float vein = 1.0-smoothstep(.025,.23,abs(sin(mp.x*1.9+mp.z*.8+warp*8.0)));
      float branch = (1.0-smoothstep(.015,.07,abs(sin(mp.y*2.1+mp.z*1.3+marbleFbm(mp+8.0)*9.0))))*.35;
      vec3 blackStone = vec3(.009,.010,.014) + marbleNoise(mp*2.0)*.009;
      vec3 redStone = mix(vec3(.20,.003,.009),vec3(.58,.016,.026),marbleNoise(mp+21.0));
      diffuseColor.rgb = mix(blackStone,redStone,max(vein,branch));
    `);
  };
  material.customProgramCacheKey = () => 'black-red-marble-v1';
  return material;
}
