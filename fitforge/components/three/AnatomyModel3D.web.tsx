import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as THREE from 'three';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import type { MuscleRecoveryInfo } from '@/context/FitForgeContext';
import { useMotionPreferences } from '@/hooks/useMotionPreferences';
import type { MuscleGroupName } from '@/types/fitforge';
import { AnatomyModelFallback as AnatomyFallback } from './AnatomyModelFallback';

interface AnatomyModel3DProps {
  selectedMuscle: MuscleGroupName;
  onSelectMuscle: (muscle: MuscleGroupName) => void;
  muscleRecovery: Record<MuscleGroupName, MuscleRecoveryInfo>;
  lightweight?: boolean;
}

const MUSCLE_BUTTONS: MuscleGroupName[] = [
  'Chest',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Back',
  'Abs',
  'Legs',
];

export function AnatomyModel3D({
  selectedMuscle,
  onSelectMuscle,
  muscleRecovery,
  lightweight = false,
}: AnatomyModel3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { lightweight3D } = useMotionPreferences(lightweight);
  const [webglFailed, setWebglFailed] = useState(false);
  const [cameraSide, setCameraSide] = useState<'front' | 'back'>('front');
  const [zoomLevel, setZoomLevel] = useState<number>(5.0);

  // Refs for live props inside Three.js render loop
  const selectedRef = useRef<MuscleGroupName>(selectedMuscle);
  const recoveryRef = useRef(muscleRecovery);
  const targetRotYRef = useRef<number>(0);
  const zoomRef = useRef<number>(5.0);
  const onSelectRef = useRef(onSelectMuscle);

  useEffect(() => {
    selectedRef.current = selectedMuscle;
  }, [selectedMuscle]);

  useEffect(() => {
    recoveryRef.current = muscleRecovery;
  }, [muscleRecovery]);

  useEffect(() => {
    onSelectRef.current = onSelectMuscle;
  }, [onSelectMuscle]);

  useEffect(() => {
    targetRotYRef.current = cameraSide === 'front' ? 0 : Math.PI;
  }, [cameraSide]);

  useEffect(() => {
    zoomRef.current = zoomLevel;
  }, [zoomLevel]);

  useEffect(() => {
    if (lightweight3D || webglFailed) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const canvasHeight = 360;
    const width = Math.max(host.clientWidth, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, canvasHeight);
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / canvasHeight, 0.1, 100);
    camera.position.set(0, 0.2, zoomRef.current);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const backLight = new THREE.DirectionalLight(0xb7f36b, 1.1);
    backLight.position.set(-3, 2, -4);
    scene.add(backLight);

    const bodyGroup = new THREE.Group();
    scene.add(bodyGroup);

    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1e2923,
      metalness: 0.35,
      roughness: 0.5,
    });

    // Head + Neck + Pelvis (non-selectable structural mesh)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), baseMat);
    head.position.set(0, 1.45, 0);
    bodyGroup.add(head);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 16), baseMat);
    neck.position.set(0, 1.2, 0);
    bodyGroup.add(neck);

    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.28, 16), baseMat);
    pelvis.position.set(0, 0.04, 0);
    bodyGroup.add(pelvis);

    // Selectable anatomical muscle meshes with independent materials for highlighting & recovery tinting
    const muscleMeshes: { mesh: THREE.Mesh; muscle: MuscleGroupName; mat: THREE.MeshStandardMaterial }[] = [];

    const addMuscle = (
      geo: THREE.BufferGeometry,
      muscle: MuscleGroupName,
      pos: [number, number, number],
      rot?: [number, number, number]
    ) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x2b3b32,
        metalness: 0.35,
        roughness: 0.4,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      if (rot) mesh.rotation.set(...rot);
      mesh.userData = { muscle };
      bodyGroup.add(mesh);
      muscleMeshes.push({ mesh, muscle, mat });
    };

    // Chest (left & right pectorals)
    addMuscle(new THREE.BoxGeometry(0.34, 0.32, 0.24), 'Chest', [-0.19, 0.88, 0.14]);
    addMuscle(new THREE.BoxGeometry(0.34, 0.32, 0.24), 'Chest', [0.19, 0.88, 0.14]);

    // Back (upper lats & traps on posterior)
    addMuscle(new THREE.CylinderGeometry(0.42, 0.28, 0.62, 16), 'Back', [0, 0.78, -0.09]);

    // Abs (core segmented block)
    addMuscle(new THREE.BoxGeometry(0.42, 0.44, 0.22), 'Abs', [0, 0.44, 0.11]);

    // Shoulders (deltoids)
    addMuscle(new THREE.SphereGeometry(0.18, 18, 18), 'Shoulders', [-0.52, 0.98, 0]);
    addMuscle(new THREE.SphereGeometry(0.18, 18, 18), 'Shoulders', [0.52, 0.98, 0]);

    // Biceps (anterior upper arm) & Triceps (posterior upper arm)
    [-1, 1].forEach((side) => {
      addMuscle(new THREE.CapsuleGeometry(0.09, 0.34, 8, 12), 'Biceps', [side * 0.58, 0.64, 0.07], [0, 0, side * -0.1]);
      addMuscle(new THREE.CapsuleGeometry(0.09, 0.34, 8, 12), 'Triceps', [side * 0.58, 0.64, -0.07], [0, 0, side * -0.1]);

      // Forearms (base)
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 8, 12), baseMat);
      forearm.position.set(side * 0.64, 0.22, 0.04);
      bodyGroup.add(forearm);

      // Legs (quads & hamstrings/calves)
      addMuscle(new THREE.CapsuleGeometry(0.14, 0.54, 8, 14), 'Legs', [side * 0.2, -0.38, 0.02]);
      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.48, 8, 12), baseMat);
      calf.position.set(side * 0.2, -1.04, -0.02);
      bodyGroup.add(calf);
    });

    // Raycaster & Drag/Wheel interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let movedDist = 0;
    let prevX = 0;
    let currentRotY = targetRotYRef.current;

    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      movedDist = 0;
      prevX = e.clientX;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      movedDist += Math.abs(dx);
      targetRotYRef.current += dx * 0.015;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = 'grab';

      // Click/Tap hit-test if user did not drag
      if (movedDist < 6) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(
          muscleMeshes.map((m) => m.mesh),
          false
        );
        if (hits.length > 0) {
          const hitMuscle = hits[0].object.userData?.muscle as MuscleGroupName | undefined;
          if (hitMuscle) {
            onSelectRef.current(hitMuscle);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const nextZoom = Math.min(7.2, Math.max(3.2, zoomRef.current + e.deltaY * 0.003));
      zoomRef.current = nextZoom;
      setZoomLevel(Number(nextZoom.toFixed(1)));
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const handleResize = () => {
      if (!host || !renderer) return;
      const w = Math.max(host.clientWidth, 240);
      camera.aspect = w / canvasHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(w, canvasHeight);
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    let lastRender = 0;
    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (now - lastRender < 32) return;
      lastRender = now;

      currentRotY += (targetRotYRef.current - currentRotY) * 0.12;
      bodyGroup.rotation.y = currentRotY;
      camera.position.z += (zoomRef.current - camera.position.z) * 0.12;

      const activeMuscle = selectedRef.current;
      const recMap = recoveryRef.current;

      for (const item of muscleMeshes) {
        const isSelected = item.muscle === activeMuscle;
        const rec = recMap[item.muscle];

        if (isSelected) {
          item.mat.color.setHex(0xb7f36b);
          item.mat.emissive.setHex(0x639822);
          item.mat.emissiveIntensity = 0.65;
        } else if (rec?.statusLabel === 'Recovering') {
          item.mat.color.setHex(0xd99b26);
          item.mat.emissive.setHex(0x4d3408);
          item.mat.emissiveIntensity = 0.25;
        } else {
          item.mat.color.setHex(0x2d3f35);
          item.mat.emissive.setHex(0x000000);
          item.mat.emissiveIntensity = 0;
        }
      }

      renderer?.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      renderer?.dispose();
      host.innerHTML = '';
    };
  }, [lightweight3D, webglFailed]);

  if (lightweight3D || webglFailed) {
    return (
      <AnatomyFallback
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        muscleRecovery={muscleRecovery}
        lightweight
      />
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.kicker}>INTERACTIVE 3D WEBGL ANATOMY</Text>
          <Text style={styles.title}>Select Muscle Mesh</Text>
        </View>
        <View style={styles.controlsRow}>
          {(['front', 'back'] as const).map((side) => {
            const isSel = cameraSide === side;
            return (
              <Pressable
                key={side}
                onPress={() => setCameraSide(side)}
                accessibilityRole="button"
                accessibilityLabel={`Switch to ${side} anatomy view`}
                style={[styles.toggleBtn, isSel && styles.toggleBtnActive]}
              >
                <Text style={[styles.toggleText, isSel && styles.toggleTextActive]}>
                  {side.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View
        style={styles.canvasWrap}
        accessible
        accessibilityLabel="Interactive 3D body model. Click muscles or drag to rotate."
      >
        <div ref={hostRef} style={{ width: '100%', height: '360px', display: 'block' }} />

        <View style={styles.zoomControls}>
          <Pressable
            onPress={() => setZoomLevel((z) => Math.max(3.2, Number((z - 0.6).toFixed(1))))}
            accessibilityRole="button"
            accessibilityLabel="Zoom in 3D anatomy"
            style={styles.zoomBtn}
          >
            <Ionicons name="add" size={16} color={FitForgeColors.textPrimary} />
          </Pressable>
          <Pressable
            onPress={() => setZoomLevel((z) => Math.min(7.2, Number((z + 0.6).toFixed(1))))}
            accessibilityRole="button"
            accessibilityLabel="Zoom out 3D anatomy"
            style={styles.zoomBtn}
          >
            <Ionicons name="remove" size={16} color={FitForgeColors.textPrimary} />
          </Pressable>
          <Pressable
            onPress={() => {
              setZoomLevel(5.0);
              setCameraSide('front');
              targetRotYRef.current = 0;
            }}
            accessibilityRole="button"
            accessibilityLabel="Reset 3D camera"
            style={styles.zoomBtn}
          >
            <Ionicons name="refresh" size={14} color={FitForgeColors.accent} />
          </Pressable>
        </View>

        <View style={styles.legendBar}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: FitForgeColors.accent }]} />
            <Text style={styles.legendText}>Selected</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#D99B26' }]} />
            <Text style={styles.legendText}>Recovering</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#2D3F35' }]} />
            <Text style={styles.legendText}>Fresh</Text>
          </View>
        </View>
      </View>

      <View style={styles.chipWrap}>
        {MUSCLE_BUTTONS.map((m) => {
          const isSel = selectedMuscle === m;
          const rec = muscleRecovery[m];
          return (
            <Pressable
              key={m}
              onPress={() => onSelectMuscle(m)}
              accessibilityRole="button"
              accessibilityLabel={`Select ${m} muscle group`}
              accessibilityState={{ selected: isSel }}
              style={[styles.chip, isSel && styles.chipActive]}
            >
              <Text style={[styles.chipText, isSel && styles.chipTextActive]}>
                {m} · {rec?.recoveryPercent ?? 90}%
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: FitForgeSpacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  toggleBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  toggleBtnActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  toggleText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
  },
  toggleTextActive: {
    color: FitForgeColors.textOnAccent,
  },
  canvasWrap: {
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  zoomControls: {
    position: 'absolute',
    right: 10,
    top: 10,
    gap: 6,
  },
  zoomBtn: {
    width: 32,
    height: 32,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.glass,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendBar: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.glass,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  legendText: {
    color: FitForgeColors.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  chipActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  chipText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  chipTextActive: {
    color: FitForgeColors.textOnAccent,
  },
});
