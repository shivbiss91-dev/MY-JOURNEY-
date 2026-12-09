import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as THREE from 'three';
import { FitForgeColors, FitForgeRadii } from '@/constants/theme';
import { useMotionPreferences } from '@/hooks/useMotionPreferences';
import { HeroAthleteFallback } from './HeroAthleteFallback';

export function HeroAthlete3D({
  height = 250,
  lightweight = false,
}: {
  height?: number;
  lightweight?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { lightweight3D } = useMotionPreferences(lightweight);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (lightweight3D || webglFailed) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const width = Math.max(host.clientWidth, 260);
    const canvasHeight = height;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, canvasHeight);
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / canvasHeight, 0.1, 100);
    camera.position.set(0, 0.6, 5.1);

    // Controlled premium lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xb7f36b, 1.8);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x4ade80, 1.6, 14);
    rimLight.position.set(-3, 2, -2);
    scene.add(rimLight);

    // Stylized Sculptural 3D Athlete Rig
    const athleteGroup = new THREE.Group();
    scene.add(athleteGroup);

    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x1b2620,
      metalness: 0.55,
      roughness: 0.35,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xb7f36b,
      emissive: 0x5f8f24,
      emissiveIntensity: 0.45,
      metalness: 0.4,
      roughness: 0.25,
    });

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), armorMat);
    head.position.set(0, 1.48, 0);
    athleteGroup.add(head);

    // Visor glow ring
    const visor = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.03, 12, 24), accentMat);
    visor.position.set(0, 1.5, 0.14);
    visor.rotation.x = Math.PI / 2;
    athleteGroup.add(visor);

    // Sculpted Chest / Torso
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.32, 0.92, 16), armorMat);
    chest.position.set(0, 0.72, 0);
    athleteGroup.add(chest);

    const coreAccent = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    coreAccent.position.set(0, 0.84, 0.36);
    athleteGroup.add(coreAccent);

    // Deltoids & Arms (athletic V-pose)
    [-1, 1].forEach((side) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), accentMat);
      shoulder.position.set(side * 0.56, 1.06, 0);
      athleteGroup.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.46, 8, 12), armorMat);
      upperArm.position.set(side * 0.72, 0.72, 0.08);
      upperArm.rotation.z = side * -0.25;
      athleteGroup.add(upperArm);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 8, 12), armorMat);
      forearm.position.set(side * 0.8, 0.28, 0.25);
      forearm.rotation.x = -0.55;
      athleteGroup.add(forearm);

      // Legs
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.58, 8, 12), armorMat);
      thigh.position.set(side * 0.23, -0.22, 0);
      athleteGroup.add(thigh);

      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.52, 8, 12), armorMat);
      calf.position.set(side * 0.24, -0.92, -0.04);
      athleteGroup.add(calf);
    });

    // Orbital kinetic energy rings
    const ringGeo = new THREE.TorusGeometry(1.45, 0.018, 12, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xb7f36b,
      transparent: true,
      opacity: 0.45,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2.4;
    scene.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.012, 10, 64), ringMat);
    ring2.rotation.x = -Math.PI / 3;
    ring2.rotation.y = Math.PI / 6;
    scene.add(ring2);

    // Subtle Ambient Particles
    const particleCount = 65;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xb7f36b,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer drag rotation
    let isDragging = false;
    let prevX = 0;
    let rotY = 0.25;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      rotY += dx * 0.012;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!host || !renderer) return;
      const w = Math.max(host.clientWidth, 240);
      camera.aspect = w / canvasHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(w, canvasHeight);
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    const startTime = performance.now();
    let lastRender = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (now - lastRender < 32) return;
      lastRender = now;
      const t = (now - startTime) / 1000;
      if (!isDragging) {
        rotY += 0.008;
      }
      athleteGroup.rotation.y = rotY;
      athleteGroup.position.y = Math.sin(t * 1.6) * 0.06;
      ring1.rotation.z = t * 0.25;
      ring2.rotation.z = -t * 0.18;
      particles.rotation.y = t * 0.05;
      renderer?.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer?.dispose();
      host.innerHTML = '';
    };
  }, [height, lightweight3D, webglFailed]);

  if (lightweight3D || webglFailed) {
    return <HeroAthleteFallback key="hero-fallback" height={height} lightweight />;
  }

  return (
    <View
      key="hero-webgl"
      style={[styles.container, { height }]}
      accessible
      accessibilityLabel="Interactive 3D FitForge athlete scene. Drag horizontally to rotate."
    >
      <div
        ref={hostRef}
        style={{ width: '100%', height: `${height}px`, display: 'block' }}
      />
      <View style={styles.hintPill}>
        <Text style={styles.hintText}>DRAG TO ROTATE · WEBGL 3D</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: FitForgeRadii.lg,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  hintPill: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.glass,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
  },
  hintText: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
});
