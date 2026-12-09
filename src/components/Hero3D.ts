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
  silver: { color: 0x94a3b8, accent: 0xcbd5e1, metalness: 0.96, roughness: 0.12 },
  champagne: { color: 0xb08d57, accent: 0xe6c88a, metalness: 0.92, roughness: 0.16 },
  obsidian: { color: 0x1e2430, accent: 0x64748b, metalness: 0.82, roughness: 0.24 },
  bronze: { color: 0x8c5a45, accent: 0xc88d70, metalness: 0.9, roughness: 0.18 },
};

const TINT_CONFIG: Record<LensTint, { color: number; opacity: number }> = {
  clear: { color: 0xf8fafc, opacity: 0.22 },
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

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
  camera.position.set(0, 0.22, 6.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Studio Three-Point + Rim Lighting
  const ambientLight = new THREE.AmbientLight(0xfffbeb, 1.5);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
  keyLight.position.set(4, 4, 5);
  scene.add(keyLight);

  const warmFill = new THREE.PointLight(0xfde68a, 3.6, 22);
  warmFill.position.set(-4, -1.2, 3.8);
  scene.add(warmFill);

  const coolSpecular = new THREE.PointLight(0xbae6fd, 2.6, 20);
  coolSpecular.position.set(3.2, -2, 3);
  scene.add(coolSpecular);

  const rimLight = new THREE.DirectionalLight(0xe2e8f0, 2.2);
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
    metalness: 0.92,
    roughness: 0.15,
  });

  const nosePadMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.72,
    roughness: 0.12,
    transmission: 0.65,
  });

  const tipMaterial = new THREE.MeshStandardMaterial({
    color: 0x292d38,
    roughness: 0.35,
    metalness: 0.15,
  });

  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: TINT_CONFIG.clear.color,
    transparent: true,
    opacity: TINT_CONFIG.clear.opacity,
    roughness: 0.03,
    metalness: 0.06,
    transmission: 0.86,
    ior: 1.54,
    reflectivity: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    side: THREE.DoubleSide,
  });

  const glassesGroup = new THREE.Group();
  scene.add(glassesGroup);

  const buildGlasses = (shape: FrameShape) => {
    while (glassesGroup.children.length > 0) {
      glassesGroup.remove(glassesGroup.children[0]);
    }

    const offsetX = 1.14;

    if (shape === 'round') {
      const rimGeo = new THREE.TorusGeometry(0.88, 0.052, 28, 84);
      const innerBevelGeo = new THREE.TorusGeometry(0.84, 0.016, 16, 72);

      [-1, 1].forEach((side) => {
        const rim = new THREE.Mesh(rimGeo, frameMaterial);
        rim.position.set(side * offsetX, 0, 0);
        glassesGroup.add(rim);

        const bevel = new THREE.Mesh(innerBevelGeo, accentMaterial);
        bevel.position.set(side * offsetX, 0, 0.025);
        glassesGroup.add(bevel);

        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.85, 64), lensMaterial);
        lens.position.set(side * offsetX, 0, 0.012);
        glassesGroup.add(lens);
      });
    } else {
      [-1, 1].forEach((side) => {
        const sSide = side as -1 | 1;
        let s: THREE.Shape;
        if (shape === 'square') {
          s = createRoundedRectShape(1.66, 1.32, 0.24);
        } else if (shape === 'cateye') {
          s = createCatEyeShape(sSide);
        } else {
          s = createNavigatorShape(sSide);
        }

        const lens = new THREE.Mesh(new THREE.ShapeGeometry(s, 32), lensMaterial);
        lens.position.set(side * offsetX, 0, 0.012);
        glassesGroup.add(lens);

        const pts = s.getPoints(72).map((p) => new THREE.Vector3(p.x + side * offsetX, p.y, 0));
        const rimCurve = new THREE.CatmullRomCurve3(pts, true);
        const thickness = shape === 'navigator' ? 0.028 : 0.054;
        const rimMesh = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 84, thickness, 14, true), frameMaterial);
        glassesGroup.add(rimMesh);
      });
    }

    // Sculpted Keyhole / Arched Nose Bridge
    const bridgeY = shape === 'navigator' ? 0.42 : 0.14;
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, bridgeY, 0),
      new THREE.Vector3(0, bridgeY + 0.15, 0.09),
      new THREE.Vector3(0.3, bridgeY, 0),
    ]);
    glassesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 28, 0.038, 14, false), accentMaterial));

    if (shape === 'navigator') {
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.74, 14), accentMaterial);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 0.58, 0.01);
      glassesGroup.add(topBar);
    }

    // Silicone Nose Pads on delicate titanium pad arms
    [-1, 1].forEach((side) => {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.34, bridgeY - 0.05, -0.02),
        new THREE.Vector3(side * 0.24, bridgeY - 0.18, -0.18),
      ]);
      glassesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.014, 8, false), accentMaterial));

      const padGeo = new THREE.CapsuleGeometry(0.045, 0.11, 8, 12);
      const pad = new THREE.Mesh(padGeo, nosePadMaterial);
      pad.position.set(side * 0.22, bridgeY - 0.2, -0.21);
      pad.rotation.z = side * 0.22;
      pad.rotation.x = 0.25;
      glassesGroup.add(pad);
    });

    // Precision Hinges, Temples & Contoured Ear Tips
    const hingeGeo = new THREE.BoxGeometry(0.14, 0.08, 0.09);
    const rivetGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.1, 12);
    rivetGeo.rotateX(Math.PI / 2);

    [-1, 1].forEach((side) => {
      const hingeY = shape === 'cateye' ? 0.46 : shape === 'navigator' ? 0.36 : 0.16;
      const hingeX = side * 2.04;

      const hinge = new THREE.Mesh(hingeGeo, accentMaterial);
      hinge.position.set(hingeX, hingeY, -0.05);
      glassesGroup.add(hinge);

      const rivet = new THREE.Mesh(rivetGeo, frameMaterial);
      rivet.position.set(hingeX - side * 0.03, hingeY, 0.01);
      glassesGroup.add(rivet);

      // Metallic temple core
      const templeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(hingeX, hingeY, -0.05),
        new THREE.Vector3(side * 2.15, hingeY - 0.02, -1.25),
        new THREE.Vector3(side * 2.1, hingeY - 0.06, -2.15),
      ]);
      glassesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(templeCurve, 28, 0.032, 12, false), frameMaterial));

      // Contoured acetate ear-tip sleeve
      const tipCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 2.1, hingeY - 0.06, -2.15),
        new THREE.Vector3(side * 2.04, hingeY - 0.18, -2.65),
        new THREE.Vector3(side * 1.95, hingeY - 0.45, -2.95),
      ]);
      glassesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tipCurve, 24, 0.044, 12, false), tipMaterial));
    });
  };

  buildGlasses('round');

  // Dual floating spatial rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.009, 12, 100),
    new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 0.85, roughness: 0.22, transparent: true, opacity: 0.36 })
  );
  ring1.rotation.set(1.18, 0.25, 0);
  ring1.position.z = -1.2;
  scene.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.95, 0.007, 12, 100),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2, transparent: true, opacity: 0.24 })
  );
  ring2.rotation.set(-0.9, -0.35, 0.4);
  ring2.position.z = -1.5;
  scene.add(ring2);

  // Subtle floating studio dust
  const particleCount = 48;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 9;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.045, transparent: true, opacity: 0.48 })
  );
  scene.add(particles);

  let targetRotX = 0.08;
  let targetRotY = -0.3;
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
      targetRotY = nx * 0.38 - 0.16;
      targetRotX = ny * 0.18 + 0.06;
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
    glassesGroup.rotation.y += (targetRotY + Math.sin(t * 0.55) * 0.14 - glassesGroup.rotation.y) * 0.065;
    glassesGroup.rotation.x += (targetRotX - glassesGroup.rotation.x) * 0.065;

    ring1.rotation.z = t * 0.14;
    ring2.rotation.z = -t * 0.1;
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
      targetRotY = -0.3;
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
