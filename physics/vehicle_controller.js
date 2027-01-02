import { SPA_POINTS, COLLISION_GROUPS } from './track_colliders.js';

export const FIXED_DT = 1 / 120;
export const MAX_FRAME_DT = 0.05;
export const MAX_SUBSTEPS = 8;

export const F1_WHEEL_HUBS = Object.freeze([
  Object.freeze({ id: 'fl', x:  0.78, y: 0.359, z:  1.467, radius: 0.355, isFront: true }),
  Object.freeze({ id: 'fr', x: -0.78, y: 0.359, z:  1.467, radius: 0.355, isFront: true }),
  Object.freeze({ id: 'rl', x:  0.74, y: 0.356, z: -1.946, radius: 0.355, isFront: false }),
  Object.freeze({ id: 'rr', x: -0.74, y: 0.356, z: -1.946, radius: 0.355, isFront: false })
]);

// 2026 F1 Physics Constants calibrated for Spa-Francorchamps on Rapier3D DynamicRayCastVehicleController
const PHYS = Object.freeze({
  massKg: 798,
  gravity: 9.81,
  wheelbase: 3.413,
  suspRestLength: 0.22,
  suspEqCompression: 0.021,   // static compression at 1g with stiffness=115, mass=798 kg
  suspStiffness: 115,
  suspCompression: 10.5,
  suspRelaxation: 11.5,
  suspMaxTravel: 0.14,
  suspMaxForce: 140000,
  aeroDownforceK: 0.00034,    // downforceMult = 1 + k * speed^2 (~3.7x at 320 km/h)
  aeroDragZ: 0.00116,         // Z-Mode quadratic drag (m^-1)
  aeroDragX: 0.000815,        // X-Mode low-drag straight (m^-1) -> 335-350 km/h on Kemmel
  baseTractionAccel: 12.25,   // 0-100 ~2.60 s
  icePowerKw: 468,            // 2026 1.6T V6 ICE (~468 kW)
  mgukDeployMaxKw: 350,       // 2026 350 kW MGU-K deploy (468 + 350 = 818 kW -> 0-200 ~4.5 s)
  mgukSuperClipKw: 250,       // 2026 FIA full-throttle automatic super clipping (-250 kW harvest)
  mgukRegenMaxKw: 350,        // 2026 FIA braking regen (-350 kW max)
  powerPerKg: 1015,           // 2026 50/50 ICE + 350 kW MGU-K peak specific power -> 0-200 ~4.5-4.6 s
  ersBonusPowerPerKg: 42,     // ERS Overtake extra peak mapping margin
  deployDrainPerSec: 0.0138,  // Natural 4 MJ battery depletion rate at full +350 kW deploy (~86% by end of Kemmel)
  overtakeDrainPerSec: 0.085, // Faster depletion during manual ERS Overtake
  superClipChargePerSec: 0.068,// Rapid full-throttle super-clip recharge (~+6.8%/s at -250 kW)
  muLatBase: 1.92,            // Base mechanical lateral grip mu (tapers gently with high aero load)
  steerLowRad: 0.45,          // ~25.8 deg lock at <= 80 km/h (#34 calm steering curve)
  steerHighRad: 0.058,        // ~3.32 deg precision lock at >= 320 km/h
  trackSplineHalfW: 10.5,
  maxSpeedMs: 115,
  maxYawRate: 2.35
});

// 8-speed 2026 F1 automatic gearbox ceilings (km/h)
const GEAR_MAX_KMH = [0, 114, 152, 190, 228, 264, 296, 322, 348];
const TWO_PI = Math.PI * 2;
const RAD_TO_DEG = 180 / Math.PI;

function expAlpha(stiffness, dt) {
  return 1 - Math.exp(-stiffness * dt);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function quatFromYaw(yaw) {
  const half = yaw * 0.5;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
}

function basisFromQuat(q) {
  const { x, y, z, w } = q;
  const xx = x * x, yy = y * y, zz = z * z;
  const xy = x * y, xz = x * z, yz = y * z;
  const wx = w * x, wy = w * y, wz = w * z;
  return {
    // Local +X (Left)
    leftX: 1 - 2 * (yy + zz),
    leftY: 2 * (xy + wz),
    leftZ: 2 * (xz - wy),
    // Local +Y (Up)
    upX: 2 * (xy - wz),
    upY: 1 - 2 * (xx + zz),
    upZ: 2 * (yz + wx),
    // Local +Z (Forward)
    fwdX: 2 * (xz + wy),
    fwdY: 2 * (yz - wx),
    fwdZ: 1 - 2 * (xx + yy)
  };
}

function slerpQuat(a, b, t) {
  let bx = b.x, by = b.y, bz = b.z, bw = b.w;
  let dot = a.x * bx + a.y * by + a.z * bz + a.w * bw;
  if (dot < 0) {
    dot = -dot;
    bx = -bx; by = -by; bz = -bz; bw = -bw;
  }
  if (dot > 0.9995) {
    const x = a.x + (bx - a.x) * t;
    const y = a.y + (by - a.y) * t;
    const z = a.z + (bz - a.z) * t;
    const w = a.w + (bw - a.w) * t;
    const inv = 1 / (Math.hypot(x, y, z, w) || 1);
    return { x: x * inv, y: y * inv, z: z * inv, w: w * inv };
  }
  const theta0 = Math.acos(clamp(dot, -1, 1));
  const sin0 = Math.sin(theta0);
  const s0 = Math.sin((1 - t) * theta0) / sin0;
  const s1 = Math.sin(t * theta0) / sin0;
  return {
    x: a.x * s0 + bx * s1,
    y: a.y * s0 + by * s1,
    z: a.z * s0 + bz * s1,
    w: a.w * s0 + bw * s1
  };
}

function wrapAngleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TWO_PI;
  while (d < -Math.PI) d += TWO_PI;
  return d;
}

function surfaceGripFactor(surf) {
  if (surf === 'gravel') return 0.40;
  if (surf === 'grass') return 0.54;
  if (surf === 'kerb') return 0.90;
  return 1.0;
}

export class F1VehicleController {
  constructor(rapier, world, trackColliders, callbacks = {}, options = {}) {
    this.RAPIER = rapier;
    this.world = world;
    this.trackColliders = trackColliders;
    this.callbacks = callbacks || {};
    this._isIsolatedTest = !!options.isolatedTest;

    this.chassisBody = null;
    this.chassisCollider = null;
    this.vehicle = null;

    this._wheelQueryGroups = COLLISION_GROUPS.pack(COLLISION_GROUPS.PLAYER, COLLISION_GROUPS.GROUND);

    // Fixed-step accumulator & diagnostics
    this.physicsAccum = 0;
    this.physicsStepCount = 0;
    this.lastSubsteps = 0;
    this.lastClampedDt = 0;

    // Interpolation snapshots (prev -> curr)
    const p0 = SPA_POINTS[0];
    const p1 = SPA_POINTS[1];
    const startYaw = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
    const startQuat = quatFromYaw(startYaw);

    this.prevPos = { x: p0[0], y: p0[1], z: p0[2] };
    this.currPos = { x: p0[0], y: p0[1], z: p0[2] };
    this.prevQuat = { ...startQuat };
    this.currQuat = { ...startQuat };
    this.prevYaw = startYaw;
    this.currYaw = startYaw;
    this.lastValidPos = { x: p0[0], y: p0[1], z: p0[2] };
    this.lastValidYaw = startYaw;

    this.groundNormal = { x: 0, y: 1, z: 0 };
    this.trackGroundY = p0[1];

    // Per-wheel interpolation & telemetry state
    this.prevWheels = F1_WHEEL_HUBS.map(h => ({
      suspLength: PHYS.suspRestLength - PHYS.suspEqCompression,
      suspOffsetY: 0,
      steerRad: 0,
      spinRad: 0
    }));
    this.currWheels = F1_WHEEL_HUBS.map(h => ({
      id: h.id,
      localOffset: { x: h.x, y: h.y, z: h.z },
      suspLength: PHYS.suspRestLength - PHYS.suspEqCompression,
      suspRestLength: PHYS.suspRestLength,
      suspTravel: PHYS.suspEqCompression,
      suspOffsetY: 0,
      steerRad: 0,
      spinRad: 0,
      isInContact: true,
      surface: 'asphalt'
    }));

    // Driving dynamics & telemetry state
    this.throttleSm = 0;
    this.brakeSm = 0;
    this.steerInputSm = 0;
    this.steerAngle = 0;
    this.slipAngleRad = 0;
    this.downforceMult = 1.0;
    this.longAccel = 0;
    this.longG = 0;
    this.latG = 0;
    this.speedMs = 0;
    this.speedKmh = 0;
    this.vFwd = 0;
    this.vRight = 0;
    this.yawRate = 0;
    this.vel = { x: 0, y: 0, z: 0 };
    this.gear = 1;
    this.rpm = 4200;
    this.ers = 1.0;
    this.ersBoostOn = false;
    this.superClipping = false;
    this.superClipReason = null;
    this.superClipFactor = 0;
    this.mgukPowerKw = 0;
    this.ersMode = 'IDLE';
    this.xMode = false;
    this.surface = 'asphalt';
    this.offTrack = false;
    this.slip = 0;
    this.brakeHeat = 0;
    this.camShake = 0;
    this.nearestTrackIdx = 0;

    // Lap & 3-sector timing
    this.lap = {
      active: false,
      time: 0,
      best: Infinity,
      last: 0,
      sector: 0,
      s1: 0,
      s2: 0,
      s3: 0,
      prevProgress: 0
    };

    this._createChassisAndVehicle(p0[0], p0[1], p0[2], startYaw);
  }

  _createChassisAndVehicle(x, y, z, yaw) {
    const R = this.RAPIER;
    const rbDesc = R.RigidBodyDesc.dynamic()
      .setTranslation(x, y, z)
      .setRotation(quatFromYaw(yaw))
      .setCcdEnabled(true)
      .setLinearDamping(0.0)
      .setAngularDamping(0.12)
      .setAdditionalMassProperties(
        PHYS.massKg,
        { x: 0, y: 0.29, z: -0.16 },
        { x: 1180, y: 1480, z: 480 },
        { x: 0, y: 0, z: 0, w: 1 }
      );
    this.chassisBody = this.world.createRigidBody(rbDesc);

    const colDesc = R.ColliderDesc.cuboid(0.86, 0.28, 2.52)
      .setTranslation(0, 0.56, -0.10)
      .setMass(0)
      .setRestitution(0.04)
      .setFriction(0.14)
      .setCollisionGroups(COLLISION_GROUPS.pack(
        COLLISION_GROUPS.PLAYER,
        COLLISION_GROUPS.GROUND | COLLISION_GROUPS.WALL | COLLISION_GROUPS.RIVAL
      ));
    if (R.CoefficientCombineRule) {
      colDesc.setRestitutionCombineRule(R.CoefficientCombineRule.Min);
      colDesc.setFrictionCombineRule(R.CoefficientCombineRule.Min);
    }
    this.chassisCollider = this.world.createCollider(colDesc, this.chassisBody);

    // Step once to finalize mass properties (ensures body.mass() === 798 before first updateVehicle)
    this.world.step();
    this.chassisBody.setTranslation({ x, y, z }, true);
    this.chassisBody.setRotation(quatFromYaw(yaw), true);
    this.chassisBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.chassisBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.chassisBody.resetForces(true);
    this.chassisBody.resetTorques(true);

    const veh = this.world.createVehicleController(this.chassisBody);
    veh.indexUpAxis = 1;
    // CRITICAL Rapier3D 0.14 quirk: setIndexForwardAxis is a property setter, NOT a method!
    veh.setIndexForwardAxis = 2;

    const eqLen = PHYS.suspRestLength - PHYS.suspEqCompression;
    for (let i = 0; i < F1_WHEEL_HUBS.length; i++) {
      const h = F1_WHEEL_HUBS[i];
      // Hardpoint placed so at static equilibrium (suspLen = eqLen), wheel center sits at exact hub y!
      veh.addWheel(
        { x: h.x, y: h.y + eqLen, z: h.z },
        { x: 0, y: -1, z: 0 },
        { x: -1, y: 0, z: 0 }, // -X right axle gives +Z forward drive, +X left steer, +X spin!
        PHYS.suspRestLength,
        h.radius
      );
      veh.setWheelSuspensionStiffness(i, PHYS.suspStiffness);
      veh.setWheelSuspensionCompression(i, PHYS.suspCompression);
      veh.setWheelSuspensionRelaxation(i, PHYS.suspRelaxation);
      veh.setWheelMaxSuspensionTravel(i, PHYS.suspMaxTravel);
      veh.setWheelMaxSuspensionForce(i, PHYS.suspMaxForce);
      veh.setWheelFrictionSlip(i, PHYS.muLatBase);
      veh.setWheelSideFrictionStiffness(i, 1.35);
    }
    this.vehicle = veh;
  }

  resetToTrack(idxOrNearest = 0, options = {}) {
    const N = SPA_POINTS.length;
    let idx = 0;
    if (idxOrNearest === 'nearest' || idxOrNearest === null || idxOrNearest === undefined) {
      idx = this.trackColliders
        ? this.trackColliders.findNearestTrackInfo(this.currPos.x, this.currPos.z).idx
        : 0;
    } else {
      idx = ((Math.floor(idxOrNearest) % N) + N) % N;
    }

    const p0 = SPA_POINTS[idx];
    const p1 = SPA_POINTS[(idx + 1) % N];
    let spawnY = p0[1];
    let gNorm = { x: 0, y: 1, z: 0 };
    if (this.trackColliders && this.trackColliders.ready) {
      const g = this.trackColliders.castGroundRay(p0[0], p0[1], p0[2], 14);
      if (g.hit) {
        spawnY = g.y;
        gNorm = { x: g.nx, y: g.ny, z: g.nz };
      }
    }

    const yaw = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
    const q = quatFromYaw(yaw);

    this.chassisBody.setTranslation({ x: p0[0], y: spawnY + 0.015, z: p0[2] }, true);
    this.chassisBody.setRotation(q, true);
    this.chassisBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.chassisBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.chassisBody.resetForces(true);
    this.chassisBody.resetTorques(true);

    for (let i = 0; i < 4; i++) {
      this.vehicle.setWheelEngineForce(i, 0);
      this.vehicle.setWheelBrake(i, 0);
      this.vehicle.setWheelSteering(i, 0);
    }

    // Settle suspension cleanly for 12 substeps so wheels are grounded at equilibrium immediately
    if (this.trackColliders && this.trackColliders.ready) {
      for (let s = 0; s < 12; s++) {
        this.chassisBody.resetForces(true);
        this.chassisBody.resetTorques(true);
        this.vehicle.updateVehicle(FIXED_DT, this.RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC, this._wheelQueryGroups);
        this.world.step();
      }
      this.chassisBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
      this.chassisBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }

    const tr = this.chassisBody.translation();
    const rot = this.chassisBody.rotation();
    this.prevPos = { x: tr.x, y: tr.y, z: tr.z };
    this.currPos = { x: tr.x, y: tr.y, z: tr.z };
    this.prevQuat = { x: rot.x, y: rot.y, z: rot.z, w: rot.w };
    this.currQuat = { x: rot.x, y: rot.y, z: rot.z, w: rot.w };
    this.prevYaw = yaw;
    this.currYaw = yaw;
    this.lastValidPos = { x: tr.x, y: tr.y, z: tr.z };
    this.lastValidYaw = yaw;
    this.groundNormal = gNorm;
    this.trackGroundY = spawnY;

    this.throttleSm = 0;
    this.brakeSm = 0;
    this.steerInputSm = 0;
    this.steerAngle = 0;
    this.slipAngleRad = 0;
    this.downforceMult = 1.0;
    this.longAccel = 0;
    this.longG = 0;
    this.latG = 0;
    this.speedMs = 0;
    this.speedKmh = 0;
    this.vFwd = 0;
    this.vRight = 0;
    this.yawRate = 0;
    this.vel = { x: 0, y: 0, z: 0 };
    this.gear = 1;
    this.rpm = 4200;
    this.ers = 1.0;
    this.superClipping = false;
    this.superClipReason = null;
    this.superClipFactor = 0;
    this.mgukPowerKw = 0;
    this.ersMode = 'IDLE';
    this.xMode = false;
    this.surface = 'asphalt';
    this.offTrack = false;
    this.slip = 0;
    this.brakeHeat = 0;
    this.camShake = 0;
    this.nearestTrackIdx = idx;
    this.physicsAccum = 0;

    const eqLen = PHYS.suspRestLength - PHYS.suspEqCompression;
    for (let i = 0; i < 4; i++) {
      this.prevWheels[i].suspLength = eqLen;
      this.prevWheels[i].suspOffsetY = 0;
      this.prevWheels[i].steerRad = 0;
      this.prevWheels[i].spinRad = 0;
      this.currWheels[i].suspLength = eqLen;
      this.currWheels[i].suspTravel = PHYS.suspEqCompression;
      this.currWheels[i].suspOffsetY = 0;
      this.currWheels[i].steerRad = 0;
      this.currWheels[i].spinRad = 0;
      this.currWheels[i].isInContact = true;
      this.currWheels[i].surface = 'asphalt';
    }

    if (options.resetLap !== false && (idx === 0 || options.resetLap === true)) {
      this.lap.active = false;
      this.lap.time = 0;
      this.lap.sector = 0;
      this.lap.s1 = 0;
      this.lap.s2 = 0;
      this.lap.s3 = 0;
      this.lap.prevProgress = idx / N;
    }
  }

  clearAccumulator() {
    this.physicsAccum = 0;
    this.lastSubsteps = 0;
  }

  setErsBoost(enabled) {
    this.ersBoostOn = !!enabled;
  }

  toggleErsBoost() {
    this.ersBoostOn = !this.ersBoostOn;
    return this.ersBoostOn;
  }

  step(frameDt, input = {}) {
    const clampedDt = clamp(Number.isFinite(frameDt) ? frameDt : 0, 0, MAX_FRAME_DT);
    this.lastClampedDt = clampedDt;

    this.physicsAccum = Math.min(this.physicsAccum + clampedDt, FIXED_DT * MAX_SUBSTEPS);
    let substeps = 0;
    while (this.physicsAccum >= FIXED_DT - 1e-9 && substeps < MAX_SUBSTEPS) {
      this._stepFixed(FIXED_DT, input);
      this.physicsAccum = Math.max(0, this.physicsAccum - FIXED_DT);
      substeps++;
      this.physicsStepCount++;
    }
    this.lastSubsteps = substeps;
    const alpha = this.physicsAccum / FIXED_DT;
    return { substeps, alpha, clampedDt };
  }

  _stepFixed(dt, input) {
    const R = this.RAPIER;
    const body = this.chassisBody;
    const veh = this.vehicle;

    // 1. Save previous state for render-frame interpolation
    this.prevPos.x = this.currPos.x;
    this.prevPos.y = this.currPos.y;
    this.prevPos.z = this.currPos.z;
    this.prevQuat.x = this.currQuat.x;
    this.prevQuat.y = this.currQuat.y;
    this.prevQuat.z = this.currQuat.z;
    this.prevQuat.w = this.currQuat.w;
    this.prevYaw = this.currYaw;
    for (let i = 0; i < 4; i++) {
      this.prevWheels[i].suspLength = this.currWheels[i].suspLength;
      this.prevWheels[i].suspOffsetY = this.currWheels[i].suspOffsetY;
      this.prevWheels[i].steerRad = this.currWheels[i].steerRad;
      this.prevWheels[i].spinRad = this.currWheels[i].spinRad;
    }

    const rawThr = input.throttle ? 1 : 0;
    const rawBrk = input.brake ? 1 : 0;
    const rawLeft = input.left ? 1 : 0;
    const rawRight = input.right ? 1 : 0;
    const handbrake = !!input.handbrake;
    const ersBoostOn = input.ersBoostOn !== undefined ? !!input.ersBoostOn : this.ersBoostOn;
    this.ersBoostOn = ersBoostOn;

    // 2. Read current chassis pose & velocities
    const tr0 = body.translation();
    const rot0 = body.rotation();
    const lv0 = body.linvel();
    const av0 = body.angvel();
    const basis = basisFromQuat(rot0);

    // Local +Z is forward, local +X is left, local -X is right
    const rightX = -basis.leftX, rightY = -basis.leftY, rightZ = -basis.leftZ;
    const vFwd = lv0.x * basis.fwdX + lv0.y * basis.fwdY + lv0.z * basis.fwdZ;
    const vRight = lv0.x * rightX + lv0.y * rightY + lv0.z * rightZ;
    const horizSpeed = Math.hypot(lv0.x, lv0.z);
    const speed = Math.hypot(vFwd, vRight);
    const kmh = speed * 3.6;

    // 3. Per-wheel surface lookup from Rapier contacts + track proximity
    const trackInfo = (!this._isIsolatedTest && this.trackColliders)
      ? this.trackColliders.findNearestTrackInfo(tr0.x, tr0.z)
      : { idx: 0, dist: 0, progress: 0, trackY: 0, nearestX: tr0.x, nearestZ: tr0.z };
    this.nearestTrackIdx = trackInfo.idx;

    let contactCount = 0;
    let avgSurfGrip = 0;
    let hasGravel = false;
    let hasGrass = false;
    let hasKerb = false;
    let hasAsphalt = false;
    const wheelSurfaces = ['asphalt', 'asphalt', 'asphalt', 'asphalt'];

    for (let i = 0; i < 4; i++) {
      const inContact = !!veh.wheelIsInContact(i);
      let wSurf = this.currWheels[i].surface || 'asphalt';
      if (inContact) {
        contactCount++;
        const gObj = veh.wheelGroundObject(i);
        if (gObj && this.trackColliders) {
          const found = this.trackColliders.getSurfaceByHandle(gObj.handle);
          if (found) wSurf = found;
        }
      }
      wheelSurfaces[i] = wSurf;
      avgSurfGrip += surfaceGripFactor(wSurf);
      if (wSurf === 'gravel') hasGravel = true;
      else if (wSurf === 'grass') hasGrass = true;
      else if (wSurf === 'kerb') hasKerb = true;
      else hasAsphalt = true;
    }
    avgSurfGrip *= 0.25;

    let mainSurf = 'asphalt';
    if (hasGravel && !hasAsphalt) mainSurf = 'gravel';
    else if (hasGrass && !hasAsphalt) mainSurf = 'grass';
    else if (hasKerb && !hasAsphalt) mainSurf = 'kerb';
    else if (hasGravel) mainSurf = 'gravel';
    else if (hasGrass) mainSurf = 'grass';
    else if (hasKerb) mainSurf = 'kerb';

    const offTrack = !this._isIsolatedTest && (
      hasGrass || hasGravel ||
      (trackInfo.dist > PHYS.trackSplineHalfW && mainSurf !== 'asphalt')
    );
    this.surface = mainSurf;
    this.offTrack = offTrack;

    // 4. Smooth pedals + calm #34 speed-sensitive steering
    this.throttleSm += (rawThr - this.throttleSm) * expAlpha(15.0, dt);
    this.brakeSm += (rawBrk - this.brakeSm) * expAlpha(26.0, dt);

    const steerInput = rawLeft - rawRight; // +1 = left (+yaw), -1 = right (-yaw)
    const speedT = clamp((kmh - 80) / 240, 0, 1);
    const curveT = 1 - Math.pow(1 - speedT, 1.78);
    const maxSteerAngle = PHYS.steerLowRad * (1 - curveT) + PHYS.steerHighRad * curveT;
    const speedFracSteer = clamp((kmh - 60) / 240, 0, 1);

    if (steerInput !== 0) {
      const counter = this.steerInputSm !== 0 && Math.sign(steerInput) !== Math.sign(this.steerInputSm);
      const rampRate = counter ? 5.6 : (3.20 - 0.95 * speedFracSteer);
      const delta = steerInput - this.steerInputSm;
      this.steerInputSm += Math.sign(delta) * Math.min(Math.abs(delta), rampRate * dt);
    } else {
      this.steerInputSm *= Math.exp(-13.5 * dt);
      if (Math.abs(this.steerInputSm) < 1e-4) this.steerInputSm = 0;
    }
    const absU = Math.abs(this.steerInputSm);
    const curvedU = Math.sign(this.steerInputSm) * (0.52 * absU + 0.48 * absU * absU);
    const targetSteer = curvedU * maxSteerAngle;
    const followStiff = steerInput === 0 ? 16.5 : 15.0;
    this.steerAngle += (targetSteer - this.steerAngle) * expAlpha(followStiff, dt);
    if (steerInput === 0 && Math.abs(this.steerAngle) < 1e-4) this.steerAngle = 0;

    // 5. Speed-scaled Aerodynamic Downforce (1 + k * v^2) & Active Aero X-Mode
    const downforceMult = 1 + PHYS.aeroDownforceK * speed * speed;
    this.downforceMult = downforceMult;
    this.xMode =
      kmh > 235 &&
      Math.abs(this.steerAngle) < 0.065 &&
      Math.abs(this.latG) < 1.8 &&
      this.throttleSm > 0.72 &&
      !handbrake;

    // 5b. 2026 FIA MGU-K Energy Flow & Automatic Super Clipping (4 MJ battery, +350 kW deploy / -250 kW super clip / -350 kW regen)
    const overtakeOverride = ersBoostOn && this.ers > 0.05;
    const fullThrEligible = this.throttleSm > 0.85 && this.brakeSm < 0.05 && !handbrake && !overtakeOverride;

    // Hysteresis state machine (zero flickering on entry/exit)
    if (!this.superClipping) {
      if (fullThrEligible) {
        if (kmh >= 295 && this.ers < 0.86) {
          this.superClipping = true;
          this.superClipReason = 'high_speed';
        } else if (kmh >= 240 && this.ers <= 0.22) {
          this.superClipping = true;
          this.superClipReason = 'low_battery';
        }
      }
    } else {
      if (overtakeOverride || this.throttleSm < 0.70 || this.brakeSm >= 0.05 || handbrake) {
        this.superClipping = false;
        this.superClipReason = null;
      } else if (this.superClipReason === 'high_speed' && (kmh < 275 || this.ers >= 0.94)) {
        this.superClipping = false;
        this.superClipReason = null;
      } else if (this.superClipReason === 'low_battery' && (kmh < 215 || this.ers >= 0.45)) {
        this.superClipping = false;
        this.superClipReason = null;
      }
    }

    // Smooth entry/exit ramp so super-clipping never jerks the chassis
    const targetClip = this.superClipping ? 1.0 : 0.0;
    this.superClipFactor += (targetClip - this.superClipFactor) * expAlpha(7.5, dt);
    if (!this.superClipping && this.superClipFactor < 1e-4) this.superClipFactor = 0;
    else if (this.superClipping && this.superClipFactor > 1 - 1e-4) this.superClipFactor = 1;

    // Compute signed MGU-K power (kW), ersMode, and 4 MJ battery SoC flow
    let mgukDriveKw = 0;
    const isBrakingRegen = this.brakeSm > 0.15 && kmh > 40 && vFwd > 0.6;
    if (isBrakingRegen) {
      const regenKw = PHYS.mgukRegenMaxKw * this.brakeSm * Math.min(1, kmh / 120);
      this.mgukPowerKw = this.ers < 1.0 ? -regenKw : 0;
      this.ersMode = this.ers < 1.0 ? 'REGEN' : 'IDLE';
      this.ers = Math.min(1, this.ers + dt * 0.15 * this.brakeSm);
      mgukDriveKw = 0;
    } else if (this.superClipping) {
      const clipKw = -PHYS.mgukSuperClipKw * this.superClipFactor;
      this.mgukPowerKw = clipKw;
      this.ersMode = 'SUPER_CLIP';
      this.ers = Math.min(1, this.ers + dt * PHYS.superClipChargePerSec * Math.max(0.25, this.superClipFactor));
      mgukDriveKw = clipKw;
    } else if (overtakeOverride && this.throttleSm > 0.35 && vFwd > 5) {
      // Manual ERS Overtake maintains full +350 kW up to 337+ km/h
      const ovKw = clamp(PHYS.mgukDeployMaxKw - 12 * Math.max(0, kmh - 342), 0, PHYS.mgukDeployMaxKw);
      const deployKw = ovKw * this.throttleSm;
      this.mgukPowerKw = deployKw;
      this.ersMode = 'OVERTAKE';
      this.ers = Math.max(0, this.ers - dt * PHYS.overtakeDrainPerSec * (deployKw / PHYS.mgukDeployMaxKw));
      mgukDriveKw = deployKw * (1 - this.superClipFactor) - PHYS.mgukSuperClipKw * this.superClipFactor;
    } else if (this.throttleSm > 0.35 && vFwd > 5 && this.ers > 0.02) {
      // FIA Art. 5.4.7 linear speed taper above 290 km/h
      const fiaDeployKw = clamp(1850 - 5 * kmh, 0, PHYS.mgukDeployMaxKw);
      const deployKw = fiaDeployKw * this.throttleSm;
      this.mgukPowerKw = deployKw;
      this.ersMode = deployKw > 5 ? 'DEPLOY' : 'IDLE';
      this.ers = Math.max(0, this.ers - dt * PHYS.deployDrainPerSec * (deployKw / PHYS.mgukDeployMaxKw));
      mgukDriveKw = deployKw * (1 - this.superClipFactor) - PHYS.mgukSuperClipKw * this.superClipFactor;
    } else {
      this.mgukPowerKw = 0;
      this.ersMode = 'IDLE';
      if (this.throttleSm <= 0.05 && this.brakeSm <= 0.05) {
        this.ers = Math.min(1, this.ers + dt * 0.005);
      }
      mgukDriveKw = (this.throttleSm > 0.01 && this.ers > 0.02)
        ? PHYS.mgukDeployMaxKw * this.throttleSm
        : 0;
    }

    // 6. Compute Real Forces for Rapier3D Chassis & Vehicle Controller
    body.resetForces(true);
    body.resetTorques(true);

    // 6a. Real Vertical Aerodynamic Downforce along chassis local -up (X-Mode reduces wing load ~10%)
    const aeroDfScale = this.xMode ? 0.90 : 1.0;
    const downforceN = PHYS.massKg * PHYS.gravity * (downforceMult - 1.0) * aeroDfScale;
    let fx = -basis.upX * downforceN;
    let fy = -basis.upY * downforceN;
    let fz = -basis.upZ * downforceN;

    // 6b. Quadratic Aerodynamic Drag + Rolling Resistance + Engine Braking
    const aeroCd = this.xMode ? PHYS.aeroDragX : PHYS.aeroDragZ;
    let dragAccel = aeroCd * vFwd * Math.abs(vFwd) + 0.012 * vFwd;
    if (speed > 0.08) dragAccel += Math.sign(vFwd) * 0.22;
    if (this.throttleSm < 0.05 && this.brakeSm < 0.05 && vFwd > 0.5) {
      dragAccel += (1.15 + 0.022 * Math.abs(vFwd));
    }
    // Cornering tire scrub drag during high-G turns
    const slipAbs = Math.abs(this.slipAngleRad);
    if (vFwd > 15 && Math.abs(this.latG) > 0.4) {
      dragAccel += Math.abs(this.latG) * PHYS.gravity * (Math.abs(this.steerAngle) * 0.95 + slipAbs * 0.70);
    }
    const dragForceN = dragAccel * PHYS.massKg;
    fx -= basis.fwdX * dragForceN;
    fy -= basis.fwdY * dragForceN;
    fz -= basis.fwdZ * dragForceN;

    body.addForce({ x: fx, y: fy, z: fz }, true);

    // 6c. F1 Torsion-Bar Anti-Roll + Pitch Heave Stabilizer + Anti-Flip Righting Torque
    // Keeps high-speed kerbs, Eau Rouge compression, and 320 km/h barrier hits planted without flipping!
    const gNorm = this.groundNormal;
    // Cross(localUp, desiredUp) gives the world-space righting axis
    const rightAxisX = basis.upY * gNorm.z - basis.upZ * gNorm.y;
    const rightAxisY = basis.upZ * gNorm.x - basis.upX * gNorm.z;
    const rightAxisZ = basis.upX * gNorm.y - basis.upY * gNorm.x;
    const upAlign = basis.upX * gNorm.x + basis.upY * gNorm.y + basis.upZ * gNorm.z;
    const stabGain = upAlign < 0.85 ? 28000 : 12500;

    // Local roll (around fwd) & pitch (around left) angular velocities for smooth damping
    const angPitch = av0.x * basis.leftX + av0.y * basis.leftY + av0.z * basis.leftZ;
    const angRoll = av0.x * basis.fwdX + av0.y * basis.fwdY + av0.z * basis.fwdZ;
    const angYaw = av0.x * basis.upX + av0.y * basis.upY + av0.z * basis.upZ;

    // Progressive yaw damping ONLY when slip angle grows large (prevents uncontrollable snap-spins without robbing clean cornering)
    const progYawDamp = (3.6 * Math.max(0, slipAbs - 0.14)) * 1480;

    const tx = rightAxisX * stabGain - basis.leftX * (angPitch * 3200) - basis.fwdX * (angRoll * 2600) - basis.upX * (angYaw * progYawDamp);
    const ty = rightAxisY * stabGain - basis.leftY * (angPitch * 3200) - basis.fwdY * (angRoll * 2600) - basis.upY * (angYaw * progYawDamp);
    const tz = rightAxisZ * stabGain - basis.leftZ * (angPitch * 3200) - basis.fwdZ * (angRoll * 2600) - basis.upZ * (angYaw * progYawDamp);
    body.addTorque({ x: tx, y: ty, z: tz }, true);

    // 6d. Powertrain Engine Force (RWD on wheels 2 & 3) & Carbon-Ceramic Braking (impulse = force * FIXED_DT!)
    let totalEngineForceN = 0;
    if (this.throttleSm > 0.01) {
      if (vFwd < -0.6) {
        totalEngineForceN = 24.0 * PHYS.massKg * this.throttleSm;
      } else {
        const tractCap = PHYS.baseTractionAccel * (0.86 + 1.06 * Math.min(3.0, downforceMult - 1.0));
        // Net wheel power = ICE (~460 kW * throttle) + signed MGU-K (+350 kW deploy / -250 kW super clip)
        const iceKw = PHYS.icePowerKw * this.throttleSm;
        const ovBonusKw = this.ersMode === 'OVERTAKE' ? (PHYS.ersBonusPowerPerKg * PHYS.massKg / 1000) * this.throttleSm : 0;
        const netKw = Math.max(0, iceKw + mgukDriveKw + ovBonusKw);
        const pNetPerKg = (netKw * 1000) / PHYS.massKg;
        const aEngine = Math.min(tractCap * this.throttleSm, pNetPerKg / Math.max(vFwd, 1.0));
        totalEngineForceN = aEngine * PHYS.massKg;
      }
    }

    let brakingEffort = 0;
    let frontBrakeImpulse = 0;
    let rearBrakeImpulse = 0;
    if (this.brakeSm > 0.01) {
      if (vFwd > 0.6) {
        // 4.0-5.0 G at 300 km/h tapering smoothly at low speed; multiplied by dt because setWheelBrake takes impulse!
        const brakeDecel = 15.6 * (0.68 + 0.50 * downforceMult) * (0.76 + 0.24 * Math.min(1, kmh / 80)) * this.brakeSm * (0.55 + 0.45 * avgSurfGrip);
        // Cap impulse so braking never overshoots past zero in one substep
        const maxDecelToZero = vFwd / dt;
        const clampedDecel = Math.min(brakeDecel, maxDecelToZero);
        const totalBrakeForceN = clampedDecel * PHYS.massKg;
        // 58% Front / 42% Rear F1 brake bias -> per wheel
        frontBrakeImpulse = (totalBrakeForceN * 0.29) * dt;
        rearBrakeImpulse = (totalBrakeForceN * 0.21) * dt;
        brakingEffort = this.brakeSm;
      } else if (vFwd > -18) {
        // Reverse gear via negative engine force
        totalEngineForceN = -9.5 * PHYS.massKg * this.brakeSm;
      }
    } else if (Math.abs(vFwd) < 0.25 && rawThr === 0 && rawBrk === 0) {
      // Gentle parking hold at dead stop so car doesn't creep on La Source slope
      frontBrakeImpulse = 160 * dt;
      rearBrakeImpulse = 160 * dt;
    }

    if (handbrake) {
      const hbDecel = Math.min(Math.abs(vFwd) * 3.8, 14.0);
      rearBrakeImpulse += (hbDecel * PHYS.massKg * 0.5) * dt;
      brakingEffort = Math.max(brakingEffort, 0.7);
    }

    // 6e. Per-Wheel Tire Friction (load sensitivity + per-wheel surface + F1 front/rear balance + handbrake drift)
    const loadSens = 1.0 / (1.0 + 0.055 * (downforceMult - 1.0));
    const throttleSlipPenalty = (kmh > 15 && kmh < 140 && this.throttleSm > 0.78 && Math.abs(this.steerAngle) > 0.09)
      ? 0.16 * this.throttleSm
      : 0;
    const speedStiffScale = 1.65 + 0.45 * clamp(kmh / 240, 0, 1);

    // Apply steering to front wheels (FL=0, FR=1)
    veh.setWheelSteering(0, this.steerAngle);
    veh.setWheelSteering(1, this.steerAngle);
    veh.setWheelSteering(2, 0);
    veh.setWheelSteering(3, 0);

    // Apply engine force (RWD: RL=2, RR=3) and braking + per-wheel tire grip
    veh.setWheelEngineForce(0, 0);
    veh.setWheelEngineForce(1, 0);
    veh.setWheelEngineForce(2, totalEngineForceN * 0.5);
    veh.setWheelEngineForce(3, totalEngineForceN * 0.5);

    for (let i = 0; i < 4; i++) {
      const isFront = i < 2;
      const wGrip = surfaceGripFactor(wheelSurfaces[i]);
      const axleBias = isFront ? 0.96 : (handbrake ? 0.42 : (1.04 - throttleSlipPenalty));
      const muWheel = PHYS.muLatBase * loadSens * wGrip * axleBias;
      veh.setWheelFrictionSlip(i, muWheel);
      veh.setWheelSideFrictionStiffness(i, speedStiffScale * (isFront ? 1.0 : (handbrake ? 0.55 : 1.08)));
      veh.setWheelBrake(i, isFront ? frontBrakeImpulse : rearBrakeImpulse);
    }

    // 7. Step Rapier3D Vehicle Controller, Rival AI, and Physics World
    veh.updateVehicle(dt, R.QueryFilterFlags.EXCLUDE_DYNAMIC, this._wheelQueryGroups);
    if (!this._isIsolatedTest && this.trackColliders) {
      this.trackColliders.stepRival(dt);
    }
    this.world.step();

    // 8. Post-Step Reads, Impact Detection, Stability Clamps & Failsafes
    let tr1 = body.translation();
    let rot1 = body.rotation();
    let lv1 = body.linvel();
    let av1 = body.angvel();

    // NaN / Infinity explosion guard
    if (
      !Number.isFinite(tr1.x) || !Number.isFinite(tr1.y) || !Number.isFinite(tr1.z) ||
      !Number.isFinite(lv1.x) || !Number.isFinite(lv1.y) || !Number.isFinite(lv1.z) ||
      !Number.isFinite(rot1.x) || !Number.isFinite(rot1.y) || !Number.isFinite(rot1.z) || !Number.isFinite(rot1.w) ||
      !Number.isFinite(av1.x) || !Number.isFinite(av1.y) || !Number.isFinite(av1.z)
    ) {
      const recoverY = Math.max(this.lastValidPos.y + 0.05, trackInfo.trackY + 0.05);
      const qRec = quatFromYaw(this.lastValidYaw);
      body.setTranslation({ x: this.lastValidPos.x, y: recoverY, z: this.lastValidPos.z }, true);
      body.setRotation(qRec, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      tr1 = body.translation();
      rot1 = body.rotation();
      lv1 = body.linvel();
      av1 = body.angvel();
    }

    // Clamp linear & angular velocities so kerbs and 330 km/h barrier hits stay rock-solid
    const postHorizSpeed = Math.hypot(lv1.x, lv1.z);
    let vx = lv1.x, vy = lv1.y, vz = lv1.z;
    let velDirty = false;
    if (postHorizSpeed > PHYS.maxSpeedMs) {
      const s = PHYS.maxSpeedMs / postHorizSpeed;
      vx *= s;
      vz *= s;
      velDirty = true;
    }
    if (vy > 8.5) { vy = 8.5; velDirty = true; }
    else if (vy < -25) { vy = -25; velDirty = true; }
    if (Math.hypot(vx, vz) < 0.05 && rawThr === 0 && rawBrk === 0 && contactCount > 0) {
      vx = 0; vz = 0; velDirty = true;
    }
    if (velDirty) body.setLinvel({ x: vx, y: vy, z: vz }, true);

    let avx = clamp(av1.x, -2.2, 2.2);
    let avy = clamp(av1.y, -PHYS.maxYawRate, PHYS.maxYawRate);
    let avz = clamp(av1.z, -2.2, 2.2);

    // Impact detection from sudden velocity change (e.g. Armco/concrete wall or rival hit)
    const dvx = vx - lv0.x;
    const dvz = vz - lv0.z;
    const dvHoriz = Math.hypot(dvx, dvz);
    // Expected max non-impact delta-v in 1/120 s at 6 G is ~0.5 m/s; > 3.2 m/s is a real barrier/car impact
    if (dvHoriz > 3.2) {
      const impact = dvHoriz;
      avy *= 0.45;
      avx *= 0.35;
      avz *= 0.35;
      this.camShake = Math.min(1, this.camShake + impact * 0.024);
      if (this.callbacks && typeof this.callbacks.onImpact === 'function') {
        this.callbacks.onImpact(Math.min(1, impact / 32));
      }
    }
    if (avx !== av1.x || avy !== av1.y || avz !== av1.z) {
      body.setAngvel({ x: avx, y: avy, z: avz }, true);
    }

    // Anti-flip hard guard: if somehow rolled > 55 deg after extreme barrier climb, smoothly upright
    const postBasis = basisFromQuat(rot1);
    const postYaw = Math.atan2(postBasis.fwdX, postBasis.fwdZ);
    if (postBasis.upY < 0.57) {
      const uprightQ = quatFromYaw(postYaw);
      const blendQ = slerpQuat(rot1, uprightQ, 0.35);
      body.setRotation(blendQ, true);
      body.setAngvel({ x: avx * 0.25, y: avy * 0.5, z: avz * 0.25 }, true);
      rot1 = body.rotation();
    }

    // Map-edge / void failsafe (never allow falling out of the Spa map!)
    if (!this._isIsolatedTest && this.trackColliders && this.trackColliders.ready) {
      const boundsCheck = this.trackColliders.isWithinMapBounds(tr1.x, tr1.y, tr1.z);
      if (boundsCheck.ok && contactCount > 0) {
        this.lastValidPos.x = tr1.x;
        this.lastValidPos.y = tr1.y;
        this.lastValidPos.z = tr1.z;
        this.lastValidYaw = postYaw;
      } else if (!boundsCheck.ok) {
        const info = boundsCheck.info;
        let inX = info.nearestX - this.lastValidPos.x;
        let inZ = info.nearestZ - this.lastValidPos.z;
        const inLen = Math.hypot(inX, inZ) || 1;
        inX /= inLen;
        inZ /= inLen;
        const safeX = this.lastValidPos.x + inX * 0.5;
        const safeZ = this.lastValidPos.z + inZ * 0.5;
        const gSafe = this.trackColliders.castGroundRay(safeX, Math.max(this.lastValidPos.y, info.trackY), safeZ, 18);
        const safeY = gSafe.hit ? gSafe.y + 0.05 : Math.max(this.lastValidPos.y, info.trackY);
        body.setTranslation({ x: safeX, y: safeY, z: safeZ }, true);
        body.setRotation(quatFromYaw(this.lastValidYaw), true);
        const vn = vx * inX + vz * inZ;
        if (vn < 0) {
          vx -= 1.08 * vn * inX;
          vz -= 1.08 * vn * inZ;
        }
        vx *= 0.72;
        vz *= 0.72;
        body.setLinvel({ x: vx, y: 0, z: vz }, true);
        body.setAngvel({ x: 0, y: avy * 0.35, z: 0 }, true);
        tr1 = body.translation();
        rot1 = body.rotation();
      }
    }

    // 9. Update Current Snapshot, Per-Wheel States & Ground Normal
    const finalBasis = basisFromQuat(rot1);
    const finalYaw = Math.atan2(finalBasis.fwdX, finalBasis.fwdZ);
    this.currPos.x = tr1.x;
    this.currPos.y = tr1.y;
    this.currPos.z = tr1.z;
    this.currQuat.x = rot1.x;
    this.currQuat.y = rot1.y;
    this.currQuat.z = rot1.z;
    this.currQuat.w = rot1.w;
    this.currYaw = finalYaw;

    // Average wheel contact normals for horizon-stabilized groundNormal & trackGroundY
    let gnX = 0, gnY = 0, gnZ = 0, gYsum = 0, gYcnt = 0;
    const eqLen = PHYS.suspRestLength - PHYS.suspEqCompression;
    for (let i = 0; i < 4; i++) {
      const inC = !!veh.wheelIsInContact(i);
      const sLen = inC ? veh.wheelSuspensionLength(i) : PHYS.suspRestLength;
      const wRot = veh.wheelRotation(i);
      const wSteer = veh.wheelSteering(i);
      let wSurf = this.currWheels[i].surface;
      if (inC) {
        const gObj = veh.wheelGroundObject(i);
        if (gObj && this.trackColliders) {
          const s = this.trackColliders.getSurfaceByHandle(gObj.handle);
          if (s) wSurf = s;
        }
        const cn = veh.wheelContactNormal(i);
        if (cn) {
          gnX += cn.x; gnY += cn.y; gnZ += cn.z;
        }
        const cp = veh.wheelContactPoint(i);
        if (cp) {
          gYsum += cp.y;
          gYcnt++;
        }
      }
      const suspOffsetY = clamp(eqLen - sLen, -0.08, 0.09);
      const w = this.currWheels[i];
      w.suspLength = sLen;
      w.suspTravel = PHYS.suspRestLength - sLen;
      w.suspOffsetY = suspOffsetY;
      w.steerRad = wSteer;
      w.spinRad = ((wRot % TWO_PI) + TWO_PI) % TWO_PI;
      w.isInContact = inC;
      w.surface = wSurf;
    }

    if (gYcnt > 0) {
      this.trackGroundY = gYsum / gYcnt;
      const nLen = Math.hypot(gnX, gnY, gnZ) || 1;
      const alphaN = expAlpha(12.0, dt);
      this.groundNormal.x += (gnX / nLen - this.groundNormal.x) * alphaN;
      this.groundNormal.y += (gnY / nLen - this.groundNormal.y) * alphaN;
      this.groundNormal.z += (gnZ / nLen - this.groundNormal.z) * alphaN;
      const gl = Math.hypot(this.groundNormal.x, this.groundNormal.y, this.groundNormal.z) || 1;
      this.groundNormal.x /= gl;
      this.groundNormal.y /= gl;
      this.groundNormal.z /= gl;
    } else {
      const alphaN = expAlpha(6.0, dt);
      this.groundNormal.x += (0 - this.groundNormal.x) * alphaN;
      this.groundNormal.y += (1 - this.groundNormal.y) * alphaN;
      this.groundNormal.z += (0 - this.groundNormal.z) * alphaN;
    }

    // 10. Compute Telemetry (G-forces, slip, 8-speed gearbox/RPM, brake heat, lap timing)
    const fRightX = -finalBasis.leftX, fRightY = -finalBasis.leftY, fRightZ = -finalBasis.leftZ;
    const postVFwd = vx * finalBasis.fwdX + vy * finalBasis.fwdY + vz * finalBasis.fwdZ;
    const postVRight = vx * fRightX + vy * fRightY + vz * fRightZ;
    const postSpeed = Math.hypot(postVFwd, postVRight);
    const spdKmh = postSpeed * 3.6;

    const instLongAccel = (postVFwd - vFwd) / dt;
    const instLatAccel = (postVRight - vRight) / dt + postVFwd * avy;
    const gAlpha = expAlpha(18.0, dt);
    this.longAccel += (instLongAccel - this.longAccel) * gAlpha;
    this.longG = this.longAccel / PHYS.gravity;
    const targetLatG = instLatAccel / PHYS.gravity;
    this.latG += (targetLatG - this.latG) * gAlpha;

    this.vFwd = postVFwd;
    this.vRight = postVRight;
    this.speedMs = postSpeed;
    this.speedKmh = spdKmh;
    this.yawRate = avy;
    this.vel.x = vx;
    this.vel.y = vy;
    this.vel.z = vz;
    this.slipAngleRad = postSpeed > 0.25 ? Math.atan2(postVRight, Math.max(Math.abs(postVFwd), 2.5)) : 0;

    // Automatic 8-speed F1 gearbox & 4,200 - 12,800 RPM simulation
    const absFwdKmh = Math.abs(postVFwd) * 3.6;
    if (postVFwd < -0.6) {
      this.gear = 'R';
      this.rpm = 4200 + Math.min(5500, absFwdKmh * 110);
    } else if (absFwdKmh < 2.5 && rawThr === 0) {
      this.gear = 'N';
      this.rpm += (4200 - this.rpm) * expAlpha(9, dt);
    } else {
      if (typeof this.gear !== 'number') this.gear = 1;
      while (this.gear < 8 && absFwdKmh > GEAR_MAX_KMH[this.gear] * 0.94) this.gear++;
      while (this.gear > 1 && absFwdKmh < GEAR_MAX_KMH[this.gear - 1] * 0.72) this.gear--;
      const gMin = this.gear === 1 ? 0 : GEAR_MAX_KMH[this.gear - 1] * 0.68;
      const gMax = GEAR_MAX_KMH[this.gear];
      const gFrac = clamp((absFwdKmh - gMin) / (gMax - gMin), 0, 1.04);
      const targetRpm = 4500 + gFrac * 8100 + (this.gear === 1 ? this.throttleSm * 1400 : 0);
      this.rpm += (targetRpm - this.rpm) * expAlpha(16, dt);
    }

    // Tire slip (for audio screech & drift smoke)
    const slipRatio = Math.max(
      Math.abs(this.slipAngleRad) / 0.18,
      Math.abs(postVRight) / Math.max(4.5, postSpeed * 0.30)
    );
    this.slip = Math.min(1.2, slipRatio + (handbrake && absFwdKmh > 25 ? 0.50 : 0) + throttleSlipPenalty * 1.4);

    // Brake thermal glow & impact shake decay
    const targetHeat = brakingEffort * Math.min(1, absFwdKmh / 140);
    this.brakeHeat += (targetHeat - this.brakeHeat) * expAlpha(brakingEffort > 0.1 ? 3.8 : 1.3, dt);
    this.camShake *= Math.exp(-8.0 * dt);
    if (this.camShake < 1e-4) this.camShake = 0;

    // Lap & 3-sector timing
    if (!this._isIsolatedTest) {
      const prog = trackInfo.progress;
      const lp = this.lap;
      if (lp.active) lp.time += dt;
      if (lp.prevProgress > 0.90 && prog < 0.10) {
        if (lp.active && lp.time > 40) {
          lp.s3 = lp.time - lp.s1 - lp.s2;
          lp.last = lp.time;
          let isBest = false;
          if (lp.time < lp.best) {
            lp.best = lp.time;
            isBest = true;
          }
          if (this.callbacks && typeof this.callbacks.onLapComplete === 'function') {
            this.callbacks.onLapComplete(lp.time, isBest);
          }
        }
        lp.active = true;
        lp.time = 0;
        lp.sector = 1;
        lp.s1 = 0;
        lp.s2 = 0;
        lp.s3 = 0;
      } else if (!lp.active && spdKmh > 15 && prog > 0.008 && prog < 0.15) {
        lp.active = true;
        lp.sector = 1;
      }
      if (lp.active) {
        if (lp.sector === 1 && prog >= 0.33 && prog < 0.66) {
          lp.s1 = lp.time;
          lp.sector = 2;
        } else if (lp.sector === 2 && prog >= 0.66) {
          lp.s2 = lp.time - lp.s1;
          lp.sector = 3;
        }
      }
      lp.prevProgress = prog;
    }
  }

  getRenderState(alpha = 1) {
    const a = clamp(alpha, 0, 1);
    const chassisPos = {
      x: this.prevPos.x + (this.currPos.x - this.prevPos.x) * a,
      y: this.prevPos.y + (this.currPos.y - this.prevPos.y) * a,
      z: this.prevPos.z + (this.currPos.z - this.prevPos.z) * a
    };
    const chassisQuat = slerpQuat(this.prevQuat, this.currQuat, a);
    const dYaw = wrapAngleDiff(this.currYaw, this.prevYaw);
    const renderYaw = this.prevYaw + dYaw * a;

    const wheels = this.currWheels.map((w, i) => {
      const pw = this.prevWheels[i];
      let dSpin = w.spinRad - pw.spinRad;
      if (dSpin < -Math.PI) dSpin += TWO_PI;
      else if (dSpin > Math.PI) dSpin -= TWO_PI;
      return {
        id: w.id,
        localOffset: { x: w.localOffset.x, y: w.localOffset.y, z: w.localOffset.z },
        suspLength: pw.suspLength + (w.suspLength - pw.suspLength) * a,
        suspRestLength: w.suspRestLength,
        suspTravel: w.suspTravel,
        suspOffsetY: pw.suspOffsetY + (w.suspOffsetY - pw.suspOffsetY) * a,
        steerRad: pw.steerRad + (w.steerRad - pw.steerRad) * a,
        spinRad: ((pw.spinRad + dSpin * a) % TWO_PI + TWO_PI) % TWO_PI,
        isInContact: w.isInContact,
        surface: w.surface
      };
    });

    const rival = this.trackColliders
      ? this.trackColliders.getRivalRenderState(a)
      : { active: false, pos: { x: 0, y: 0, z: 0 }, yaw: 0, wheelSpin: 0 };

    return {
      chassisPos,
      chassisQuat,
      groundNormal: { x: this.groundNormal.x, y: this.groundNormal.y, z: this.groundNormal.z },
      renderYaw,
      wheels,
      rival
    };
  }

  getTelemetry() {
    return Object.freeze({
      speedKmh: this.speedKmh,
      speedMs: this.speedMs,
      vFwd: this.vFwd,
      vRight: this.vRight,
      position: Object.freeze({ x: this.currPos.x, y: this.currPos.y, z: this.currPos.z }),
      velocity: Object.freeze({ x: this.vel.x, y: this.vel.y, z: this.vel.z }),
      yaw: this.currYaw,
      yawRate: this.yawRate,
      steerAngleRad: this.steerAngle,
      steerAngleDeg: this.steerAngle * RAD_TO_DEG,
      slipAngleRad: this.slipAngleRad,
      slipAngleDeg: this.slipAngleRad * RAD_TO_DEG,
      longAccel: this.longAccel,
      longG: this.longG,
      latG: this.latG,
      downforceMult: this.downforceMult,
      gear: this.gear,
      rpm: this.rpm,
      throttleSm: this.throttleSm,
      brakeSm: this.brakeSm,
      ers: this.ers,
      ersBoostOn: this.ersBoostOn,
      superClipping: this.superClipping,
      superClipFactor: this.superClipFactor,
      mgukPowerKw: this.mgukPowerKw,
      ersMode: this.ersMode,
      xMode: this.xMode,
      surface: this.surface,
      offTrack: this.offTrack,
      slip: this.slip,
      brakeHeat: this.brakeHeat,
      camShake: this.camShake,
      nearestTrackIdx: this.nearestTrackIdx,
      trackGroundY: this.trackGroundY,
      physicsStepCount: this.physicsStepCount,
      lastSubsteps: this.lastSubsteps,
      lastClampedDt: this.lastClampedDt,
      fixedDt: FIXED_DT,
      lap: Object.freeze({ ...this.lap }),
      wheels: Object.freeze(this.currWheels.map(w => Object.freeze({
        id: w.id,
        suspLength: w.suspLength,
        suspRestLength: w.suspRestLength,
        suspTravel: w.suspTravel,
        suspOffsetY: w.suspOffsetY,
        steerRad: w.steerRad,
        spinRad: w.spinRad,
        isInContact: w.isInContact,
        surface: w.surface
      })))
    });
  }

  /**
   * Verifies 60 FPS vs 120 FPS fixed-timestep determinism in an isolated temporary Rapier3D World
   * (zero mutation to the live world; temporary world is freed cleanly in finally).
   */
  runTimestepComparison() {
    const R = this.RAPIER;
    const runScenario = (fps, secs, initSpeedMs, inputSpec) => {
      const tmpWorld = new R.World({ x: 0, y: -9.81, z: 0 });
      tmpWorld.timestep = FIXED_DT;
      try {
        const verts = new Float32Array([
          -4000, 0, -4000,
           4000, 0, -4000,
           4000, 0,  4000,
          -4000, 0,  4000
        ]);
        const inds = new Uint32Array([0, 1, 2, 0, 2, 3]);
        const fixFlags = R.TriMeshFlags ? R.TriMeshFlags.FIX_INTERNAL_EDGES : undefined;
        const gDesc = fixFlags !== undefined
          ? R.ColliderDesc.trimesh(verts, inds, fixFlags)
          : R.ColliderDesc.trimesh(verts, inds);
        gDesc.setCollisionGroups(COLLISION_GROUPS.pack(COLLISION_GROUPS.GROUND, COLLISION_GROUPS.PLAYER));
        const gCol = tmpWorld.createCollider(gDesc);
        const surfMap = new Map([[gCol.handle, 'asphalt']]);
        const stubTrack = {
          ready: true,
          getSurfaceByHandle: (h) => surfMap.get(h) || 'asphalt',
          findNearestTrackInfo: () => ({ idx: 0, dist: 0, progress: 0, trackY: 0, nearestX: 0, nearestZ: 0 }),
          isWithinMapBounds: () => ({ ok: true, info: { trackY: 0, nearestX: 0, nearestZ: 0 } }),
          stepRival: () => {},
          getRivalRenderState: () => ({ active: false, pos: { x: 0, y: 0, z: 0 }, yaw: 0, wheelSpin: 0 })
        };
        tmpWorld.step();

        const ctrl = new F1VehicleController(R, tmpWorld, stubTrack, {}, { isolatedTest: true });
        ctrl.chassisBody.setTranslation({ x: 0, y: 0.005, z: 0 }, true);
        ctrl.chassisBody.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
        ctrl.chassisBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
        ctrl.chassisBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
        // Settle at origin
        for (let s = 0; s < 24; s++) {
          ctrl.chassisBody.resetForces(true);
          ctrl.chassisBody.resetTorques(true);
          ctrl.vehicle.updateVehicle(FIXED_DT, R.QueryFilterFlags.EXCLUDE_DYNAMIC, ctrl._wheelQueryGroups);
          tmpWorld.step();
        }
        ctrl.chassisBody.setTranslation({ x: 0, y: ctrl.chassisBody.translation().y, z: 0 }, true);
        ctrl.chassisBody.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
        ctrl.chassisBody.setLinvel({ x: 0, y: 0, z: initSpeedMs }, true);
        ctrl.chassisBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
        ctrl.currPos = { x: 0, y: ctrl.chassisBody.translation().y, z: 0 };
        ctrl.prevPos = { ...ctrl.currPos };
        ctrl.currQuat = { x: 0, y: 0, z: 0, w: 1 };
        ctrl.prevQuat = { x: 0, y: 0, z: 0, w: 1 };
        ctrl.currYaw = 0;
        ctrl.prevYaw = 0;

        const frameDt = Math.min(MAX_FRAME_DT, 1 / fps);
        const frames = Math.round(secs * fps);
        let t = 0;
        let t100 = null, t200 = null, vmax = 0;
        let peakBrakeG = 0, g100 = null, g50 = null, stopDist = null;
        let maxLatG = 0, maxSlipDeg = 0;

        for (let f = 0; f < frames; f++) {
          const { substeps } = ctrl.step(frameDt, inputSpec);
          t += substeps * FIXED_DT;
          const kmh = ctrl.speedKmh;
          if (kmh > vmax) vmax = kmh;
          if (t100 === null && kmh >= 100) t100 = t;
          if (t200 === null && kmh >= 200) t200 = t;
          if (-ctrl.longG > peakBrakeG) peakBrakeG = -ctrl.longG;
          if (g100 === null && kmh <= 100) g100 = -ctrl.longG;
          if (g50 === null && kmh <= 50) g50 = -ctrl.longG;
          if (stopDist === null && kmh <= 1.0) stopDist = ctrl.currPos.z;
          if (Math.abs(ctrl.latG) > maxLatG) maxLatG = Math.abs(ctrl.latG);
          const sd = Math.abs(ctrl.slipAngleRad * RAD_TO_DEG);
          if (sd > maxSlipDeg) maxSlipDeg = sd;
        }
        const turnRadiusM = Math.abs(ctrl.yawRate) > 1e-4 ? ctrl.speedMs / Math.abs(ctrl.yawRate) : Infinity;
        return Object.freeze({
          t100, t200, vmax, peakBrakeG, g100, g50, stopDist,
          endX: ctrl.currPos.x,
          endZ: ctrl.currPos.z,
          endYaw: ctrl.currYaw,
          maxLatG,
          maxSlipDeg,
          turnRadiusM
        });
      } finally {
        tmpWorld.free();
      }
    };

    const thrIn = { throttle: true, brake: false, left: false, right: false, handbrake: false, ersBoostOn: false };
    const brkIn = { throttle: false, brake: true, left: false, right: false, handbrake: false, ersBoostOn: false };
    const trnIn = { throttle: true, brake: false, left: true, right: false, handbrake: false, ersBoostOn: false };

    const accel60 = runScenario(60, 22, 0, thrIn);
    const accel120 = runScenario(120, 22, 0, thrIn);
    const brake60 = runScenario(60, 6, 300 / 3.6, brkIn);
    const brake120 = runScenario(120, 6, 300 / 3.6, brkIn);
    const turn60 = runScenario(60, 2.5, 200 / 3.6, trnIn);
    const turn120 = runScenario(120, 2.5, 200 / 3.6, trnIn);

    return Object.freeze({
      fixedDt: FIXED_DT,
      accel60, accel120,
      brake60, brake120,
      turn60, turn120,
      brakeDistDeltaM: Math.abs((brake60.stopDist || 0) - (brake120.stopDist || 0)),
      turnRadiusDeltaM: Math.abs(turn60.turnRadiusM - turn120.turnRadiusM),
      turnYawDeltaRad: Math.abs(turn60.endYaw - turn120.endYaw)
    });
  }
}
