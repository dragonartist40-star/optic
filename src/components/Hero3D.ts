import * as THREE from 'three';

export type FrameShape = 'round' | 'square' | 'cateye' | 'navigator';
export type FrameFinish = 'silver' | 'champagne' | 'obsidian' | 'bronze';
export type LensTint = 'clear' | 'bluelight' | 'amber' | 'smoke';

export interface Hero3DController {
  setShape: (shape: FrameShape) => void;
  setFinish: (finish: FrameFinish) => void;
  setTint: (tint: LensTint) => void;
  resetView: () => void;
  destroy: () => void;
}

const FINISH_COLORS: Record<FrameFinish, { color: number; accent: number; metalness: number; roughness: number }> = {
  silver: { color: 0x94a3b8, accent: 0xcbd5e1, metalness: 0.94, roughness: 0.14 },
  champagne: { color: 0xb08d57, accent: 0xd4af37, metalness: 0.9, roughness: 0.18 },
  obsidian: { color: 0x1e2430, accent: 0x64748b, metalness: 0.78, roughness: 0.28 },
  bronze: { color: 0x8c5a45, accent: 0xc08468, metalness: 0.88, roughness: 0.2 },
};

const TINT_CONFIG: Record<LensTint, { color: number; opacity: number }> = {
  clear: { color: 0xf1f5f9, opacity: 0.24 },
  bluelight: { color: 0x7dd3fc, opacity: 0.34 },
  amber: { color: 0xfbbf24, opacity: 0.42 },
  smoke: { color: 0x334155, opacity: 0.58 },
};

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createCatEyeShape(side: -1 | 1): THREE.Shape {
  const s = new THREE.Shape();
  // Winged upward outer corner
  const outerX = side * 0.96;
  const innerX = -side * 0.78;
  s.moveTo(innerX, 0.42);
  s.quadraticCurveTo(0, 0.56, outerX, 0.74);
  s.quadraticCurveTo(outerX * 1.04, 0.05, outerX * 0.72, -0.58);
  s.quadraticCurveTo(0, -0.78, innerX, -0.45);
  s.quadraticCurveTo(innerX * 1.05, 0, innerX, 0.42);
  return s;
}

function createNavigatorShape(side: -1 | 1): THREE.Shape {
  const s = new THREE.Shape();
  const outerX = side * 0.94;
  const innerX = -side * 0.82;
  s.moveTo(innerX, 0.58);
  s.lineTo(outerX, 0.58);
  s.quadraticCurveTo(outerX * 1.02, -0.2, outerX * 0.72, -0.64);
  s.quadraticCurveTo(0, -0.78, innerX * 0.82, -0.52);
  s.quadraticCurveTo(innerX * 1.04, 0.1, innerX, 0.58);
  return s;
}

export function initHero3D(container: HTMLElement): Hero3DController {
  const scene = new THREE.Scene();

  const width = container.clientWidth || 600;
  const height = container.clientHeight || 480;

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 6.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Studio Lighting
  const ambientLight = new THREE.AmbientLight(0xfffbeb, 1.5);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(0xffffff, 5.5, 25);
  keyLight.position.set(3.5, 3.2, 4.5);
  scene.add(keyLight);

  const warmFill = new THREE.PointLight(0xfde68a, 3.4, 22);
  warmFill.position.set(-3.8, -1.5, 3.5);
  scene.add(warmFill);

  const rimLight = new THREE.DirectionalLight(0xcbd5e1, 2.4);
  rimLight.position.set(0, 4.5, -4);
  scene.add(rimLight);

  // Materials
  const frameMaterial = new THREE.MeshStandardMaterial({
    color: FINISH_COLORS.silver.color,
    metalness: FINISH_COLORS.silver.metalness,
    roughness: FINISH_COLORS.silver.roughness,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: FINISH_COLORS.champagne.color,
    metalness: 0.9,
    roughness: 0.16,
  });

  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: TINT_CONFIG.clear.color,
    transparent: true,
    opacity: TINT_CONFIG.clear.opacity,
    roughness: 0.04,
    metalness: 0.08,
    transmission: 0.84,
    ior: 1.52,
    reflectivity: 0.95,
    side: THREE.DoubleSide,
  });

  // Root Spectacles Group
  const glassesGroup = new THREE.Group();
  scene.add(glassesGroup);

  const buildGlasses = (shape: FrameShape) => {
    while (glassesGroup.children.length > 0) {
      const child = glassesGroup.children[0];
      glassesGroup.remove(child);
    }

    const offsetX = 1.14;

    if (shape === 'round') {
      const rimGeo = new THREE.TorusGeometry(0.88, 0.048, 24, 72);
      const leftRim = new THREE.Mesh(rimGeo, frameMaterial);
      leftRim.position.set(-offsetX, 0, 0);
      glassesGroup.add(leftRim);

      const rightRim = new THREE.Mesh(rimGeo, frameMaterial);
      rightRim.position.set(offsetX, 0, 0);
      glassesGroup.add(rightRim);

      const lensGeo = new THREE.CircleGeometry(0.85, 64);
      const leftLens = new THREE.Mesh(lensGeo, lensMaterial);
      leftLens.position.set(-offsetX, 0, 0.01);
      glassesGroup.add(leftLens);

      const rightLens = new THREE.Mesh(lensGeo, lensMaterial);
      rightLens.position.set(offsetX, 0, 0.01);
      glassesGroup.add(rightLens);
    } else {
      const buildSide = (side: -1 | 1) => {
        let s: THREE.Shape;
        if (shape === 'square') {
          s = createRoundedRectShape(1.66, 1.32, 0.24);
        } else if (shape === 'cateye') {
          s = createCatEyeShape(side);
        } else {
          s = createNavigatorShape(side);
        }

        // Lens fill
        const lensGeo = new THREE.ShapeGeometry(s, 32);
        const lens = new THREE.Mesh(lensGeo, lensMaterial);
        lens.position.set(side * offsetX, 0, 0.01);
        glassesGroup.add(lens);

        // Rim outline using TubeGeometry along shape points
        const pts = s.getPoints(64).map((p) => new THREE.Vector3(p.x + side * offsetX, p.y, 0));
        const rimCurve = new THREE.CatmullRomCurve3(pts, true);
        const thickness = shape === 'navigator' ? 0.026 : 0.052;
        const rimGeo = new THREE.TubeGeometry(rimCurve, 72, thickness, 12, true);
        const rimMesh = new THREE.Mesh(rimGeo, frameMaterial);
        glassesGroup.add(rimMesh);
      };

      buildSide(-1);
      buildSide(1);
    }

    // Bridge
    const bridgeY = shape === 'navigator' ? 0.42 : 0.14;
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, bridgeY, 0),
      new THREE.Vector3(0, bridgeY + 0.14, 0.08),
      new THREE.Vector3(0.3, bridgeY, 0),
    ]);
    glassesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 24, 0.036, 12, false), accentMaterial));

    if (shape === 'navigator') {
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 12), accentMaterial);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 0.58, 0.01);
      glassesGroup.add(topBar);
    }

    // Hinges & Temples
    const hingeGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.14, 16);
    hingeGeo.rotateZ(Math.PI / 2);

    [-1, 1].forEach((side) => {
      const hingeY = shape === 'cateye' ? 0.46 : shape === 'navigator' ? 0.36 : 0.16;
      const hingeX = side * 2.04;
      const hinge = new THREE.Mesh(hingeGeo, accentMaterial);
      hinge.position.set(hingeX, hingeY, -0.05);
      glassesGroup.add(hinge);

      const templeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(hingeX, hingeY, -0.05),
        new THREE.Vector3(side * 2.14, hingeY - 0.02, -1.4),
        new THREE.Vector3(side * 2.08, hingeY - 0.1, -2.45),
        new THREE.Vector3(side * 1.98, hingeY - 0.38, -2.9),
      ]);
      glassesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(templeCurve, 32, 0.035, 12, false), frameMaterial));
    });
  };

  buildGlasses('round');

  // Subtle floating spatial rings in background
  const orbitRingGeo = new THREE.TorusGeometry(2.55, 0.008, 12, 96);
  const orbitRingMat = new THREE.MeshStandardMaterial({
    color: 0xb08d57,
    metalness: 0.8,
    roughness: 0.25,
    transparent: true,
    opacity: 0.32,
  });
  const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
  orbitRing.rotation.x = 1.15;
  orbitRing.rotation.y = 0.25;
  orbitRing.position.z = -1.2;
  scene.add(orbitRing);

  // Floating silver particles
  const particleCount = 55;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 9;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x94a3b8,
    size: 0.05,
    transparent: true,
    opacity: 0.5,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Interactive pointer drag & parallax
  let targetRotX = 0.08;
  let targetRotY = -0.28;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.009;
      targetRotX += dy * 0.007;
      targetRotX = Math.max(-0.65, Math.min(0.65, targetRotX));
      prevX = e.clientX;
      prevY = e.clientY;
    } else {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 0.35 - 0.16;
      targetRotX = ny * 0.16 + 0.06;
    }
  };

  const onPointerUp = () => {
    isDragging = false;
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  const onResize = () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener('resize', onResize);

  let rafId = 0;
  const clock = new THREE.Clock();

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    glassesGroup.position.y = Math.sin(t * 1.35) * 0.09;
    glassesGroup.rotation.y += (targetRotY + Math.sin(t * 0.55) * 0.12 - glassesGroup.rotation.y) * 0.065;
    glassesGroup.rotation.x += (targetRotX - glassesGroup.rotation.x) * 0.065;

    orbitRing.rotation.z = t * 0.12;
    particles.rotation.y = t * 0.035;
    renderer.render(scene, camera);
  };
  animate();

  return {
    setShape: (shape: FrameShape) => buildGlasses(shape),
    setFinish: (finish: FrameFinish) => {
      const cfg = FINISH_COLORS[finish];
      frameMaterial.color.setHex(cfg.color);
      frameMaterial.metalness = cfg.metalness;
      frameMaterial.roughness = cfg.roughness;
      accentMaterial.color.setHex(cfg.accent);
    },
    setTint: (tint: LensTint) => {
      const cfg = TINT_CONFIG[tint];
      lensMaterial.color.setHex(cfg.color);
      lensMaterial.opacity = cfg.opacity;
    },
    resetView: () => {
      targetRotX = 0.08;
      targetRotY = -0.28;
    },
    destroy: () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    },
  };
}
