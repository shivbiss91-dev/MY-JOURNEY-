import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as THREE from 'three';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useMotionPreferences } from '@/hooks/useMotionPreferences';
import type { ExerciseItem } from '@/types/fitforge';
import { ExerciseDemoFallback } from './ExerciseDemoFallback';

export function ExerciseDemo3D({
  exercise,
  lightweight = false,
}: {
  exercise: ExerciseItem;
  lightweight?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { lightweight3D } = useMotionPreferences(lightweight);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [showFallbackInfo, setShowFallbackInfo] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const kinematicRef = useRef(exercise.kinematicType);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    kinematicRef.current = exercise.kinematicType;
  }, [exercise.kinematicType]);

  useEffect(() => {
    if (lightweight3D || webglFailed || showFallbackInfo) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const canvasHeight = 200;
    const width = Math.max(host.clientWidth, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, canvasHeight);
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / canvasHeight, 0.1, 100);
    camera.position.set(2.2, 1.4, 3.8);
    camera.lookAt(0, 0.4, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const dirLight = new THREE.DirectionalLight(0x00e5ff, 1.6);
    dirLight.position.set(3, 5, 4);
    scene.add(dirLight);

    // Subtle floor grid
    const grid = new THREE.GridHelper(6, 12, 0x343c5e, 0x181c2e);
    grid.position.y = -0.9;
    scene.add(grid);

    const rig = new THREE.Group();
    scene.add(rig);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x262c47, roughness: 0.45 });
    const targetMat = new THREE.MeshStandardMaterial({
      color: 0x9366ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const barMat = new THREE.MeshStandardMaterial({ color: 0xd9e2ec, metalness: 0.7, roughness: 0.2 });

    // Bench / Platform prop
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.46), bodyMat);
    bench.position.set(0, -0.35, 0);
    rig.add(bench);

    // Articulated Torso + Head
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.56, 8, 12), targetMat);
    rig.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), bodyMat);
    rig.add(head);

    // Articulated Arms + Barbell
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.52, 8, 10), targetMat);
    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.52, 8, 10), targetMat);
    rig.add(leftArm, rightArm);

    const barGroup = new THREE.Group();
    const barbell = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.85, 12), barMat);
    barbell.rotation.z = Math.PI / 2;
    const plateL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), targetMat);
    plateL.rotation.z = Math.PI / 2;
    plateL.position.x = -0.82;
    const plateR = plateL.clone();
    plateR.position.x = 0.82;
    barGroup.add(barbell, plateL, plateR);
    rig.add(barGroup);

    // Legs
    const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.62, 8, 10), bodyMat);
    const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.62, 8, 10), bodyMat);
    rig.add(leftLeg, rightLeg);

    // Interactive orbit drag
    let isDragging = false;
    let prevX = 0;
    let rotY = 0.45;
    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      rotY += (e.clientX - prevX) * 0.015;
      prevX = e.clientX;
    };
    const onUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let animId = 0;
    let phase = 0;
    let lastTime = performance.now();
    let lastRender = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (now - lastRender < 32) return;
      lastRender = now;
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (isPlayingRef.current) {
        phase += dt * 2.4 * speedRef.current;
      }

      const cycle = (Math.sin(phase) + 1) / 2; // 0 to 1 smooth rep cycle
      const mode = kinematicRef.current;

      rig.rotation.y = rotY;

      if (mode === 'press') {
        bench.visible = true;
        torso.rotation.set(Math.PI / 2, 0, 0);
        torso.position.set(0, -0.15, 0);
        head.position.set(0, -0.05, -0.52);
        const barY = 0.05 + cycle * 0.55;
        barGroup.visible = true;
        barGroup.position.set(0, barY, 0.08);
        leftArm.position.set(-0.36, barY - 0.16, 0.08);
        rightArm.position.set(0.36, barY - 0.16, 0.08);
        leftArm.rotation.set(0, 0, 0.15 - cycle * 0.15);
        rightArm.rotation.set(0, 0, -0.15 + cycle * 0.15);
        leftLeg.position.set(-0.18, -0.52, 0.55);
        rightLeg.position.set(0.18, -0.52, 0.55);
      } else if (mode === 'squat' || mode === 'hinge') {
        bench.visible = false;
        const drop = cycle * 0.45;
        torso.rotation.set(mode === 'hinge' ? 0.55 * cycle : 0.18 * cycle, 0, 0);
        torso.position.set(0, 0.55 - drop, 0);
        head.position.set(0, 1.1 - drop, mode === 'hinge' ? 0.25 * cycle : 0.05);
        barGroup.visible = true;
        barGroup.position.set(0, mode === 'hinge' ? 0.1 - drop * 0.8 : 0.85 - drop, mode === 'hinge' ? 0.28 : -0.12);
        leftArm.position.set(-0.35, 0.55 - drop, 0.05);
        rightArm.position.set(0.35, 0.55 - drop, 0.05);
        leftArm.rotation.set(0, 0, 0);
        rightArm.rotation.set(0, 0, 0);
        leftLeg.position.set(-0.2, -0.25 - drop * 0.35, 0);
        rightLeg.position.set(0.2, -0.25 - drop * 0.35, 0);
      } else {
        // Overhead / Lateral / Pull / Curl / Dip / Triceps / Core
        bench.visible = false;
        torso.rotation.set(0, 0, 0);
        torso.position.set(0, 0.55, 0);
        head.position.set(0, 1.12, 0);
        barGroup.visible = mode === 'overhead' || mode === 'pull';
        const liftY = 0.68 + cycle * 0.65;
        barGroup.position.set(0, liftY, 0.14);
        const armAngle = mode === 'lateral' ? 0.2 + cycle * 1.2 : 0.1 + cycle * 0.9;
        leftArm.position.set(-0.38, 0.55 + cycle * 0.32, 0.1);
        rightArm.position.set(0.38, 0.55 + cycle * 0.32, 0.1);
        leftArm.rotation.set(0, 0, armAngle);
        rightArm.rotation.set(0, 0, -armAngle);
        leftLeg.position.set(-0.18, -0.28, 0);
        rightLeg.position.set(0.18, -0.28, 0);
      }

      renderer?.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer?.dispose();
      host.innerHTML = '';
    };
  }, [lightweight3D, webglFailed, showFallbackInfo]);

  if (lightweight3D || webglFailed || showFallbackInfo) {
    return (
      <View style={{ gap: 8 }}>
        <ExerciseDemoFallback exercise={exercise} lightweight />
        <View style={styles.fallbackNotice}>
          <Text style={styles.fallbackNoticeText}>
            {showFallbackInfo
              ? 'Video/GIF demonstration slots will link to licensed exercise clips in Stage 2. Switch back anytime for live procedural 3D kinematics.'
              : 'Showing lightweight vector kinematics (low-power / reduced-motion mode).'}
          </Text>
          {showFallbackInfo && (
            <Pressable onPress={() => setShowFallbackInfo(false)}>
              <Text style={styles.switchBackText}>Back to 3D Demo</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.kicker}>3D PROCEDURAL KINEMATIC DEMO</Text>
          <Text style={styles.title}>{exercise.name}</Text>
        </View>
        <View style={styles.targetPill}>
          <Text style={styles.targetText}>{exercise.muscleGroup}</Text>
        </View>
      </View>

      <View style={styles.canvasBox}>
        <div ref={hostRef} style={{ width: '100%', height: '200px', display: 'block' }} />
      </View>

      <View style={styles.controlsBar}>
        <Pressable
          onPress={() => setIsPlaying((p) => !p)}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause 3D exercise demonstration' : 'Play 3D exercise demonstration'}
          style={styles.ctrlBtn}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={14}
            color={FitForgeColors.textOnAccent}
          />
          <Text style={styles.ctrlBtnText}>{isPlaying ? 'Pause' : 'Play'}</Text>
        </Pressable>

        <View style={styles.speedRow}>
          {([0.5, 1, 1.5] as const).map((s) => (
            <Pressable
              key={s}
              onPress={() => setSpeed(s)}
              style={[styles.speedPill, speed === s && styles.speedPillActive]}
            >
              <Text style={[styles.speedText, speed === s && styles.speedTextActive]}>
                {s}x
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => setShowFallbackInfo(true)}
          style={styles.altViewBtn}
        >
          <Text style={styles.altViewText}>Diagram / Info</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.md,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  targetPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  targetText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  canvasBox: {
    backgroundColor: FitForgeColors.background,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    overflow: 'hidden',
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  ctrlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: FitForgeColors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
  },
  ctrlBtnText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 12,
    fontWeight: '800',
  },
  speedRow: {
    flexDirection: 'row',
    gap: 6,
  },
  speedPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  speedPillActive: {
    borderColor: FitForgeColors.accent,
    backgroundColor: FitForgeColors.accentMuted,
  },
  speedText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  speedTextActive: {
    color: FitForgeColors.accent,
  },
  altViewBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  altViewText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  fallbackNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 10,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  fallbackNoticeText: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    flex: 1,
  },
  switchBackText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
  },
});
