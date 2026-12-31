"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x, y + radius);
  shape.lineTo(x, y + height - radius);
  shape.quadraticCurveTo(x, y + height, x + radius, y + height);
  shape.lineTo(x + width - radius, y + height);
  shape.quadraticCurveTo(x + width, y + height, x + width, y + height - radius);
  shape.lineTo(x + width, y + radius);
  shape.quadraticCurveTo(x + width, y, x + width - radius, y);
  shape.lineTo(x + radius, y);
  shape.quadraticCurveTo(x, y, x, y + radius);

  return shape;
}

export function ThreeGlassHero() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    // Lighting aligned with Sky Blue (#c4dae8), Warm Cream (#feefb8), Espresso (#432f2e)
    const ambientLight = new THREE.AmbientLight(0xc4dae8, 1.1);
    scene.add(ambientLight);

    const duskKeyLight = new THREE.DirectionalLight(0xc4dae8, 2.8);
    duskKeyLight.position.set(-4, 5, 6);
    scene.add(duskKeyLight);

    const violetFillLight = new THREE.DirectionalLight(0x432f2e, 1.8);
    violetFillLight.position.set(5, -3, 4);
    scene.add(violetFillLight);

    const cursorOrangeLight = new THREE.PointLight(0xfeefb8, 4.8, 16);
    cursorOrangeLight.position.set(2.2, 1.5, 4.2);
    scene.add(cursorOrangeLight);

    // Glass-card assembly
    const cardGroup = new THREE.Group();
    cardGroup.position.set(1.65, 0.05, 0);
    scene.add(cardGroup);

    const cardShape = createRoundedRectShape(3.2, 4.1, 0.24);
    const cardGeo = new THREE.ExtrudeGeometry(cardShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
    cardGeo.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xc4dae8),
      transparent: true,
      opacity: 0.88,
      roughness: 0.12,
      metalness: 0.06,
      transmission: 0.74,
      ior: 1.48,
      thickness: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.4,
      iridescenceIOR: 1.3,
    });

    const glassCard = new THREE.Mesh(cardGeo, glassMat);
    cardGroup.add(glassCard);

    // Frosted inner border frame
    const edgesGeo = new THREE.EdgesGeometry(cardGeo, 18);
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0xfeefb8,
      transparent: true,
      opacity: 0.52,
    });
    const edgeLines = new THREE.LineSegments(edgesGeo, edgesMat);
    cardGroup.add(edgeLines);

    // Inner resume / ATS bars floating slightly above the glass face
    const barMatSky = new THREE.MeshStandardMaterial({
      color: 0xfeefb8,
      emissive: 0xc4dae8,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const barMatOrange = new THREE.MeshStandardMaterial({
      color: 0x432f2e,
      emissive: 0x432f2e,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });

    const headerBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.16, 0.04),
      barMatSky
    );
    headerBar.position.set(-0.35, 1.35, 0.13);
    cardGroup.add(headerBar);

    const scoreBadge = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.065, 16, 48),
      barMatOrange
    );
    scoreBadge.position.set(0.95, 1.25, 0.14);
    cardGroup.add(scoreBadge);

    const barConfigs = [
      { w: 2.3, y: 0.55 },
      { w: 1.9, y: 0.2 },
      { w: 2.15, y: -0.15 },
      { w: 1.65, y: -0.5 },
      { w: 2.05, y: -0.85 },
    ];
    const bars: THREE.Mesh[] = [];
    barConfigs.forEach((cfg, idx) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.w, 0.1, 0.03),
        idx === 0 ? barMatOrange : barMatSky
      );
      bar.position.set(-1.15 + cfg.w / 2, cfg.y, 0.12);
      cardGroup.add(bar);
      bars.push(bar);
    });

    // CTA pill at bottom of glass card
    const ctaPill = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.26, 0.06),
      barMatOrange
    );
    ctaPill.position.set(-0.48, -1.45, 0.14);
    cardGroup.add(ctaPill);

    // Subtle floating dusk/orange particles
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xfeefb8,
      size: 0.045,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Responsive card placement
    const updateLayout = (w: number, h: number) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (w < 768) {
        cardGroup.position.set(0, 0.35, -0.8);
        cardGroup.scale.setScalar(0.76);
      } else {
        cardGroup.position.set(1.85, 0.05, 0);
        cardGroup.scale.setScalar(1);
      }
    };
    updateLayout(width, height);

    // Cursor tracking
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateLayout(w, h);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.075;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.075;

      // Cursor-responsive 3D glass card tilt + gentle float
      cardGroup.rotation.y = currentMouse.x * 0.42 - 0.16;
      cardGroup.rotation.x = -currentMouse.y * 0.28 + 0.06;
      cardGroup.position.y =
        (window.innerWidth < 768 ? 0.35 : 0.05) + Math.sin(elapsed * 1.4) * 0.09;

      // Dynamic orange rim light follows cursor
      cursorOrangeLight.position.x = 2.0 + currentMouse.x * 3.2;
      cursorOrangeLight.position.y = 0.8 + currentMouse.y * 2.4;

      // Subtle badge pulse
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.04;
      scoreBadge.scale.set(pulse, pulse, 1);

      particles.rotation.y = elapsed * 0.025 + currentMouse.x * 0.08;
      particles.rotation.x = currentMouse.y * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      cardGeo.dispose();
      glassMat.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      barMatSky.dispose();
      barMatOrange.dispose();
      headerBar.geometry.dispose();
      scoreBadge.geometry.dispose();
      ctaPill.geometry.dispose();
      bars.forEach((b) => b.geometry.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-end pr-12 opacity-60"
      >
        <div className="h-[420px] w-[320px] rounded-3xl border border-white/20 bg-[#2B3E78]/40 backdrop-blur-2xl shadow-2xl" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    />
  );
}
