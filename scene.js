import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/**
 * Builds a smooth, twist-free beveled glass ribbon arch by sweeping a rounded-rectangle
 * cross-section along a 3D CatmullRomCurve3 using a stable ribbon width axis.
 */
function createBeveledRibbonGeometry(curve, options) {
  const {
    lengthSegments = 112,
    width = 0.68,
    thickness = 0.16,
    bevel = 0.048,
    profileSegments = 24,
    widthAxis = new THREE.Vector3(0, 0, 1),
  } = options;

  const hw = width * 0.5;
  const ht = thickness * 0.5;
  const r = Math.min(bevel, hw * 0.45, ht * 0.48);

  const corners = [
    { cx: hw - r, cy: ht - r, a0: 0, a1: Math.PI * 0.5 },
    { cx: -hw + r, cy: ht - r, a0: Math.PI * 0.5, a1: Math.PI },
    { cx: -hw + r, cy: -ht + r, a0: Math.PI, a1: Math.PI * 1.5 },
    { cx: hw - r, cy: -ht + r, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ];

  const perCorner = Math.max(3, Math.round(profileSegments / 4));
  const profile = [];
  for (const c of corners) {
    for (let i = 0; i <= perCorner; i++) {
      const a = c.a0 + ((c.a1 - c.a0) * i) / perCorner;
      profile.push({ x: c.cx + Math.cos(a) * r, y: c.cy + Math.sin(a) * r });
    }
  }
  const ringCount = profile.length;

  const positions = [];
  const uvs = [];
  const indices = [];

  const axis = widthAxis.clone().normalize();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= lengthSegments; i++) {
    const u = i / lengthSegments;
    const pt = curve.getPointAt(u);
    curve.getTangentAt(u, tangent).normalize();

    // Project fixed ribbon width axis perpendicular to curve tangent: zero flipping or twisting
    side.copy(axis).addScaledVector(tangent, -axis.dot(tangent)).normalize();
    normal.crossVectors(tangent, side).normalize();

    for (let j = 0; j < ringCount; j++) {
      const p = profile[j];
      const vx = pt.x + side.x * p.x + normal.x * p.y;
      const vy = pt.y + side.y * p.x + normal.y * p.y;
      const vz = pt.z + side.z * p.x + normal.z * p.y;
      positions.push(vx, vy, vz);
      uvs.push(u, j / ringCount);
    }
  }

  for (let i = 0; i < lengthSegments; i++) {
    const rowA = i * ringCount;
    const rowB = (i + 1) * ringCount;
    for (let j = 0; j < ringCount; j++) {
      const jNext = (j + 1) % ringCount;
      const a = rowA + j;
      const b = rowB + j;
      const c = rowB + jNext;
      const d = rowA + jNext;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Cap both ends cleanly
  const startCenterIdx = positions.length / 3;
  const startPt = curve.getPointAt(0);
  positions.push(startPt.x, startPt.y, startPt.z);
  uvs.push(0, 0.5);
  for (let j = 0; j < ringCount; j++) {
    const jNext = (j + 1) % ringCount;
    indices.push(startCenterIdx, j, jNext);
  }

  const endCenterIdx = positions.length / 3;
  const endPt = curve.getPointAt(1);
  positions.push(endPt.x, endPt.y, endPt.z);
  uvs.push(1, 0.5);
  const lastRow = lengthSegments * ringCount;
  for (let j = 0; j < ringCount; j++) {
    const jNext = (j + 1) % ringCount;
    indices.push(endCenterIdx, lastRow + jNext, lastRow + j);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates an artistic pastel caustic-style floor glow texture (visual approximation).
 */
function createFloorGlowTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);

  const glows = [
    { x: 0.48, y: 0.52, r: 0.46, c0: "rgba(154, 178, 224, 0.34)", c1: "rgba(154, 178, 224, 0)" },
    { x: 0.42, y: 0.50, r: 0.34, c0: "rgba(130, 212, 255, 0.44)", c1: "rgba(130, 212, 255, 0)" },
    { x: 0.58, y: 0.48, r: 0.34, c0: "rgba(196, 168, 255, 0.40)", c1: "rgba(196, 168, 255, 0)" },
    { x: 0.38, y: 0.56, r: 0.25, c0: "rgba(255, 218, 146, 0.42)", c1: "rgba(255, 218, 146, 0)" },
    { x: 0.62, y: 0.56, r: 0.26, c0: "rgba(255, 178, 216, 0.38)", c1: "rgba(255, 178, 216, 0)" },
  ];

  for (const g of glows) {
    const grad = ctx.createRadialGradient(
      g.x * size,
      g.y * size,
      0,
      g.x * size,
      g.y * size,
      g.r * size
    );
    grad.addColorStop(0, g.c0);
    grad.addColorStop(1, g.c1);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a balanced studio environment with crisp white softboxes, cool negative-fill
 * panels (for realistic glass edge definition), and restrained pastel prism light strips.
 */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();

  const cards = [
    // Negative-fill studio flags give clear glass crisp dark-silver bevel contrast
    { color: 0x26324d, pos: [-5.2, 0.8, 1.4], scale: [1.8, 4.8, 0.1] },
    { color: 0x2c3754, pos: [5.2, 0.6, 1.2], scale: [1.8, 4.8, 0.1] },
    { color: 0x384668, pos: [0.0, -3.6, 0.8], scale: [7.5, 1.4, 0.1] },
    { color: 0x324062, pos: [0.0, 2.2, -5.4], scale: [5.2, 1.4, 0.1] },

    // Vivid pastel prism light strips refracted along curved glass bevels
    { color: 0x56d0ff, pos: [-4.0, 3.0, 2.6], scale: [2.8, 1.4, 0.1] },
    { color: 0xa488ff, pos: [4.0, 3.2, 2.4], scale: [2.8, 1.4, 0.1] },
    { color: 0xff86c2, pos: [3.2, 1.2, -3.4], scale: [2.6, 1.3, 0.1] },
    { color: 0xffd778, pos: [-3.2, 1.4, -3.2], scale: [2.6, 1.3, 0.1] },

    // Overhead crisp white specular softbox
    { color: 0xffffff, pos: [0.2, 5.4, 1.8], scale: [5.0, 2.4, 0.1] },
  ];

  const cardGeo = new THREE.BoxGeometry(1, 1, 1);
  const extraMats = [];
  for (const c of cards) {
    const mat = new THREE.MeshBasicMaterial({ color: c.color });
    extraMats.push(mat);
    const mesh = new THREE.Mesh(cardGeo, mat);
    mesh.position.set(...c.pos);
    mesh.scale.set(...c.scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  }

  const envRT = pmrem.fromScene(envScene, 0.025);

  cardGeo.dispose();
  for (const m of extraMats) m.dispose();
  envScene.dispose();
  pmrem.dispose();

  return envRT;
}

export function mountGlassSculpture({ stage, canvas, reducedMotion = false }) {
  let isReducedMotion = Boolean(reducedMotion);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;

  const scene = new THREE.Scene();
  // Match page base #F7F9FE so transmission refracts the bright studio cleanly
  scene.background = new THREE.Color(0xf7f9fe);

  const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 40);
  camera.position.set(0.18, 0.88, 5.55);
  camera.lookAt(0.04, 0.02, 0);

  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(3.2, 5.4, 4.2);
  scene.add(keyLight);

  const coolFill = new THREE.DirectionalLight(0xbbe4ff, 0.9);
  coolFill.position.set(-4.4, 2.2, 2.4);
  scene.add(coolFill);

  const warmRim = new THREE.DirectionalLight(0xffd2e8, 0.8);
  warmRim.position.set(2.8, 1.4, -4.0);
  scene.add(warmRim);

  // Clear liquid-glass material (opacity: 1 with physical transmission + chromatic dispersion)
  const glassOptions = {
    color: 0xf4f7ff,
    transmission: 0.92,
    opacity: 1,
    transparent: false,
    roughness: 0.05,
    metalness: 0.02,
    ior: 1.5,
    thickness: 1.35,
    iridescence: 0.82,
    iridescenceIOR: 1.36,
    iridescenceThicknessRange: [160, 520],
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.4,
    attenuationColor: new THREE.Color(0xdbe6ff),
    attenuationDistance: 2.9,
  };
  if ("dispersion" in THREE.MeshPhysicalMaterial.prototype) {
    glassOptions.dispersion = 1.15;
  }
  const glassMaterial = new THREE.MeshPhysicalMaterial(glassOptions);

  const DEFAULT_ROT_Y = -0.24;
  const DEFAULT_ROT_X = 0.05;

  const sculptureGroup = new THREE.Group();
  sculptureGroup.rotation.set(DEFAULT_ROT_X, DEFAULT_ROT_Y, 0);
  scene.add(sculptureGroup);

  // Arch 1: Tall sweeping glass ribbon arch
  const archCurveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.46, -0.96, 0.14),
    new THREE.Vector3(-1.26, 0.24, -0.02),
    new THREE.Vector3(-0.34, 1.28, -0.24),
    new THREE.Vector3(0.62, 0.84, -0.14),
    new THREE.Vector3(1.12, -0.12, 0.10),
    new THREE.Vector3(1.34, -0.96, 0.26),
  ]);
  const archGeoA = createBeveledRibbonGeometry(archCurveA, {
    lengthSegments: 112,
    width: 0.64,
    thickness: 0.15,
    bevel: 0.048,
    widthAxis: new THREE.Vector3(0.18, 0, 1),
  });
  const archMeshA = new THREE.Mesh(archGeoA, glassMaterial);
  sculptureGroup.add(archMeshA);

  // Arch 2: Interlocking foreground glass ribbon arch curving through Arch 1
  const archCurveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.08, -0.96, 0.44),
    new THREE.Vector3(-0.42, -0.08, 0.56),
    new THREE.Vector3(0.52, 0.68, 0.24),
    new THREE.Vector3(1.32, 0.24, -0.14),
    new THREE.Vector3(1.62, -0.96, -0.40),
  ]);
  const archGeoB = createBeveledRibbonGeometry(archCurveB, {
    lengthSegments: 112,
    width: 0.58,
    thickness: 0.14,
    bevel: 0.044,
    widthAxis: new THREE.Vector3(-0.34, 0, 1),
  });
  const archMeshB = new THREE.Mesh(archGeoB, glassMaterial);
  sculptureGroup.add(archMeshB);

  // Soft pale ground glow beneath the sculpture (artistic approximation)
  const glowTex = createFloorGlowTexture();
  const floorGeo = new THREE.PlaneGeometry(5.2, 3.2);
  const floorMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.position.set(0.08, -1.02, 0.06);
  scene.add(floorMesh);

  // Sizing & DPR cap (1.5 on phones, 2 on desktop)
  function updateSize() {
    const rect = stage.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dprCap = window.innerWidth < 768 ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    requestFrame();
  }

  let targetRotY = DEFAULT_ROT_Y;
  let targetRotX = DEFAULT_ROT_X;
  let currentRotY = DEFAULT_ROT_Y;
  let currentRotX = DEFAULT_ROT_X;

  let rafId = 0;
  let isVisible = true;
  let isContextLost = false;
  let isDisposed = false;

  function renderOnce() {
    if (isDisposed || isContextLost) return;
    renderer.render(scene, camera);
  }

  function animate() {
    rafId = 0;
    if (isDisposed || isContextLost || !isVisible || document.hidden) return;

    if (isReducedMotion) {
      currentRotY = targetRotY;
      currentRotX = targetRotX;
    } else {
      currentRotY += (targetRotY - currentRotY) * 0.14;
      currentRotX += (targetRotX - currentRotX) * 0.14;
    }

    sculptureGroup.rotation.y = currentRotY;
    sculptureGroup.rotation.x = currentRotX;
    renderOnce();

    const settled =
      Math.abs(targetRotY - currentRotY) < 0.0005 &&
      Math.abs(targetRotX - currentRotX) < 0.0005;

    if (!settled && !isReducedMotion) {
      rafId = window.requestAnimationFrame(animate);
    } else if (settled) {
      sculptureGroup.rotation.y = targetRotY;
      sculptureGroup.rotation.x = targetRotX;
      currentRotY = targetRotY;
      currentRotX = targetRotX;
      renderOnce();
    }
  }

  function requestFrame() {
    if (isDisposed || isContextLost || !isVisible || document.hidden) return;
    if (!rafId) {
      rafId = window.requestAnimationFrame(animate);
    }
  }

  /* Pointer gestures (horizontal drag rotates; vertical touch swipes scroll) */
  let activePointerId = null;
  let pointerType = "";
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let gestureState = "idle";

  function endPointerGesture(pointerId) {
    if (activePointerId !== pointerId) return;
    if (stage.hasPointerCapture && stage.hasPointerCapture(pointerId)) {
      try {
        stage.releasePointerCapture(pointerId);
      } catch {
        // Ignore if already released.
      }
    }
    activePointerId = null;
    gestureState = "idle";
    stage.classList.remove("is-dragging");
  }

  function onPointerDown(event) {
    if (activePointerId !== null) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    activePointerId = event.pointerId;
    pointerType = event.pointerType;
    startX = event.clientX;
    startY = event.clientY;
    lastX = event.clientX;
    lastY = event.clientY;

    if (pointerType === "touch") {
      gestureState = "pending";
    } else {
      gestureState = "rotating";
      stage.classList.add("is-dragging");
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failure.
      }
    }
  }

  function onPointerMove(event) {
    if (activePointerId !== event.pointerId) return;

    const totalDx = event.clientX - startX;
    const totalDy = event.clientY - startY;

    if (gestureState === "pending") {
      const absDx = Math.abs(totalDx);
      const absDy = Math.abs(totalDy);
      if (absDx < 8 && absDy < 8) return;

      if (absDx > absDy * 1.25) {
        gestureState = "rotating";
        stage.classList.add("is-dragging");
        try {
          stage.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture failure.
        }
      } else {
        gestureState = "scrolling";
        return;
      }
    }

    if (gestureState !== "rotating") return;

    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;

    targetRotY += dx * 0.0095;
    if (pointerType !== "touch") {
      targetRotX = Math.max(-0.32, Math.min(0.42, targetRotX + dy * 0.0045));
    }

    requestFrame();
  }

  function onPointerUp(event) {
    endPointerGesture(event.pointerId);
  }

  function onPointerCancel(event) {
    endPointerGesture(event.pointerId);
  }

  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointercancel", onPointerCancel);

  let visObserver = null;
  if ("IntersectionObserver" in window) {
    visObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          if (isVisible) requestFrame();
        }
      },
      { threshold: 0.02 }
    );
    visObserver.observe(stage);
  }

  function onVisibilityChange() {
    if (!document.hidden && isVisible) {
      requestFrame();
    }
  }
  document.addEventListener("visibilitychange", onVisibilityChange);

  let resizeObserver = null;
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(stage);
  } else {
    window.addEventListener("resize", updateSize);
  }

  function onContextLost(event) {
    event.preventDefault();
    isContextLost = true;
    stage.classList.remove("is-3d-ready");
  }

  function onContextRestored() {
    isContextLost = false;
    stage.classList.add("is-3d-ready");
    requestFrame();
  }

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  updateSize();
  renderOnce();
  stage.classList.add("is-3d-ready");

  return {
    rotateBy(deltaRadians) {
      targetRotY += deltaRadians;
      requestFrame();
    },
    resetView() {
      targetRotY = DEFAULT_ROT_Y;
      targetRotX = DEFAULT_ROT_X;
      requestFrame();
    },
    setReducedMotion(reduced) {
      isReducedMotion = Boolean(reduced);
      if (isReducedMotion) {
        currentRotY = targetRotY;
        currentRotX = targetRotX;
        sculptureGroup.rotation.y = currentRotY;
        sculptureGroup.rotation.x = currentRotX;
        renderOnce();
      }
    },
    destroy() {
      isDisposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("pointercancel", onPointerCancel);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (visObserver) visObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener("resize", updateSize);
      archGeoA.dispose();
      archGeoB.dispose();
      floorGeo.dispose();
      glassMaterial.dispose();
      floorMat.dispose();
      if (glowTex) glowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
