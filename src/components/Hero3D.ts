import * as THREE from 'three';

export function initHero3D(container: HTMLElement): () => void {
  const scene = new THREE.Scene();

  const width = container.clientWidth || 560;
  const height = container.clientHeight || 460;

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0.25, 6.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Spatial studio lighting for Silveroid & Creamy canvas
  const ambientLight = new THREE.AmbientLight(0xfffbeb, 1.4);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(0xffffff, 5.0, 22);
  keyLight.position.set(3.5, 3.0, 4.5);
  scene.add(keyLight);

  const champagneLight = new THREE.PointLight(0xfde68a, 3.6, 20);
  champagneLight.position.set(-3.5, -1.5, 3.5);
  scene.add(champagneLight);

  const rimLight = new THREE.DirectionalLight(0xcbd5e1, 2.2);
  rimLight.position.set(0, 4, -4);
  scene.add(rimLight);

  // Spectacles group
  const glassesGroup = new THREE.Group();
  scene.add(glassesGroup);

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.9,
    roughness: 0.16,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xb08d57,
    metalness: 0.88,
    roughness: 0.18,
  });

  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.34,
    roughness: 0.04,
    metalness: 0.08,
    transmission: 0.82,
    ior: 1.52,
    reflectivity: 0.95,
    side: THREE.DoubleSide,
  });

  // Left & Right Rims
  const rimGeo = new THREE.TorusGeometry(0.92, 0.048, 24, 72);
  const leftRim = new THREE.Mesh(rimGeo, frameMaterial);
  leftRim.position.set(-1.15, 0, 0);
  glassesGroup.add(leftRim);

  const rightRim = new THREE.Mesh(rimGeo, frameMaterial);
  rightRim.position.set(1.15, 0, 0);
  glassesGroup.add(rightRim);

  // Lenses
  const lensGeo = new THREE.CircleGeometry(0.89, 64);
  const leftLens = new THREE.Mesh(lensGeo, lensMaterial);
  leftLens.position.set(-1.15, 0, 0.01);
  glassesGroup.add(leftLens);

  const rightLens = new THREE.Mesh(lensGeo, lensMaterial);
  rightLens.position.set(1.15, 0, 0.01);
  glassesGroup.add(rightLens);

  // Nose Bridge (curved arch)
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, 0.12, 0),
    new THREE.Vector3(0, 0.26, 0.08),
    new THREE.Vector3(0.26, 0.12, 0),
  ]);
  const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 24, 0.036, 12, false);
  const bridge = new THREE.Mesh(bridgeGeo, accentMaterial);
  glassesGroup.add(bridge);

  // Hinges
  const hingeGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.14, 16);
  hingeGeo.rotateZ(Math.PI / 2);

  const leftHinge = new THREE.Mesh(hingeGeo, accentMaterial);
  leftHinge.position.set(-2.08, 0.14, -0.05);
  glassesGroup.add(leftHinge);

  const rightHinge = new THREE.Mesh(hingeGeo, accentMaterial);
  rightHinge.position.set(2.08, 0.14, -0.05);
  glassesGroup.add(rightHinge);

  // Temples (Arms)
  const createTemple = (side: -1 | 1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 2.1, 0.14, -0.05),
      new THREE.Vector3(side * 2.18, 0.14, -1.4),
      new THREE.Vector3(side * 2.12, 0.05, -2.5),
      new THREE.Vector3(side * 2.02, -0.25, -2.95),
    ]);
    const geo = new THREE.TubeGeometry(curve, 32, 0.036, 12, false);
    return new THREE.Mesh(geo, frameMaterial);
  };

  glassesGroup.add(createTemple(-1));
  glassesGroup.add(createTemple(1));

  // Floating spatial particles
  const particleCount = 70;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 9;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x94a3b8,
    size: 0.05,
    transparent: true,
    opacity: 0.55,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Interactive pointer parallax + drag rotation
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
      targetRotY += dx * 0.008;
      targetRotX += dy * 0.006;
      targetRotX = Math.max(-0.6, Math.min(0.6, targetRotX));
      prevX = e.clientX;
      prevY = e.clientY;
    } else {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 0.35 - 0.15;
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

    glassesGroup.position.y = Math.sin(t * 1.4) * 0.1;
    glassesGroup.rotation.y += (targetRotY + Math.sin(t * 0.5) * 0.12 - glassesGroup.rotation.y) * 0.06;
    glassesGroup.rotation.x += (targetRotX - glassesGroup.rotation.x) * 0.06;

    particles.rotation.y = t * 0.04;
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
  };
}
