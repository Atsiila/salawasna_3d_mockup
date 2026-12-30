import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RotateCcw } from 'lucide-react';
import { getGarmentModelById } from '../../data/garments';
import {
  CustomDesignState,
  FabricDefinition,
  GarmentModelId,
  ViewSide,
} from '../../types/studio';
import {
  create3DFabricWeaveCanvas,
  createSoftFloorShadowCanvas,
  renderGarmentSurfaceTextureCanvasForGLB,
} from '../../utils/webglSupport';

export interface GarmentViewer3DProps {
  design: CustomDesignState;
  fabric: FabricDefinition;
  activeSide: ViewSide;
  isActive?: boolean;
  onChangeSide: (side: ViewSide) => void;
  onWebGLContextLost: () => void;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

type CameraPresetKey = ViewSide | 'iso';

/**
 * Daftar aset GLB hasil pemodelan Blender (mesh varian modular per model baju).
 */
const MODEL_GLB_REGISTRY: Partial<Record<GarmentModelId, string>> = {
  polo: '/models/polo.glb',
  pdh: '/models/pdh.glb',
  kemeja_kantor: '/models/kemeja_kantor.glb',
  kemeja_kerja: '/models/kemeja_kerja.glb',
};

const FALLBACK_PREVIEW_GLB = '/models/polo.glb';

useGLTF.preload(FALLBACK_PREVIEW_GLB);

const ORBIT_TARGET = new THREE.Vector3(0, 0.37, 0);

function getCameraTargets(isLongSleeve: boolean): Record<CameraPresetKey, [number, number, number]> {
  const zDist = isLongSleeve ? 1.56 : 1.38;
  const sideDist = isLongSleeve ? 1.46 : 1.3;
  return {
    front: [0, 0.39, zDist],
    back: [0, 0.39, -zDist],
    left_sleeve: [sideDist, 0.42, 0.24],
    right_sleeve: [-sideDist, 0.42, 0.24],
    iso: [isLongSleeve ? 0.64 : 0.56, 0.45, isLongSleeve ? 1.42 : 1.26],
  };
}

function CameraRig({
  preset,
  isLongSleeve,
  controlsRef,
  onSettled,
}: {
  preset: CameraPresetKey | null;
  isLongSleeve: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onSettled: () => void;
}) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!preset) return;
    const targets = getCameraTargets(isLongSleeve);
    const coords = targets[preset];
    targetPos.set(coords[0], coords[1], coords[2]);
    camera.position.lerp(targetPos, Math.min(1, delta * 7));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(ORBIT_TARGET, Math.min(1, delta * 7));
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos) < 0.015) {
      camera.position.copy(targetPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(ORBIT_TARGET);
        controlsRef.current.update();
      }
      onSettled();
    }
  });

  return null;
}

function SoftFloorShadow() {
  const shadowTex = useMemo(() => {
    const canvas = createSoftFloorShadowCanvas();
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      shadowTex.dispose();
    };
  }, [shadowTex]);

  return (
    <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.05, 0.68]} />
      <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
    </mesh>
  );
}

function resolveMeshBaseColor(name: string, design: CustomDesignState): string {
  if (name === 'front') return design.colors.front;
  if (name === 'back') return design.colors.back;
  if (name.startsWith('button_') || name.includes('_btn')) return design.colors.buttons;
  if (name === 'collar' || name.startsWith('collar_')) return design.colors.collar;
  if (/^sleeve_(short_|long_|skoder_)?l$/.test(name)) return design.colors.sleeveL;
  if (/^sleeve_(short_|long_|skoder_)?r$/.test(name)) return design.colors.sleeveR;
  if (name.startsWith('cuff_')) return design.colors.cuff;
  if (name === 'pocket' || name === 'pocket_l' || name === 'pocket_r') return design.colors.pocket;
  // placket, piping_*, epaulette_*, pocket_flap_*, pocket_welt*, pen_slot, skoder_tab_*, back_vent
  return design.colors.piping;
}

function resolveMeshArtworkSide(name: string): ViewSide | null {
  if (name === 'front') return 'front';
  if (name === 'back') return 'back';
  if (/^sleeve_(short_|long_|skoder_)?l$/.test(name)) return 'left_sleeve';
  if (/^sleeve_(short_|long_|skoder_)?r$/.test(name)) return 'right_sleeve';
  return null;
}

/**
 * Menentukan apakah sebuah mesh varian GLB tampil sesuai pilihan konstruksi.
 * `available` berisi nama seluruh mesh di file GLB aktif untuk fallback varian yang tidak tersedia.
 */
function resolveMeshVisibility(
  name: string,
  design: CustomDesignState,
  available: Set<string>
): boolean {
  // --- Kerah ---
  if (name.startsWith('collar_')) {
    const wanted =
      design.collar === 'shanghai'
        ? 'collar_shanghai'
        : design.collar === 'camp'
          ? 'collar_camp'
          : design.collar === 'polo'
            ? 'collar_polo'
            : 'collar_shirt';
    const resolved = available.has(wanted)
      ? wanted
      : available.has('collar_shirt')
        ? 'collar_shirt'
        : 'collar_polo';
    return name === resolved;
  }

  // --- Lengan ---
  const hasSkoder = available.has('sleeve_skoder_l');
  const sleeveVariant =
    design.sleeve === 'pendek'
      ? 'short'
      : design.sleeve === 'panjang_skoder' && hasSkoder
        ? 'skoder'
        : 'long';
  const sleeveMatch = name.match(/^(sleeve|cuff)_(short|long|skoder)_[lr]$/);
  if (sleeveMatch) return sleeveMatch[2] === sleeveVariant;
  if (/^cuff_btn_[lr]$/.test(name)) return sleeveVariant === 'long';
  if (/^skoder_(tab|btn)_[lr]$/.test(name)) return sleeveVariant === 'skoder';

  // --- Saku ---
  const pocket = design.pocket;
  if (name === 'pocket' || name === 'pocket_l' || name === 'pocket_r') {
    return pocket === 'tempel' || pocket === 'tutup_kancing';
  }
  if (/^pocket_(flap|btn)_[lr]$/.test(name)) return pocket === 'tutup_kancing';
  if (name === 'pocket_welt' || /^pocket_welt_[lr]$/.test(name)) return pocket === 'bobok';
  if (name === 'pen_slot') return design.hasPenSlot && pocket !== 'tanpa';

  // --- Detail konstruksi PDH / kerja ---
  if (/^epaulette(_btn)?_[lr]$/.test(name)) return design.hasEpaulette;
  if (name === 'back_vent') return design.hasBackVent;

  return true;
}

function BlenderGarmentGLBModel({
  glbUrl,
  design,
  fabric,
}: {
  glbUrl: string;
  design: CustomDesignState;
  fabric: FabricDefinition;
}) {
  const { scene } = useGLTF(glbUrl);
  const modelDef = useMemo(() => getGarmentModelById(design.modelId), [design.modelId]);

  // Clone scene sekali per glbUrl dengan material independen per mesh agar mutasi warna tidak bocor ke cache useGLTF
  const clonedData = useMemo(() => {
    const root = scene.clone(true);
    const materialsByMesh = new Map<string, THREE.MeshStandardMaterial>();
    const meshesByName = new Map<string, THREE.Mesh>();

    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = new THREE.MeshStandardMaterial({
          color: '#F4F4F2',
          roughness: 0.85,
          metalness: 0.02,
          side: THREE.DoubleSide,
        });
        mesh.material = mat;
        materialsByMesh.set(mesh.name, mat);
        meshesByName.set(mesh.name, mesh);
      }
    });

    return { root, materialsByMesh, meshesByName };
  }, [scene]);

  // Cleanup seluruh material hasil clone saat glbUrl berganti atau komponen benar-benar unmount
  useEffect(() => {
    return () => {
      clonedData.materialsByMesh.forEach((mat) => {
        mat.dispose();
      });
    };
  }, [clonedData]);

  // Tekstur serat kain (bumpMap)
  const bumpTexture = useMemo(() => {
    const canvas = create3DFabricWeaveCanvas(fabric.weavePattern);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 16);
    tex.needsUpdate = true;
    return tex;
  }, [fabric.weavePattern]);

  useEffect(() => {
    return () => {
      bumpTexture.dispose();
    };
  }, [bumpTexture]);

  // Render tekstur komposit (warna kain + logo/patch 2D) pada UV mesh Blender
  const [surfaceTextures, setSurfaceTextures] = useState<
    Partial<Record<ViewSide, THREE.CanvasTexture>>
  >({});

  useEffect(() => {
    let cancelled = false;
    const sideConfigs: { side: ViewSide; baseColor: string }[] = [
      { side: 'front', baseColor: design.colors.front },
      { side: 'back', baseColor: design.colors.back },
      { side: 'left_sleeve', baseColor: design.colors.sleeveL },
      { side: 'right_sleeve', baseColor: design.colors.sleeveR },
    ];

    const isLongSleeve = design.sleeve !== 'pendek';

    Promise.all(
      sideConfigs.map(async ({ side, baseColor }) => {
        const canvas = await renderGarmentSurfaceTextureCanvasForGLB({
          baseColor,
          artworks: design.artworks,
          side,
          modelDef,
          isLongSleeve,
        });
        if (!canvas) return [side, undefined] as const;
        const tex = new THREE.CanvasTexture(canvas);
        // Standar UV glTF 2.0 menggunakan flipY = false
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        return [side, tex] as const;
      })
    ).then((entries) => {
      if (cancelled) {
        entries.forEach(([, t]) => t?.dispose());
        return;
      }
      setSurfaceTextures((prev) => {
        Object.values(prev).forEach((oldTex) => oldTex?.dispose());
        const next: Partial<Record<ViewSide, THREE.CanvasTexture>> = {};
        for (const [s, tex] of entries) {
          if (tex) next[s] = tex;
        }
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    design.artworks,
    design.colors.front,
    design.colors.back,
    design.colors.sleeveL,
    design.colors.sleeveR,
    design.sleeve,
    modelDef,
  ]);

  // Pastikan seluruh tekstur komposit dibersihkan saat unmount akhir
  const latestSurfaceTexturesRef = useRef(surfaceTextures);
  latestSurfaceTexturesRef.current = surfaceTextures;
  useEffect(() => {
    return () => {
      Object.values(latestSurfaceTexturesRef.current).forEach((tex) => tex?.dispose());
    };
  }, []);

  // Sinkronkan warna, tekstur kain, visibilitas saku opsional, dan peta logo ke setiap mesh GLB
  useEffect(() => {
    const baseRoughness =
      fabric.weavePattern === 'lacoste_pique'
        ? 0.9
        : fabric.weavePattern === 'cotton_matte'
          ? 0.87
          : 0.82;

    const availableNames = new Set(clonedData.meshesByName.keys());
    clonedData.meshesByName.forEach((mesh, meshName) => {
      mesh.visible = resolveMeshVisibility(meshName, design, availableNames);

      const mat = clonedData.materialsByMesh.get(meshName);
      if (!mat) return;

      const isButton = meshName.startsWith('button_') || meshName.includes('_btn');
      const isRib =
        meshName === 'collar' ||
        meshName.startsWith('collar_') ||
        meshName.startsWith('cuff_');
      const artSide = resolveMeshArtworkSide(meshName);
      const compositeTex = artSide ? surfaceTextures[artSide] : undefined;

      if (compositeTex) {
        mat.color.set('#FFFFFF');
        mat.map = compositeTex;
      } else {
        mat.color.set(resolveMeshBaseColor(meshName, design));
        mat.map = null;
      }

      mat.bumpMap = isButton ? null : bumpTexture;
      mat.bumpScale = isButton ? 0 : isRib ? 0.004 : 0.003;
      mat.roughness = isButton ? 0.38 : isRib ? 0.91 : baseRoughness;
      mat.needsUpdate = true;
    });
  }, [clonedData, design, fabric.weavePattern, bumpTexture, surfaceTextures]);

  return <primitive object={clonedData.root} position={[0, 0, 0]} />;
}

export function GarmentViewer3D({
  design,
  fabric,
  activeSide,
  isActive = true,
  onChangeSide,
  onWebGLContextLost,
  onCanvasReady,
}: GarmentViewer3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey | null>(activeSide);

  // Guard lifecycle agar unmount normal TIDAK pernah disalahartikan sebagai crash WebGL context lost
  const isUnmountingRef = useRef(false);
  const cleanupContextListenerRef = useRef<(() => void) | null>(null);
  const onWebGLContextLostRef = useRef(onWebGLContextLost);
  onWebGLContextLostRef.current = onWebGLContextLost;

  useEffect(() => {
    setCameraPreset(activeSide);
  }, [activeSide, design.sleeve]);

  useEffect(() => {
    if (isActive && typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
      });
    }
  }, [isActive]);

  useEffect(() => {
    isUnmountingRef.current = false;
    return () => {
      isUnmountingRef.current = true;
      cleanupContextListenerRef.current?.();
      cleanupContextListenerRef.current = null;
    };
  }, []);

  const dedicatedGlbUrl = MODEL_GLB_REGISTRY[design.modelId];
  const activeGlbUrl = dedicatedGlbUrl ?? FALLBACK_PREVIEW_GLB;
  const isUsingFallbackPoloGlb = !dedicatedGlbUrl;
  const currentModelDef = useMemo(
    () => getGarmentModelById(design.modelId),
    [design.modelId]
  );

  return (
    <div className="relative w-full h-[430px] sm:h-[490px] rounded-[24px] overflow-hidden select-none">
      <Canvas
        frameloop={isActive ? 'always' : 'never'}
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0.56, 0.46, 1.26], fov: 36 }}
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          onCanvasReady?.(gl.domElement);
          cleanupContextListenerRef.current?.();

          const handleLost = (e: Event) => {
            if (isUnmountingRef.current) return;
            e.preventDefault();
            onWebGLContextLostRef.current();
          };
          gl.domElement.addEventListener('webglcontextlost', handleLost, false);
          cleanupContextListenerRef.current = () => {
            gl.domElement.removeEventListener('webglcontextlost', handleLost, false);
          };
        }}
      >
        <ambientLight intensity={0.92} color="#FFFDF9" />
        <directionalLight
          position={[1.8, 2.4, 2.2]}
          intensity={1.25}
          color="#FFF7EC"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <directionalLight position={[-1.8, 1.4, -1.8]} intensity={0.65} color="#EAD8C3" />

        {/* Suspense internal agar pergantian model .glb tidak me-remount <Canvas> (mencegah WebGL context churn) */}
        <Suspense fallback={null}>
          <BlenderGarmentGLBModel
            glbUrl={activeGlbUrl}
            design={design}
            fabric={fabric}
          />
        </Suspense>

        <SoftFloorShadow />

        <OrbitControls
          ref={controlsRef}
          target={[0, 0.38, 0]}
          enablePan={false}
          minDistance={0.86}
          maxDistance={2.2}
          minPolarAngle={Math.PI * 0.2}
          maxPolarAngle={Math.PI * 0.72}
          enableDamping
          dampingFactor={0.08}
        />

        <CameraRig
          preset={cameraPreset}
          isLongSleeve={design.sleeve !== 'pendek'}
          controlsRef={controlsRef}
          onSettled={() => setCameraPreset(null)}
        />
      </Canvas>

      {/* Overlay Camera Preset Controls */}
      <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-full bg-white/85 backdrop-blur-md border border-white px-2 py-1 shadow-xs">
          {(
            [
              { id: 'front', label: 'Depan' },
              { id: 'back', label: 'Belakang' },
              { id: 'left_sleeve', label: 'Kiri' },
              { id: 'right_sleeve', label: 'Kanan' },
            ] as { id: ViewSide; label: string }[]
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                onChangeSide(btn.id);
                setCameraPreset(btn.id);
              }}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                activeSide === btn.id
                  ? 'bg-[#1E1916] text-[#F7F0E8]'
                  : 'text-[#4E4239] hover:text-[#1E1916]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCameraPreset('iso')}
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-white/88 hover:bg-white backdrop-blur-md border border-white px-3 py-1.5 text-[11px] font-semibold text-[#1E1916] shadow-xs cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-[#8E6D4B]" />
          <span>Reset Kamera</span>
        </button>
      </div>

      {/* Subtle Drag Interaction Hint & GLB Badge */}
      <div className="pointer-events-none absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
        <div className="rounded-full bg-white/78 backdrop-blur-md border border-white px-3 py-1 text-[10.5px] font-medium text-[#574B43]">
          Geser untuk putar 360° · Cubit/Scroll untuk zoom
        </div>

        {isUsingFallbackPoloGlb && (
          <div className="rounded-full bg-[#FEF4E4]/92 backdrop-blur-md border border-[#F2D199] px-3 py-1 text-[10.5px] font-medium text-[#854D0E]">
            Pratinjau basis polo.glb ({currentModelDef.shortLabel}.glb menyusul)
          </div>
        )}
      </div>
    </div>
  );
}

export default GarmentViewer3D;
