// Realistic office people for the Creative HQ, built from the Quaternius Ultimate Modular
// Men and Women packs (CC0). Every character in a pack shares one 62-bone skeleton, so a
// person is assembled from parts: a head, a body (torso), legs and feet, each from any outfit,
// then recoloured by material name. Pistols and helmets never come along.
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';

// The four parts of every modular character, by the node-name suffix the packs use.
const PARTS = ['Head', 'Body', 'Legs', 'Feet'];
const partOf = name => PARTS.find(p => new RegExp(`_${p}$`).test(name));

// Skin and hair tones (sRGB)
const SKIN = { light: 0xf0c7a2, medium: 0xd6a078, tan: 0xb67c52, deep: 0x85532f };
const HAIR = { black: 0x1c1917, dark: 0x3a2417, brown: 0x6a4327, blonde: 0xc8994f, red: 0x8f3b1d, grey: 0x9a9690 };
const hair = c => ({ Hair: c, Hair_Brown: c, Hair_Blond: c, Hair_Black: c, Red: c, Eyebrows: c });

/**
 * Who wears what. w: true uses the women's animations. Parts name the outfit file each comes
 * from; colors recolour materials by name (sRGB). Office colours echo each person's office.
 */
export const LOOKS = {
  jonel: { head: 'Suit', body: 'Suit', legs: 'Suit', feet: 'Suit', colors: { Skin: SKIN.medium, ...hair(HAIR.black), Suit: 0x1d2a57, Tie: 0x1735e8, White: 0xf4f5f8 } },
  theo: { head: 'Casual_Hoodie', body: 'Casual_2', legs: 'Casual_2', feet: 'Casual_2', colors: { Skin: SKIN.deep, Skin_Darker: 0x6a4024, ...hair(HAIR.black), LightBrown: 0x2a8f84, LightBlue: 0x26324f, Red_Dark: 0x2b2f36 } },
  leo: { head: 'Casual_2', body: 'Casual_Hoodie', legs: 'Casual_2', feet: 'Casual_2', colors: { Skin: SKIN.light, Skin_Darker: 0xd9a988, ...hair(HAIR.brown), Purple: 0xd9694f, LightBlue: 0x2e3d5c, Red_Dark: 0xe8e6e1 } },
  max: { head: 'Beach', body: 'Suit', legs: 'Suit', feet: 'Suit', colors: { Skin: SKIN.tan, ...hair(HAIR.dark), Suit: 0x363b47, Tie: 0x7d4f92, White: 0xeef0f4, Earrings: SKIN.tan } },
  pip: { head: 'Beach', body: 'Casual_2', legs: 'Casual_2', feet: 'Casual_2', colors: { Skin: SKIN.light, ...hair(HAIR.blonde), LightBrown: 0xe59b78, LightBlue: 0x3a4a68, Red_Dark: 0x2b2f36, Earrings: SKIN.light } },
  dani: { head: 'Adventurer', body: 'Casual_Hoodie', legs: 'Casual_2', feet: 'Casual_2', colors: { Skin: SKIN.medium, ...hair(HAIR.dark), Purple: 0x3b6b52, LightBlue: 0x2a3550, Red_Dark: 0x2b2f36 } },
  marco: { head: 'Casual_2', body: 'Casual_2', legs: 'Suit', feet: 'Suit', colors: { Skin: SKIN.deep, Skin_Darker: 0x6a4024, ...hair(HAIR.black), LightBrown: 0xd9822b, Suit: 0x3a3f48 } },
  remy: { head: 'Casual_Hoodie', body: 'Suit', legs: 'Suit', feet: 'Suit', colors: { Skin: SKIN.light, ...hair(HAIR.grey), Suit: 0x5a606d, Tie: 0xc9a227, White: 0xf4f5f8 } },
  maria: { w: true, head: 'W_Suit', body: 'W_Suit', legs: 'W_Suit', feet: 'W_Suit', colors: { Skin: SKIN.medium, ...hair(HAIR.dark), Brown: 0x2a1d14, Black: 0x2c3a24, White: 0xf4f5f8 } },
  ava: { w: true, head: 'W_Casual', body: 'W_Casual', legs: 'W_Casual', feet: 'W_Casual', colors: { Skin: SKIN.tan, ...hair(HAIR.dark), Brown: 0x2a1d14, White: 0xc8613d, Orange: 0x26324f, Grey: 0x2b2f36 } },
  iris: { w: true, head: 'W_SciFi', body: 'W_Formal', legs: 'W_Formal', feet: 'W_Formal', colors: { Skin: SKIN.light, ...hair(HAIR.black), Black: 0x1c1917, Blue: 0x1c1917, Brown: 0x2a1d14, LimeGreen: 0xc99a2e, Gold: 0x3a2a12 } },
  mia: { w: true, head: 'W_Formal', body: 'W_Casual', legs: 'W_Casual', feet: 'W_Casual', colors: { Skin: SKIN.light, ...hair(HAIR.red), Brown: 0x2a1d14, White: 0x7fae7a, Orange: 0x2a3a55, Grey: 0x2b2f36 } },
  sky: { w: true, head: 'W_Casual', body: 'W_Formal', legs: 'W_Formal', feet: 'W_Formal', colors: { Skin: SKIN.deep, ...hair(HAIR.black), Brown: 0x1c1917, LimeGreen: 0xb8506d, Gold: 0x2a1d14 } },
  sol: { w: true, head: 'W_Adventurer', body: 'W_Suit', legs: 'W_Suit', feet: 'W_Suit', colors: { Skin: SKIN.medium, ...hair(HAIR.brown), Brown: 0x2a1d14, Black: 0x2c4a6e, White: 0xf4f5f8 } },
};
export const PEOPLE_FILES = [...new Set(Object.values(LOOKS).flatMap(l => [l.head, l.body, l.legs, l.feet]))];

// Animation names the HQ engine asks for, mapped onto the packs' clips.
export const ALIASES = { walk: 'Walk', idle: 'Idle_Neutral', 'emote-yes': 'Wave', 'gesture-positive': 'Wave' };

/**
 * Build one person. packs: { [file]: gltf }. spec: { head, body, legs, feet, colors }.
 * Each part names the outfit file it comes from; colors maps material names to hex.
 */
export function buildPerson(packs, spec) {
  const baseFile = spec.body;
  const base = skeletonClone(packs[baseFile].scene);
  let skeleton = null;
  base.traverse(o => { if (o.isSkinnedMesh && !skeleton) skeleton = o.skeleton; });
  // Drop everything that is not one of the four parts (the Suit's pistol, for one).
  const drop = [];
  base.traverse(o => { if (o !== base && (o.isSkinnedMesh || o.isGroup) && o.name && /Pistol|Gun|Sword/i.test(o.name)) drop.push(o); });
  drop.forEach(o => o.removeFromParent());
  // Swap in parts from other outfits, bound to this person's skeleton.
  for (const part of PARTS.filter(p => p !== 'Body')) {
    const file = spec[part.toLowerCase()];
    if (!file || file === baseFile) continue;
    const own = []; base.traverse(o => { if (partOf(o.name) === part) own.push(o); });
    const host = own[0]?.parent || base;
    own.forEach(o => o.removeFromParent());
    const donor = skeletonClone(packs[file].scene);
    const theirs = []; donor.traverse(o => { if (partOf(o.name) === part) theirs.push(o); });
    for (const node of theirs) {
      node.removeFromParent(); host.add(node);
      node.traverse(m => { if (m.isSkinnedMesh) m.bind(skeleton, m.bindMatrix); });
    }
  }
  return base;
}

/**
 * A seated pose for the desks, built on the idle clip so breathing and small motion stay.
 * The packs' feet are IK controls (Foot.L/R are not children of the shins), so each limb is
 * aimed in model space and the foot controls are moved to the new ankles.
 * Returns { clip, hipDrop }: hipDrop is how far the hips sit below standing, in model units.
 */
export function makeSitClip(idleClip, model, { shin = [0, -1, 0.12], forearm = [0, -0.12, 1] } = {}) {
  const bones = {}; model.traverse(o => { if (o.isBone) bones[o.name] = o; });
  const saved = Object.fromEntries(Object.entries(bones).map(([n, b]) => [n, { q: b.quaternion.clone(), p: b.position.clone() }]));
  const v = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
  const wp = b => b.getWorldPosition(new THREE.Vector3());
  model.updateMatrixWorld(true);
  // model space: the characters face +Z; work relative to the model's own world rotation
  const modelQ = model.getWorldQuaternion(new THREE.Quaternion());
  const toWorld = d => d.clone().applyQuaternion(modelQ);
  // ankle offset in each shin's local space, taken at rest
  const ankle = {};
  for (const s of ['L', 'R']) if (bones[`LowerLeg${s}`] && bones[`Foot${s}`]) ankle[s] = bones[`LowerLeg${s}`].worldToLocal(wp(bones[`Foot${s}`]));
  const hipsRest = bones.Hips ? wp(bones.Hips).y : 0;
  // rotate bone so the direction from it to `tip` (world point getter) points along `dir`
  const aim = (bone, tip, dir) => {
    if (!bone) return;
    model.updateMatrixWorld(true);
    const cur = tip().sub(wp(bone)).normalize();
    const qw = new THREE.Quaternion().setFromUnitVectors(cur, toWorld(dir));
    const world = qw.multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    const parentQ = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.copy(parentQ.invert().multiply(world));
  };
  for (const s of ['L', 'R']) {
    const up = bones[`UpperLeg${s}`], low = bones[`LowerLeg${s}`];
    aim(up, () => wp(low), v(0, -0.05, 1));                                    // thigh forward
    aim(low, () => low.localToWorld(ankle[s].clone()), v(...shin));           // shin down
    model.updateMatrixWorld(true);
    const foot = bones[`Foot${s}`];
    if (foot && ankle[s]) foot.position.copy(foot.parent.worldToLocal(low.localToWorld(ankle[s].clone())));
    const ua = bones[`UpperArm${s}`], la = bones[`LowerArm${s}`], wr = bones[`Wrist${s}`];
    const side = s === 'L' ? 1 : -1;
    aim(ua, () => wp(la), v(0.12 * side, -0.85, 0.45));                       // upper arm down, a little forward
    aim(la, () => wp(wr), v(...forearm));                                     // forearm to the desk
  }
  model.updateMatrixWorld(true);
  // hips drop so the thighs rest on a seat: the knee height is the new thigh line
  const kneeY = bones.LowerLegL ? wp(bones.LowerLegL).y : hipsRest;
  const hipDrop = (hipsRest - kneeY);
  const pose = {};
  for (const n of ['UpperLegL', 'UpperLegR', 'LowerLegL', 'LowerLegR', 'UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR']) if (bones[n]) pose[`${n}.quaternion`] = bones[n].quaternion.toArray();
  for (const n of ['FootL', 'FootR']) if (bones[n]) { pose[`${n}.position`] = bones[n].position.toArray(); pose[`${n}.quaternion`] = bones[n].quaternion.toArray(); }
  // restore the rest pose
  for (const [n, b] of Object.entries(bones)) { b.quaternion.copy(saved[n].q); b.position.copy(saved[n].p); }
  model.updateMatrixWorld(true);
  const tracks = idleClip.tracks.filter(t => !pose[t.name] && !/^(UpperLeg|LowerLeg|Foot|PT)/.test(t.name));
  for (const [name, val] of Object.entries(pose)) {
    const T = name.endsWith('.quaternion') ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
    tracks.push(new T(name, [0, idleClip.duration], [...val, ...val]));
  }
  return { clip: new THREE.AnimationClip('Sit', idleClip.duration, tracks), hipDrop };
}
