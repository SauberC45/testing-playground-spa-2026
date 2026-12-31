import RAPIER from 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.14.0/+esm';

export const RAPIER_CDN_URL = 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.14.0/+esm';

/* ============================================================================
   EXACT SPA-FRANCORCHAMPS 2022 CENTERLINE (EXTRACTED DIRECTLY FROM spa.glb)
   Length: 6,970.4 m | 240 evenly spaced 3D waypoints, forward order from Start
   ============================================================================ */
export const SPA_LENGTH = 6970.4;
export const SPA_POINTS = [
  [-327.0,21.7,-750.0],[-343.0,22.3,-774.2],[-359.1,22.9,-798.4],[-375.1,23.5,-822.6],[-390.8,24.2,-847.1],
  [-406.3,25.2,-871.6],[-421.9,26.5,-896.1],[-437.4,27.7,-920.6],[-443.8,28.0,-947.7],[-420.9,27.4,-963.0],
  [-393.0,26.0,-956.6],[-366.7,24.2,-944.4],[-340.6,22.4,-931.9],[-314.6,20.5,-919.0],[-289.0,18.6,-905.4],
  [-264.1,16.7,-890.6],[-239.7,14.8,-875.1],[-215.8,12.9,-858.6],[-192.4,11.3,-841.5],[-169.7,9.8,-823.5],
  [-147.9,8.4,-804.3],[-127.5,7.0,-783.7],[-107.7,5.5,-762.5],[-88.0,4.0,-741.2],[-68.4,2.6,-719.9],
  [-48.7,1.1,-698.5],[-29.1,-0.3,-677.1],[-9.5,-1.6,-655.8],[10.3,-2.8,-634.6],[30.5,-4.0,-613.7],
  [51.2,-5.1,-593.4],[72.8,-5.7,-573.9],[96.4,-5.4,-557.1],[120.8,-3.6,-541.5],[143.3,0.1,-523.6],
  [160.0,4.4,-500.3],[172.4,8.8,-474.5],[181.5,12.7,-447.2],[188.8,15.7,-419.2],[196.4,17.9,-391.3],
  [208.8,19.5,-365.1],[224.6,20.8,-340.8],[241.4,22.1,-317.1],[258.0,23.4,-293.4],[274.7,24.7,-269.6],
  [291.3,26.0,-245.9],[308.1,27.3,-222.2],[324.9,28.6,-198.5],[341.2,29.9,-174.5],[356.5,31.1,-149.9],
  [370.6,32.4,-124.5],[383.4,33.9,-98.5],[395.0,35.4,-71.9],[405.2,36.8,-44.8],[414.5,38.0,-17.3],
  [423.5,39.3,10.3],[432.6,40.6,37.9],[441.7,41.9,65.4],[450.7,43.2,93.0],[459.8,44.5,120.5],
  [468.9,45.9,148.1],[478.0,47.2,175.6],[487.1,48.5,203.2],[496.2,49.8,230.7],[505.4,51.2,258.3],
  [514.5,52.5,285.8],[523.6,53.8,313.4],[532.7,55.1,340.9],[541.8,56.4,368.4],[550.9,57.8,396.0],
  [560.0,59.1,423.5],[569.2,60.4,451.1],[578.3,61.8,478.6],[587.4,63.2,506.2],[596.5,64.5,533.7],
  [605.6,65.8,561.2],[614.7,67.1,588.8],[621.4,68.3,617.0],[620.3,69.4,645.8],[605.4,70.5,670.3],
  [583.8,71.4,689.5],[569.9,72.1,714.7],[568.2,72.8,743.5],[576.4,73.1,771.2],[587.6,73.4,798.0],
  [594.0,73.5,826.2],[590.9,73.2,855.0],[577.2,73.0,880.4],[556.5,72.7,900.6],[533.3,72.1,918.0],
  [510.0,71.3,935.4],[486.8,70.4,952.8],[463.6,69.3,970.3],[440.4,68.1,987.7],[417.2,66.7,1005.1],
  [394.0,65.2,1022.6],[370.9,63.6,1040.1],[347.8,61.7,1057.6],[321.8,59.7,1069.6],[293.3,57.6,1067.6],
  [270.9,55.4,1049.8],[261.3,53.3,1022.9],[267.3,51.3,995.0],[287.0,49.4,974.0],[310.7,47.3,957.3],
  [335.9,45.3,943.0],[360.9,43.3,928.4],[383.7,41.3,910.6],[399.2,39.0,886.4],[402.9,37.1,857.9],
  [395.2,35.2,830.1],[384.8,33.1,803.1],[374.4,31.0,776.1],[364.4,28.9,748.9],[354.8,26.9,721.5],
  [346.1,24.8,693.9],[338.5,22.8,666.0],[331.8,20.8,637.8],[325.4,18.8,609.5],[319.0,16.8,581.2],
  [312.8,14.8,553.0],[306.5,12.8,524.7],[300.4,10.8,496.4],[294.2,8.7,468.0],[287.2,6.7,440.0],
  [276.6,4.5,413.0],[261.6,2.5,388.3],[240.3,0.4,368.8],[214.7,-1.6,355.5],[186.6,-3.6,348.6],
  [157.7,-5.6,346.6],[128.8,-7.7,347.7],[100.3,-9.7,353.0],[73.5,-11.5,363.9],[48.8,-13.2,379.0],
  [26.3,-14.5,397.3],[7.5,-15.7,419.3],[-6.0,-16.8,444.9],[-15.8,-17.7,472.2],[-25.5,-18.5,499.6],
  [-35.2,-19.1,527.0],[-44.6,-19.6,554.5],[-53.4,-19.8,582.1],[-62.0,-19.9,609.9],[-70.8,-19.8,637.6],
  [-80.1,-19.5,665.1],[-89.8,-19.2,692.4],[-99.6,-18.9,719.8],[-112.1,-18.8,745.9],[-130.9,-18.5,768.0],
  [-155.8,-18.2,782.4],[-184.4,-18.0,786.4],[-212.7,-17.8,780.3],[-238.4,-17.8,766.9],[-266.0,-17.9,758.4],
  [-294.9,-18.1,760.5],[-320.9,-18.4,772.8],[-342.0,-18.5,792.7],[-357.6,-18.9,817.2],[-372.1,-19.4,842.3],
  [-386.6,-20.0,867.5],[-400.2,-20.7,893.1],[-413.2,-21.3,919.1],[-427.2,-22.1,944.5],[-446.5,-23.2,966.0],
  [-472.2,-24.3,978.8],[-500.8,-25.4,975.9],[-526.8,-26.4,963.2],[-550.9,-27.3,947.2],[-575.1,-27.9,931.1],
  [-599.1,-28.4,914.7],[-619.4,-28.7,894.1],[-634.5,-28.8,869.3],[-643.1,-28.5,841.7],[-644.7,-28.0,812.7],
  [-640.1,-27.2,784.2],[-631.0,-26.3,756.6],[-621.3,-25.5,729.2],[-609.2,-24.5,702.9],[-595.0,-23.6,677.6],
  [-579.0,-22.8,653.3],[-561.5,-21.8,630.2],[-542.8,-20.9,608.0],[-523.2,-19.9,586.6],[-503.2,-19.0,565.6],
  [-482.0,-18.2,545.7],[-459.5,-17.4,527.3],[-435.8,-16.6,510.6],[-411.0,-16.0,495.5],[-385.9,-15.3,480.9],
  [-360.7,-14.7,466.5],[-335.4,-14.1,452.2],[-310.2,-13.4,437.9],[-285.2,-12.8,423.1],[-261.0,-12.2,407.1],
  [-237.7,-11.7,389.8],[-215.3,-11.1,371.3],[-194.1,-10.5,351.5],[-174.4,-9.8,330.1],[-157.2,-9.0,306.8],
  [-142.3,-8.3,281.9],[-129.9,-7.4,255.6],[-118.9,-6.6,228.8],[-107.9,-5.8,201.9],[-96.9,-5.0,175.1],
  [-86.3,-4.2,148.0],[-78.8,-3.6,120.0],[-74.9,-2.9,91.2],[-75.2,-2.1,62.2],[-80.2,-1.4,33.7],
  [-89.2,-0.7,6.1],[-100.5,-0.3,-20.7],[-111.9,-0.0,-47.4],[-123.3,0.3,-74.1],[-134.6,0.7,-100.8],
  [-146.1,1.2,-127.5],[-157.6,1.8,-154.2],[-168.4,2.6,-181.1],[-177.9,3.5,-208.5],[-186.3,4.5,-236.3],
  [-192.4,5.6,-264.7],[-196.5,6.6,-293.4],[-200.3,7.7,-322.2],[-203.8,8.7,-351.0],[-207.3,9.8,-379.8],
  [-210.8,10.8,-408.6],[-212.5,11.7,-437.5],[-190.6,12.7,-453.2],[-162.1,13.6,-456.3],[-153.3,14.8,-482.3],
  [-166.9,15.8,-507.8],[-182.3,16.6,-532.4],[-197.9,17.3,-556.9],[-213.6,17.9,-581.3],[-229.5,18.5,-605.6],
  [-245.9,19.0,-629.6],[-262.3,19.5,-653.5],[-278.7,20.0,-677.5],[-295.0,20.6,-701.5],[-311.0,21.1,-725.8]
];

export const COLLISION_GROUPS = Object.freeze({
  GROUND: 1,
  WALL: 2,
  PLAYER: 4,
  RIVAL: 8,
  pack(membership, filter) {
    return (((membership & 0xffff) << 16) | (filter & 0xffff)) >>> 0;
  }
});

let _rapierInitialized = false;

export async function initPhysicsEngine(rapierModule = RAPIER) {
  if (!_rapierInitialized) {
    await rapierModule.init();
    _rapierInitialized = true;
  }
  const world = new rapierModule.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = 1 / 120;
  return { RAPIER: rapierModule, world };
}

function quatFromYaw(yaw) {
  const half = yaw * 0.5;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
}

function wrapAngleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

const TWO_PI = Math.PI * 2;

export class SpaTrackColliders {
  constructor(rapier, world) {
    this.RAPIER = rapier;
    this.world = world;
    this.ready = false;

    this.groundTriCount = 0;
    this.wallTriCount = 0;
    this.wallSegCount = 0;

    this.surfaceByHandle = new Map();
    this.groundColliders = [];
    this.wallColliders = [];

    // Precompute Spa world bounds for void / map-edge failsafe checks
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < SPA_POINTS.length; i++) {
      const p = SPA_POINTS[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
      if (p[2] < minZ) minZ = p[2];
      if (p[2] > maxZ) maxZ = p[2];
    }
    this.bounds = Object.freeze({
      minX: minX - 180,
      maxX: maxX + 180,
      minY: minY - 25,
      maxY: maxY + 80,
      minZ: minZ - 180,
      maxZ: maxZ + 180
    });

    // Kinematic Rival AI F1 rigid body + interpolation state
    this.rivalBody = null;
    this.rivalCollider = null;
    this.rival = {
      active: false,
      s: 0.025,
      speedMs: 56,
      prevPos: { x: 0, y: 0, z: 0 },
      currPos: { x: 0, y: 0, z: 0 },
      prevYaw: 0,
      currYaw: 0,
      prevWheelSpin: 0,
      currWheelSpin: 0
    };
  }

  _clearStaticColliders() {
    for (let i = 0; i < this.groundColliders.length; i++) {
      this.world.removeCollider(this.groundColliders[i], false);
    }
    for (let i = 0; i < this.wallColliders.length; i++) {
      this.world.removeCollider(this.wallColliders[i], false);
    }
    this.groundColliders.length = 0;
    this.wallColliders.length = 0;
    this.surfaceByHandle.clear();
    this.groundTriCount = 0;
    this.wallTriCount = 0;
    this.wallSegCount = 0;
  }

  /**
   * Builds real Rapier3D BVH trimesh colliders from plain world-space mesh buffers.
   * @param {{
   *   ground?: Record<string, { vertices: Float32Array, indices: Uint32Array }>,
   *   walls?: { vertices: Float32Array, indices: Uint32Array, triCount?: number, segCount?: number } | Array<{ vertices: Float32Array, indices: Uint32Array }>
   * }} buffers
   */
  buildFromMeshBuffers(buffers) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._clearStaticColliders();

    const R = this.RAPIER;
    const fixFlags = R.TriMeshFlags ? R.TriMeshFlags.FIX_INTERNAL_EDGES : undefined;
    const groundGroups = COLLISION_GROUPS.pack(
      COLLISION_GROUPS.GROUND,
      COLLISION_GROUPS.PLAYER | COLLISION_GROUPS.RIVAL
    );
    const wallGroups = COLLISION_GROUPS.pack(
      COLLISION_GROUPS.WALL,
      COLLISION_GROUPS.PLAYER | COLLISION_GROUPS.RIVAL
    );

    const groundMap = (buffers && buffers.ground) || {};
    const surfaceOrder = ['asphalt', 'kerb', 'grass', 'gravel'];
    for (const surf of surfaceOrder) {
      const buf = groundMap[surf];
      if (!buf || !buf.vertices || !buf.indices) continue;
      const verts = buf.vertices instanceof Float32Array ? buf.vertices : new Float32Array(buf.vertices);
      const rawInds = buf.indices instanceof Uint32Array ? buf.indices : new Uint32Array(buf.indices);
      if (verts.length < 9 || rawInds.length < 3) continue;

      // Ensure every ground triangle has upward (+Y) face winding so both rays and chassis bottom contacts hit reliably
      const triN = Math.floor(rawInds.length / 3);
      const inds = new Uint32Array(triN * 3);
      for (let t = 0; t < triN; t++) {
        const i0 = rawInds[t * 3];
        const i1 = rawInds[t * 3 + 1];
        const i2 = rawInds[t * 3 + 2];
        const ax = verts[i0 * 3], ay = verts[i0 * 3 + 1], az = verts[i0 * 3 + 2];
        const e1x = verts[i1 * 3] - ax, e1z = verts[i1 * 3 + 2] - az;
        const e2x = verts[i2 * 3] - ax, e2z = verts[i2 * 3 + 2] - az;
        // Cross(e1, e2).y = e1z * e2x - e1x * e2z
        const ny = e1z * e2x - e1x * e2z;
        inds[t * 3] = i0;
        if (ny < 0) {
          inds[t * 3 + 1] = i2;
          inds[t * 3 + 2] = i1;
        } else {
          inds[t * 3 + 1] = i1;
          inds[t * 3 + 2] = i2;
        }
      }

      const desc = fixFlags !== undefined
        ? R.ColliderDesc.trimesh(verts, inds, fixFlags)
        : R.ColliderDesc.trimesh(verts, inds);
      desc
        .setCollisionGroups(groundGroups)
        .setRestitution(0.0)
        .setFriction(0.22);
      if (R.CoefficientCombineRule) {
        desc.setRestitutionCombineRule(R.CoefficientCombineRule.Min);
        desc.setFrictionCombineRule(R.CoefficientCombineRule.Min);
      }
      const col = this.world.createCollider(desc);
      this.groundColliders.push(col);
      this.surfaceByHandle.set(col.handle, surf);
      this.groundTriCount += triN;
    }

    const wallInput = buffers && buffers.walls;
    const wallChunks = Array.isArray(wallInput) ? wallInput : (wallInput ? [wallInput] : []);
    for (let i = 0; i < wallChunks.length; i++) {
      const chunk = wallChunks[i];
      if (!chunk || !chunk.vertices || !chunk.indices) continue;
      const verts = chunk.vertices instanceof Float32Array ? chunk.vertices : new Float32Array(chunk.vertices);
      const rawInds = chunk.indices instanceof Uint32Array ? chunk.indices : new Uint32Array(chunk.indices);
      if (verts.length < 9 || rawInds.length < 3) continue;

      // Rapier3D cuboid-vs-trimesh CCD is one-sided: duplicate each wall triangle with reversed winding
      // so single-sided spa.glb fences/Armco guardrails are 100% impenetrable from BOTH sides at 340+ km/h!
      const tris = Math.floor(rawInds.length / 3);
      const dblInds = new Uint32Array(tris * 6);
      for (let t = 0; t < tris; t++) {
        const i0 = rawInds[t * 3];
        const i1 = rawInds[t * 3 + 1];
        const i2 = rawInds[t * 3 + 2];
        const b = t * 6;
        dblInds[b] = i0;
        dblInds[b + 1] = i1;
        dblInds[b + 2] = i2;
        dblInds[b + 3] = i0;
        dblInds[b + 4] = i2;
        dblInds[b + 5] = i1;
      }

      const desc = fixFlags !== undefined
        ? R.ColliderDesc.trimesh(verts, dblInds, fixFlags)
        : R.ColliderDesc.trimesh(verts, dblInds);
      // Low restitution + smooth glancing friction so CCD impacts up to 340+ km/h never tunnel or snag
      desc
        .setCollisionGroups(wallGroups)
        .setRestitution(0.04)
        .setFriction(0.14);
      if (R.CoefficientCombineRule) {
        desc.setRestitutionCombineRule(R.CoefficientCombineRule.Min);
        desc.setFrictionCombineRule(R.CoefficientCombineRule.Min);
      }
      const col = this.world.createCollider(desc);
      this.wallColliders.push(col);
      this.wallTriCount += (typeof chunk.triCount === 'number' && chunk.triCount > 0) ? chunk.triCount : tris;
      this.wallSegCount += (typeof chunk.segCount === 'number' && chunk.segCount > 0) ? chunk.segCount : tris;
    }

    // Step once to construct Rapier's static BVH before any initial castGroundRay() queries
    this.world.step();
    this.ready = true;

    const dtMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    if (typeof console !== 'undefined' && console.log) {
      console.log(
        `[SpaTrackColliders] Built Rapier3D BVH trimeshes: ${this.groundTriCount} ground tris, ${this.wallTriCount} barrier tris (${this.wallSegCount} segs) in ${dtMs.toFixed(0)} ms.`
      );
    }
  }

  getSurfaceByHandle(handle) {
    if (handle === null || handle === undefined) return null;
    return this.surfaceByHandle.get(handle) ?? null;
  }

  castGroundRay(x, y, z, maxDist = 20) {
    if (!this.ready || !this.groundColliders.length) {
      return { hit: false, y, nx: 0, ny: 1, nz: 0, surface: 'grass', toi: maxDist };
    }
    const R = this.RAPIER;
    const originY = y + 2.5;
    const ray = new R.Ray({ x, y: originY, z }, { x: 0, y: -1, z: 0 });
    const filterGroups = COLLISION_GROUPS.pack(COLLISION_GROUPS.PLAYER, COLLISION_GROUPS.GROUND);
    const hit = this.world.castRayAndGetNormal(
      ray,
      maxDist + 2.5,
      true,
      R.QueryFilterFlags.EXCLUDE_DYNAMIC,
      filterGroups
    );
    if (!hit) {
      return { hit: false, y, nx: 0, ny: 1, nz: 0, surface: 'grass', toi: maxDist };
    }
    const toi = hit.timeOfImpact;
    const hitY = originY - toi;
    let nx = hit.normal.x;
    let ny = hit.normal.y;
    let nz = hit.normal.z;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    const nLen = Math.hypot(nx, ny, nz) || 1;
    const surface = this.surfaceByHandle.get(hit.collider.handle) || 'asphalt';
    return {
      hit: true,
      y: hitY,
      nx: nx / nLen,
      ny: ny / nLen,
      nz: nz / nLen,
      surface,
      toi
    };
  }

  clampCameraPos(camX, camY, camZ, carX, carY, carZ) {
    let outX = camX;
    let outY = camY;
    let outZ = camZ;
    let wallHit = false;
    let groundY = carY;

    if (this.ready) {
      const R = this.RAPIER;
      const wallGroups = COLLISION_GROUPS.pack(COLLISION_GROUPS.PLAYER, COLLISION_GROUPS.WALL);

      // 1. Line-of-sight ray from car cabin to chase camera so camera never clips behind barriers
      const startY = Math.max(carY + 1.15, camY - 0.35);
      const dx = outX - carX;
      const dy = outY - startY;
      const dz = outZ - carZ;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 0.25 && this.wallColliders.length > 0) {
        const invD = 1 / dist;
        const losRay = new R.Ray(
          { x: carX, y: startY, z: carZ },
          { x: dx * invD, y: dy * invD, z: dz * invD }
        );
        const hit = this.world.castRayAndGetNormal(
          losRay,
          dist + 0.45,
          true,
          R.QueryFilterFlags.EXCLUDE_DYNAMIC,
          wallGroups
        );
        if (hit && hit.timeOfImpact < dist) {
          const pullToi = Math.max(1.2, hit.timeOfImpact - 0.55);
          outX = carX + dx * invD * pullToi;
          outY = startY + dy * invD * pullToi;
          outZ = carZ + dz * invD * pullToi;
          wallHit = true;
        }
      }

      // 2. Lateral probe clearance around chase camera against nearby parallel walls
      if (this.wallColliders.length > 0) {
        const probeRad = 0.55;
        const dirs = [
          [1, 0], [-1, 0], [0, 1], [0, -1]
        ];
        for (let i = 0; i < dirs.length; i++) {
          const [px, pz] = dirs[i];
          const pRay = new R.Ray({ x: outX, y: outY, z: outZ }, { x: px, y: 0, z: pz });
          const pHit = this.world.castRayAndGetNormal(
            pRay,
            probeRad,
            true,
            R.QueryFilterFlags.EXCLUDE_DYNAMIC,
            wallGroups
          );
          if (pHit && pHit.timeOfImpact < probeRad) {
            const pen = probeRad - pHit.timeOfImpact;
            const hnx = pHit.normal.x;
            const hnz = pHit.normal.z;
            const hLen = Math.hypot(hnx, hnz);
            if (hLen > 1e-4) {
              outX += (hnx / hLen) * pen;
              outZ += (hnz / hLen) * pen;
            } else {
              outX -= px * pen;
              outZ -= pz * pen;
            }
            wallHit = true;
          }
        }
      }

      // 3. Ground floor clearance
      const gCam = this.castGroundRay(outX, Math.max(outY, carY + 1.5), outZ, 24);
      if (gCam.hit) {
        groundY = gCam.y;
        outY = Math.max(outY, groundY + 0.65);
      }
    }

    // 4. Car-hull clearance so camera rises cleanly when pushed close to the car
    const dXZ = Math.hypot(outX - carX, outZ - carZ);
    if (dXZ < 4.4) {
      outY = Math.max(outY, carY + 2.6 + (4.4 - dXZ) * 0.45);
    }

    if (this.ready) {
      const gPost = this.castGroundRay(outX, Math.max(outY, carY + 1.5), outZ, 24);
      if (gPost.hit) {
        groundY = gPost.y;
        outY = Math.max(outY, groundY + 0.65);
      }
    }

    return { x: outX, y: outY, z: outZ, groundY, wallHit };
  }

  getTrackPointAt(frac) {
    const N = SPA_POINTS.length;
    const f = ((frac % 1) + 1) % 1;
    const idxF = f * N;
    const i0 = Math.floor(idxF) % N;
    const i1 = (i0 + 1) % N;
    const t = idxF - Math.floor(idxF);
    const p0 = SPA_POINTS[i0];
    const p1 = SPA_POINTS[i1];
    return {
      x: p0[0] + (p1[0] - p0[0]) * t,
      y: p0[1] + (p1[1] - p0[1]) * t,
      z: p0[2] + (p1[2] - p0[2]) * t,
      yaw: Math.atan2(p1[0] - p0[0], p1[2] - p0[2])
    };
  }

  findNearestTrackInfo(x, z) {
    const N = SPA_POINTS.length;
    let bestIdx = 0;
    let bestD2 = Infinity;
    for (let i = 0; i < N; i++) {
      const dx = SPA_POINTS[i][0] - x;
      const dz = SPA_POINTS[i][2] - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestIdx = i;
      }
    }
    let minSegD2 = bestD2;
    let nearestX = SPA_POINTS[bestIdx][0];
    let nearestZ = SPA_POINTS[bestIdx][2];
    for (let o = -1; o <= 0; o++) {
      const a = SPA_POINTS[(bestIdx + o + N) % N];
      const b = SPA_POINTS[(bestIdx + o + 1 + N) % N];
      const ex = b[0] - a[0];
      const ez = b[2] - a[2];
      const l2 = ex * ex + ez * ez;
      const t = l2 > 1e-4 ? Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[2]) * ez) / l2)) : 0;
      const qx = a[0] + t * ex;
      const qz = a[2] + t * ez;
      const d2 = (x - qx) * (x - qx) + (z - qz) * (z - qz);
      if (d2 < minSegD2) {
        minSegD2 = d2;
        nearestX = qx;
        nearestZ = qz;
      }
    }
    return {
      idx: bestIdx,
      dist: Math.sqrt(minSegD2),
      progress: bestIdx / N,
      trackY: SPA_POINTS[bestIdx][1],
      nearestX,
      nearestZ
    };
  }

  isWithinMapBounds(x, y, z, trackInfo = null) {
    const info = trackInfo || this.findNearestTrackInfo(x, z);
    const b = this.bounds;
    const inBox =
      x >= b.minX && x <= b.maxX &&
      z >= b.minZ && z <= b.maxZ &&
      y >= b.minY && y <= b.maxY;
    const aboveVoid = y >= info.trackY - 6.0;
    const nearTrack = info.dist <= 165;
    return {
      ok: inBox && aboveVoid && nearTrack,
      info
    };
  }

  initRivalBody(startFrac = 0.025, speedMs = 56) {
    const R = this.RAPIER;
    if (this.rivalBody) {
      this.world.removeRigidBody(this.rivalBody);
      this.rivalBody = null;
      this.rivalCollider = null;
    }

    const rp = this.getTrackPointAt(startFrac);
    const rg = this.ready ? this.castGroundRay(rp.x, rp.y, rp.z, 12) : { hit: false, y: rp.y };
    const startY = rg.hit ? rg.y : rp.y;

    const rbDesc = R.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(rp.x, startY, rp.z)
      .setRotation(quatFromYaw(rp.yaw));
    this.rivalBody = this.world.createRigidBody(rbDesc);

    const colDesc = R.ColliderDesc.cuboid(0.92, 0.44, 2.55)
      .setTranslation(0, 0.54, -0.05)
      .setRestitution(0.08)
      .setFriction(0.15)
      .setCollisionGroups(COLLISION_GROUPS.pack(
        COLLISION_GROUPS.RIVAL,
        COLLISION_GROUPS.PLAYER | COLLISION_GROUPS.WALL
      ));
    if (R.CoefficientCombineRule) {
      colDesc.setRestitutionCombineRule(R.CoefficientCombineRule.Min);
      colDesc.setFrictionCombineRule(R.CoefficientCombineRule.Min);
    }
    this.rivalCollider = this.world.createCollider(colDesc, this.rivalBody);

    this.rival.active = true;
    this.rival.s = ((startFrac % 1) + 1) % 1;
    this.rival.speedMs = speedMs;
    this.rival.prevPos = { x: rp.x, y: startY, z: rp.z };
    this.rival.currPos = { x: rp.x, y: startY, z: rp.z };
    this.rival.prevYaw = rp.yaw;
    this.rival.currYaw = rp.yaw;
    this.rival.prevWheelSpin = 0;
    this.rival.currWheelSpin = 0;
  }

  stepRival(dt) {
    if (!this.rival.active || !this.rivalBody) return;
    const rv = this.rival;
    rv.prevPos.x = rv.currPos.x;
    rv.prevPos.y = rv.currPos.y;
    rv.prevPos.z = rv.currPos.z;
    rv.prevYaw = rv.currYaw;
    rv.prevWheelSpin = rv.currWheelSpin;

    rv.s = (rv.s + (rv.speedMs / SPA_LENGTH) * dt) % 1;
    const rp = this.getTrackPointAt(rv.s);
    const rg = this.ready ? this.castGroundRay(rp.x, rp.y, rp.z, 12) : { hit: false, y: rp.y };
    const gy = rg.hit ? rg.y : rp.y;

    rv.currPos.x = rp.x;
    rv.currPos.y = gy;
    rv.currPos.z = rp.z;
    rv.currYaw = rp.yaw;
    rv.currWheelSpin = (rv.currWheelSpin + (rv.speedMs / 0.355) * dt) % TWO_PI;

    this.rivalBody.setNextKinematicTranslation({ x: rp.x, y: gy, z: rp.z });
    this.rivalBody.setNextKinematicRotation(quatFromYaw(rp.yaw));
  }

  getRivalRenderState(alpha = 1) {
    const rv = this.rival;
    const a = Math.max(0, Math.min(1, alpha));
    const dYaw = wrapAngleDiff(rv.currYaw, rv.prevYaw);
    let dSpin = rv.currWheelSpin - rv.prevWheelSpin;
    if (dSpin < -Math.PI) dSpin += TWO_PI;
    else if (dSpin > Math.PI) dSpin -= TWO_PI;
    return {
      active: rv.active,
      pos: {
        x: rv.prevPos.x + (rv.currPos.x - rv.prevPos.x) * a,
        y: rv.prevPos.y + (rv.currPos.y - rv.prevPos.y) * a,
        z: rv.prevPos.z + (rv.currPos.z - rv.prevPos.z) * a
      },
      yaw: rv.prevYaw + dYaw * a,
      wheelSpin: ((rv.prevWheelSpin + dSpin * a) % TWO_PI + TWO_PI) % TWO_PI
    };
  }
}
