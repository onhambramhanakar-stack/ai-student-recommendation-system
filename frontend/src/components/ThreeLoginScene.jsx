import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates a soft circular radial glow CanvasTexture so stars, core aura,
 * and orbiting career spheres have crisp luminous halos instead of flat squares.
 */
function createGlowTexture(innerColor, midColor, outerColor = 'rgba(5, 8, 22, 0)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(1, outerColor);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Full-viewport Three.js 3D animated scene centered behind the glassmorphic login card:
 * - Deep-space midnight background (#050816) with radiant cosmic glow
 * - Large rotating solid + bright wireframe icosahedron neural core
 * - 3 wide, vivid glowing orbiting torus rings sweeping around the card
 * - 12 luminous orbiting career spheres with soft additive glow halos
 * - 400-particle sparkling circular starfield
 * - Viewport-adaptive camera framing + ResizeObserver + smooth pointer parallax tilt
 */
export default function ThreeLoginScene() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const getSize = () => ({
      width: Math.max(1, container.clientWidth || window.innerWidth),
      height: Math.max(1, container.clientHeight || window.innerHeight),
    });

    let { width, height } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050816');
    scene.fog = new THREE.FogExp2('#050816', 0.018);

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 140);

    const updateCameraDistance = (w, h) => {
      const aspect = w / h;
      // Keep the wide orbital rings & 12 spheres framed clearly across all browser ratios
      if (aspect < 0.85) {
        camera.position.z = 11.8;
      } else if (aspect < 1.25) {
        camera.position.z = 9.8;
      } else {
        camera.position.z = 8.4;
      }
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    updateCameraDistance(width, height);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const parallaxGroup = new THREE.Group();
    scene.add(parallaxGroup);

    // Rich high-contrast lighting so 3D facets and rings clearly gleam
    const ambientLight = new THREE.AmbientLight('#a5b4fc', 1.15);
    scene.add(ambientLight);

    const indigoLight = new THREE.PointLight('#6366f1', 7.5, 36);
    indigoLight.position.set(5.5, 4.5, 6.5);
    scene.add(indigoLight);

    const tealLight = new THREE.PointLight('#14b8a6', 7.0, 36);
    tealLight.position.set(-5.5, -4.0, 6.0);
    scene.add(tealLight);

    const cyanRimLight = new THREE.PointLight('#38bdf8', 5.0, 32);
    cyanRimLight.position.set(0, 6.0, -5.0);
    scene.add(cyanRimLight);

    const textures = [];

    // Soft glowing nebula halo centered behind the icosahedron core
    const coreHaloTex = createGlowTexture(
      'rgba(99, 102, 241, 0.55)',
      'rgba(20, 184, 166, 0.22)',
      'rgba(5, 8, 22, 0)'
    );
    if (coreHaloTex) textures.push(coreHaloTex);
    const coreAuraMat = new THREE.SpriteMaterial({
      map: coreHaloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreAura = new THREE.Sprite(coreAuraMat);
    coreAura.scale.set(9.5, 9.5, 1);
    parallaxGroup.add(coreAura);

    // 1. Rotating glowing solid + wireframe icosahedron neural core
    const coreGroup = new THREE.Group();
    parallaxGroup.add(coreGroup);

    const innerCoreGeo = new THREE.IcosahedronGeometry(1.85, 1);
    const innerCoreMat = new THREE.MeshPhysicalMaterial({
      color: '#3730a3',
      emissive: '#4f46e5',
      emissiveIntensity: 1.25,
      roughness: 0.18,
      metalness: 0.4,
      transparent: true,
      opacity: 0.85,
      flatShading: true,
    });
    const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    coreGroup.add(innerCore);

    const wireCoreGeo = new THREE.IcosahedronGeometry(2.42, 1);
    const wireCoreMat = new THREE.MeshBasicMaterial({
      color: '#5eead4',
      wireframe: true,
      transparent: true,
      opacity: 0.82,
    });
    const wireCore = new THREE.Mesh(wireCoreGeo, wireCoreMat);
    coreGroup.add(wireCore);

    const outerCageGeo = new THREE.IcosahedronGeometry(2.92, 1);
    const outerCageMat = new THREE.MeshBasicMaterial({
      color: '#818cf8',
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    const outerCage = new THREE.Mesh(outerCageGeo, outerCageMat);
    coreGroup.add(outerCage);

    // 2. Three wide, glowing orbiting torus rings sweeping clearly beyond the login card
    const ringConfigs = [
      { radius: 3.65, tube: 0.052, color: '#818cf8', tiltX: 1.18, tiltY: 0.32, speedZ: 0.32 },
      { radius: 4.55, tube: 0.048, color: '#2dd4bf', tiltX: -0.92, tiltY: 0.68, speedZ: -0.25 },
      { radius: 5.45, tube: 0.042, color: '#38bdf8', tiltX: 0.54, tiltY: -1.05, speedZ: 0.19 },
    ];

    const ringGeometries = [];
    const ringMaterials = [];
    const rings = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 24, 140);
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 1.45,
        roughness: 0.15,
        metalness: 0.45,
        transparent: true,
        opacity: 0.92,
      });
      ringGeometries.push(geo);
      ringMaterials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = cfg.tiltX;
      mesh.rotation.y = cfg.tiltY;
      parallaxGroup.add(mesh);
      return { mesh, speedZ: cfg.speedZ };
    });

    // 3. Twelve luminous orbiting career spheres with wide orbits & additive halos
    const spherePalette = [
      '#818cf8',
      '#2dd4bf',
      '#38bdf8',
      '#c084fc',
      '#34d399',
      '#6366f1',
      '#f59e0b',
      '#22d3ee',
      '#a78bfa',
      '#14b8a6',
      '#60a5fa',
      '#fb7185',
    ];

    const sphereGeo = new THREE.SphereGeometry(0.18, 22, 22);
    const sphereMaterials = [];
    const careerSpheres = [];

    for (let i = 0; i < 12; i += 1) {
      const color = spherePalette[i % spherePalette.length];
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.75,
        roughness: 0.1,
        metalness: 0.2,
      });

      const haloTex = createGlowTexture(color, `${color}66`, 'rgba(5, 8, 22, 0)');
      if (haloTex) textures.push(haloTex);
      const haloMat = new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      sphereMaterials.push(mat, haloMat);

      const nodeGroup = new THREE.Group();
      const sphere = new THREE.Mesh(sphereGeo, mat);
      const glowSprite = new THREE.Sprite(haloMat);
      glowSprite.scale.set(1.05, 1.05, 1);
      nodeGroup.add(sphere);
      nodeGroup.add(glowSprite);
      parallaxGroup.add(nodeGroup);

      careerSpheres.push({
        group: nodeGroup,
        orbitRadius: 3.45 + (i % 3) * 1.05,
        angle: (i / 12) * Math.PI * 2,
        speed: (i % 2 === 0 ? 1 : -1) * (0.26 + (i % 4) * 0.055),
        inclination: ((i % 5) - 2) * 0.36,
        yAmplitude: 0.75 + (i % 3) * 0.42,
        phase: i * 0.88,
      });
    }

    // 4. 400-particle crisp circular deep-space starfield
    const starCount = 400;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPalette = [
      new THREE.Color('#e0e7ff'),
      new THREE.Color('#99f6e4'),
      new THREE.Color('#bae6fd'),
      new THREE.Color('#ffffff'),
    ];

    for (let i = 0; i < starCount; i += 1) {
      const radius = 6.5 + Math.random() * 17.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = radius * Math.cos(phi) - 2.5;

      const c = starPalette[i % starPalette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starTex = createGlowTexture(
      'rgba(255, 255, 255, 1)',
      'rgba(199, 210, 254, 0.75)',
      'rgba(5, 8, 22, 0)'
    );
    if (starTex) textures.push(starTex);

    const starMat = new THREE.PointsMaterial({
      size: 0.22,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 5. Smooth mouse / pointer parallax tilt
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTarget.x = nx;
      pointerTarget.y = ny;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const dims = getSize();
      width = dims.width;
      height = dims.height;
      updateCameraDistance(width, height);
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    }

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.05;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.05;

      parallaxGroup.rotation.y = pointerCurrent.x * 0.48;
      parallaxGroup.rotation.x = pointerCurrent.y * 0.32;
      camera.position.x = pointerCurrent.x * 0.65;
      camera.position.y = -pointerCurrent.y * 0.42;
      camera.lookAt(0, 0, 0);

      // Core rotation + subtle neural breathing pulse
      innerCore.rotation.x = elapsed * 0.3;
      innerCore.rotation.y = elapsed * 0.46;
      wireCore.rotation.x = -elapsed * 0.22;
      wireCore.rotation.y = elapsed * 0.36;
      outerCage.rotation.y = -elapsed * 0.16;
      outerCage.rotation.z = elapsed * 0.12;
      const pulse = 1 + Math.sin(elapsed * 1.9) * 0.045;
      innerCore.scale.setScalar(pulse);
      coreAura.scale.setScalar(9.2 + Math.sin(elapsed * 1.6) * 0.75);

      // Three orbiting torus rings
      rings.forEach(({ mesh, speedZ }, idx) => {
        mesh.rotation.z += speedZ * 0.014;
        mesh.rotation.x += Math.sin(elapsed * 0.38 + idx) * 0.0018;
      });

      // Twelve glowing orbiting career spheres
      careerSpheres.forEach((item) => {
        const theta = item.angle + elapsed * item.speed;
        const x = Math.cos(theta) * item.orbitRadius;
        const z = Math.sin(theta) * item.orbitRadius;
        const y =
          Math.sin(theta + item.phase) * item.yAmplitude +
          Math.cos(theta) * Math.sin(item.inclination) * 1.45;

        item.group.position.set(x, y, z);
        const s = 0.92 + Math.sin(elapsed * 2.5 + item.phase) * 0.16;
        item.group.scale.setScalar(s);
      });

      // Deep-space starfield rotation
      starField.rotation.y = elapsed * 0.028 + pointerCurrent.x * 0.09;
      starField.rotation.x = elapsed * 0.012 + pointerCurrent.y * 0.06;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      if (resizeObserver) resizeObserver.disconnect();

      innerCoreGeo.dispose();
      innerCoreMat.dispose();
      wireCoreGeo.dispose();
      wireCoreMat.dispose();
      outerCageGeo.dispose();
      outerCageMat.dispose();
      coreAuraMat.dispose();
      ringGeometries.forEach((g) => g.dispose());
      ringMaterials.forEach((m) => m.dispose());
      sphereGeo.dispose();
      sphereMaterials.forEach((m) => m.dispose());
      starGeo.dispose();
      starMat.dispose();
      textures.forEach((t) => t.dispose());
      renderer.dispose();

      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 w-screen h-screen overflow-hidden bg-[#050816]"
    />
  );
}
