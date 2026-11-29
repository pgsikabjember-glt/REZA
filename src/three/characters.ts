import * as THREE from 'three';
import {
  createContactShadowTexture,
  createLootBagTexture,
  createMysteryBoxTexture,
  createPolicePlateTexture,
  createSoccerBallTexture,
  createStripedShirtTexture,
} from './textures';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  accessoryPivot?: THREE.Group;
  contactShadow: THREE.Mesh;
}

export interface PoliceCarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Mesh[];
  redBeaconMat: THREE.MeshStandardMaterial;
  blueBeaconMat: THREE.MeshStandardMaterial;
  redBeaconLight?: THREE.PointLight;
  blueBeaconLight?: THREE.PointLight;
}

function enableShadows(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function makeContactShadow(radius = 0.72): THREE.Mesh {
  const shadowGeo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
  });
  const mesh = new THREE.Mesh(shadowGeo, shadowMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  return mesh;
}

export function createThiefCharacter(maxAnisotropy = 4): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.92;
  root.add(bodyGroup);

  const contactShadow = makeContactShadow(0.75);
  root.add(contactShadow);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf6c29b, roughness: 0.58, metalness: 0.02 });
  const stripeTex = createStripedShirtTexture(maxAnisotropy);
  const shirtMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.78, metalness: 0.02 });
  const beanieMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.04 });
  const maskMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.65, metalness: 0.05 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.04 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.05 });
  const shoeAccentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.48, metalness: 0.06 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.15 });

  // Torso (primary silhouette)
  const torsoGeo = new THREE.CylinderGeometry(0.32, 0.28, 0.72, 16);
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.position.y = 0.36;
  bodyGroup.add(torso);

  // Pelvis / belt band
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.1, 16), maskMat);
  belt.position.y = 0.04;
  bodyGroup.add(belt);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 12), skinMat);
  neck.position.y = 0.76;
  bodyGroup.add(neck);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.03, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 18), skinMat);
  head.scale.set(1, 1.04, 0.96);
  headGroup.add(head);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.065, 10, 10);
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-0.29, -0.02, 0);
  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.29, -0.02, 0);
  headGroup.add(leftEar, rightEar);

  // Black domino eye mask
  const maskBand = new THREE.Mesh(new THREE.CylinderGeometry(0.306, 0.306, 0.13, 20, 1, false, -Math.PI * 0.38, Math.PI * 0.76), maskMat);
  maskBand.position.set(0, 0.04, 0.01);
  maskBand.rotation.y = Math.PI * 0.5;
  // Use a sleek curved visor box across front of eyes for crisp cartoon silhouette
  const maskPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.14), maskMat);
  maskPlate.position.set(0, 0.04, 0.22);
  headGroup.add(maskBand, maskPlate);

  // Eyes (facing +Z local forward)
  const eyeGeo = new THREE.SphereGeometry(0.052, 12, 12);
  const pupilGeo = new THREE.SphereGeometry(0.028, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEye.position.set(-0.1, 0.045, 0.275);
  const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
  leftPupil.position.set(-0.1, 0.045, 0.315);
  const rightEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  rightEye.position.set(0.1, 0.045, 0.275);
  const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
  rightPupil.position.set(0.1, 0.045, 0.315);
  headGroup.add(leftEye, leftPupil, rightEye, rightPupil);

  // Grin / mouth
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), pupilMat);
  mouth.position.set(0, -0.1, 0.28);
  headGroup.add(mouth);

  // Knit Beanie (dome + folded cuff + top pom)
  const beanieDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.315, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    beanieMat
  );
  beanieDome.position.y = 0.08;
  beanieDome.rotation.x = -0.12;
  const beanieCuff = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.055, 10, 24), beanieMat);
  beanieCuff.rotation.x = Math.PI / 2 - 0.12;
  beanieCuff.position.set(0, 0.12, -0.01);
  headGroup.add(beanieDome, beanieCuff);

  // Arms
  const buildArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.38, 0.64, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.34, 8, 12), shirtMat);
    sleeve.position.y = -0.2;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), skinMat);
    hand.position.y = -0.44;
    pivot.add(sleeve, hand);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Legs
  const buildLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.15, 0.0, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.44, 8, 12), pantsMat);
    leg.position.y = -0.32;
    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.32), shoeAccentMat);
    shoeUpper.position.set(0, -0.66, 0.06);
    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.34), shoeMat);
    shoeSole.position.set(0, -0.73, 0.06);
    pivot.add(leg, shoeUpper, shoeSole);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // Loot Bag ("$") slung on the back/shoulder
  const lootBagPivot = new THREE.Group();
  lootBagPivot.position.set(0.16, 0.56, -0.36);
  const bagTex = createLootBagTexture(maxAnisotropy);
  const bagMat = new THREE.MeshStandardMaterial({ map: bagTex, roughness: 0.82, metalness: 0.02 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });

  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 16), bagMat);
  sack.scale.set(0.95, 1.15, 0.85);
  sack.rotation.y = Math.PI; // "$" visible from rear & back-angle chase camera
  const sackNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.14, 12), bagMat);
  sackNeck.position.set(-0.08, 0.34, 0.08);
  sackNeck.rotation.z = 0.45;
  const sackRope = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 16), ropeMat);
  sackRope.position.set(-0.06, 0.3, 0.06);
  sackRope.rotation.set(Math.PI / 2, 0.45, 0);
  lootBagPivot.add(sack, sackNeck, sackRope);
  bodyGroup.add(lootBagPivot);

  enableShadows(root);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    accessoryPivot: lootBagPivot,
    contactShadow,
  };
}

export function createPoliceCharacter(maxAnisotropy = 4): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.94;
  root.add(bodyGroup);

  const contactShadow = makeContactShadow(0.76);
  root.add(contactShadow);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4bfa0, roughness: 0.56, metalness: 0.02 });
  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.62, metalness: 0.06 });
  const darkNavyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.85 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.38, metalness: 0.2 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.28, metalness: 0.18 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.15 });

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.74, 16), uniformMat);
  torso.position.y = 0.37;
  bodyGroup.add(torso);

  // Collar + pocket accents
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.1, 14), darkNavyMat);
  collar.position.y = 0.72;
  bodyGroup.add(collar);

  // Gold police badge on chest
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 6), goldMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(-0.13, 0.5, 0.31);
  bodyGroup.add(badge);

  // Utility belt + silver buckle + side pouch
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.11, 16), beltMat);
  belt.position.y = 0.05;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.06), goldMat);
  buckle.position.set(0, 0.05, 0.3);
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.09), beltMat);
  pouch.position.set(0.31, 0.04, 0.04);
  bodyGroup.add(belt, buckle, pouch);

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.14, 12), skinMat);
  neck.position.y = 0.78;
  bodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.05, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 18), skinMat);
  head.scale.set(1, 1.03, 0.97);
  headGroup.add(head);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.065, 10, 10);
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-0.29, -0.02, 0);
  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.29, -0.02, 0);
  headGroup.add(leftEar, rightEar);

  // Determined eyes & brows
  const eyeGeo = new THREE.SphereGeometry(0.05, 12, 12);
  const pupilGeo = new THREE.SphereGeometry(0.026, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEye.position.set(-0.1, 0.03, 0.27);
  const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
  leftPupil.position.set(-0.1, 0.03, 0.31);
  const rightEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  rightEye.position.set(0.1, 0.03, 0.27);
  const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
  rightPupil.position.set(0.1, 0.03, 0.31);

  const browGeo = new THREE.BoxGeometry(0.11, 0.03, 0.04);
  const leftBrow = new THREE.Mesh(browGeo, darkNavyMat);
  leftBrow.position.set(-0.1, 0.105, 0.285);
  leftBrow.rotation.z = -0.22;
  const rightBrow = new THREE.Mesh(browGeo, darkNavyMat);
  rightBrow.position.set(0.1, 0.105, 0.285);
  rightBrow.rotation.z = 0.22;
  headGroup.add(leftEye, leftPupil, rightEye, rightPupil, leftBrow, rightBrow);

  // Peaked Police Cap
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.18, 20), uniformMat);
  capCrown.position.set(0, 0.25, -0.01);
  capCrown.rotation.x = -0.08;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.08, 20), darkNavyMat);
  capBand.position.set(0, 0.15, 0);
  const capVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76), bootMat);
  capVisor.position.set(0, 0.12, 0.09);
  capVisor.rotation.x = 0.22;
  const capEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 8), goldMat);
  capEmblem.rotation.x = Math.PI / 2;
  capEmblem.position.set(0, 0.24, 0.315);
  headGroup.add(capCrown, capBand, capVisor, capEmblem);

  // Arms
  const buildArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.4, 0.65, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.35, 8, 12), uniformMat);
    sleeve.position.y = -0.21;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), skinMat);
    hand.position.y = -0.45;
    pivot.add(sleeve, hand);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Walkie-talkie in right hand (matching Panel 1!)
  const walkieGroup = new THREE.Group();
  walkieGroup.position.set(0, -0.46, 0.1);
  const radioBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.19, 0.07), darkNavyMat);
  const radioSpeaker = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.015), silverMat);
  radioSpeaker.position.set(0, 0.03, 0.038);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.16, 8), bootMat);
  antenna.position.set(0.035, 0.16, 0);
  walkieGroup.add(radioBody, radioSpeaker, antenna);
  rightArmPivot.add(walkieGroup);

  // Legs
  const buildLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.155, 0, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.45, 8, 12), darkNavyMat);
    leg.position.y = -0.32;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.16, 0.33), bootMat);
    boot.position.set(0, -0.68, 0.05);
    pivot.add(leg, boot);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  void maxAnisotropy;
  enableShadows(root);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    accessoryPivot: walkieGroup,
    contactShadow,
  };
}

export function createPoliceCar(maxAnisotropy = 4, isSoftwareGl = false): PoliceCarRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const contactShadow = makeContactShadow(1.65);
  contactShadow.scale.set(1.1, 1.45, 1);
  root.add(contactShadow);

  const navyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.22,
    metalness: 0.65,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const whitePaint = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.24,
    metalness: 0.25,
    clearcoat: 0.85,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.65,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.05 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // Lower chassis
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 3.55), navyPaint);
  lowerHull.position.y = 0.56;
  bodyGroup.add(lowerHull);

  // White police side doors & roof cap
  const whiteDoors = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.44, 1.45), whitePaint);
  whiteDoors.position.set(0, 0.58, -0.05);
  bodyGroup.add(whiteDoors);

  // Cabin upper greenhouse
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 1.75), whitePaint);
  cabin.position.set(0, 1.04, -0.15);
  bodyGroup.add(cabin);

  // Windshields (front & back)
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.38, 0.06), glassMat);
  frontGlass.position.set(0, 1.02, 0.72);
  frontGlass.rotation.x = -0.22;
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 1.2), glassMat);
  sideGlass.position.set(0, 1.02, -0.15);
  bodyGroup.add(frontGlass, sideGlass);

  // POLISI plate on hood & front bumper
  const plateTex = createPolicePlateTexture(maxAnisotropy);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35 });
  const hoodDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.42), plateMat);
  hoodDecal.rotation.x = -Math.PI / 2;
  hoodDecal.position.set(0, 0.835, 1.18);
  bodyGroup.add(hoodDecal);

  // Chrome bumpers & grille
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.16, 0.18), chromeMat);
  frontBumper.position.set(0, 0.34, 1.78);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.16, 0.18), chromeMat);
  rearBumper.position.set(0, 0.34, -1.78);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.08), chromeMat);
  grille.position.set(0, 0.54, 1.77);
  bodyGroup.add(frontBumper, rearBumper, grille);

  // Headlights & Taillights
  const hlGeo = new THREE.BoxGeometry(0.28, 0.16, 0.08);
  const hlLeft = new THREE.Mesh(hlGeo, headlightMat);
  hlLeft.position.set(-0.6, 0.58, 1.77);
  const hlRight = new THREE.Mesh(hlGeo, headlightMat);
  hlRight.position.set(0.6, 0.58, 1.77);
  const tlLeft = new THREE.Mesh(hlGeo, taillightMat);
  tlLeft.position.set(-0.6, 0.58, -1.77);
  const tlRight = new THREE.Mesh(hlGeo, taillightMat);
  tlRight.position.set(0.6, 0.58, -1.77);
  bodyGroup.add(hlLeft, hlRight, tlLeft, tlRight);

  // Emergency Siren Lightbar on roof
  const lightbarBase = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.28), chromeMat);
  lightbarBase.position.set(0, 1.32, -0.05);
  const redBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });
  const blueBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2563eb,
    emissiveIntensity: 0.3,
    roughness: 0.15,
  });
  const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.24), redBeaconMat);
  redBeacon.position.set(-0.27, 1.42, -0.05);
  const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.24), blueBeaconMat);
  blueBeacon.position.set(0.27, 1.42, -0.05);
  bodyGroup.add(lightbarBase, redBeacon, blueBeacon);

  let redBeaconLight: THREE.PointLight | undefined;
  let blueBeaconLight: THREE.PointLight | undefined;
  if (!isSoftwareGl) {
    redBeaconLight = new THREE.PointLight(0xef4444, 2.2, 7, 2);
    redBeaconLight.position.set(-0.35, 1.65, -0.05);
    blueBeaconLight = new THREE.PointLight(0x3b82f6, 2.2, 7, 2);
    blueBeaconLight.position.set(0.35, 1.65, -0.05);
    bodyGroup.add(redBeaconLight, blueBeaconLight);
  }

  // 4 Wheels
  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18);
  const hubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12);
  const wheelCoords: [number, number, number][] = [
    [-0.86, 0.34, 1.12],
    [0.86, 0.34, 1.12],
    [-0.86, 0.34, -1.12],
    [0.86, 0.34, -1.12],
  ];
  for (const [wx, wy, wz] of wheelCoords) {
    const wheel = new THREE.Mesh(wheelGeo, tireMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, wy, wz);
    const hub = new THREE.Mesh(hubGeo, chromeMat);
    wheel.add(hub);
    bodyGroup.add(wheel);
    wheels.push(wheel);
  }

  enableShadows(root);

  return {
    root,
    bodyGroup,
    wheels,
    redBeaconMat,
    blueBeaconMat,
    redBeaconLight,
    blueBeaconLight,
  };
}

export function createMysteryBox(maxAnisotropy = 4): THREE.Group {
  const group = new THREE.Group();
  const tex = createMysteryBoxTexture(maxAnisotropy);
  const boxMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.18,
  });
  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), boxMat);
  cube.position.y = 0.85;
  cube.castShadow = true;

  // Soft glowing halo ring below the floating mystery box
  const ringGeo = new THREE.RingGeometry(0.55, 0.78, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;

  group.add(cube, ring);
  return group;
}

export function createSoccerBall(maxAnisotropy = 4, radius = 0.45): THREE.Mesh {
  const tex = createSoccerBallTexture(maxAnisotropy);
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex,
    roughness: 0.35,
    metalness: 0.04,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 20), mat);
  ball.castShadow = true;
  return ball;
}

export function animateCharacterRun(
  rig: CharacterRig,
  phase: number,
  speedFactor = 1,
  forwardLean = 0.24
) {
  const swing = 0.88 * Math.min(1.25, 0.7 + speedFactor * 0.45);
  const stride = Math.sin(phase);
  const counterStride = Math.sin(phase + Math.PI);

  // Leg swing
  rig.leftLegPivot.rotation.x = stride * swing;
  rig.rightLegPivot.rotation.x = counterStride * swing;

  // Opposite arm swing
  rig.leftArmPivot.rotation.x = counterStride * (swing * 0.85);
  rig.rightArmPivot.rotation.x = stride * (swing * 0.85);

  // Subtle vertical bounce on stride peaks
  const bounce = Math.abs(Math.cos(phase)) * 0.11;
  rig.bodyGroup.position.y = 0.92 + bounce;
  rig.bodyGroup.rotation.x = forwardLean;

  // Subtle head counter-tilt & shoulder twist
  rig.bodyGroup.rotation.y = Math.sin(phase) * 0.06;
  rig.headGroup.rotation.x = -forwardLean * 0.45 + Math.sin(phase * 2) * 0.03;

  // Accessory bounce (loot bag or walkie-talkie)
  if (rig.accessoryPivot) {
    rig.accessoryPivot.rotation.z = Math.sin(phase) * 0.1;
  }

  // Ground contact shadow breathes inversely with bounce
  const shadowScale = 1 - bounce * 1.1;
  rig.contactShadow.scale.set(shadowScale, shadowScale, 1);
}
