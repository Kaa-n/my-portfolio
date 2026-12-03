"use client";

import {
  Center,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AgXToneMapping,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  MOUSE,
  Object3D,
  Spherical,
  SpotLight,
  Vector3,
} from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import styles from "./ModelTestExperience.module.css";

const MODEL_URL = "/models/terem-v1-pbr.glb";
const MODEL_SCALE = 0.02;
const SOLID_WHITE_REPLACEMENT = "#0a1320";
const WHEEL_TRAVEL_PER_PIXEL = 0.002;
const RED_SPOTLIGHT_SOURCE: [number, number, number] = [
  -0.228, -0.7924, 0.2308,
];
const RED_SPOTLIGHT_TARGET: [number, number, number] = [
  0.6466, -1.2423, -1.395,
];

export type CameraPose = {
  position: [number, number, number];
  target: [number, number, number];
  distance: number;
  azimuth: number;
  polar: number;
};

export type CameraCaptureRef = {
  current: (() => CameraPose | null) | null;
};

function supportsWebGL2() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

function AnimatedModel() {
  const { scene } = useGLTF(MODEL_URL);
  const model = useMemo(() => scene.clone(true), [scene]);
  const { invalidate } = useThree();

  useEffect(() => {
    model.updateWorldMatrix(true, true);

    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;

      child.castShadow = true;
      child.receiveShadow = true;

      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

      materials.forEach((material) => {
        if (!(material instanceof MeshStandardMaterial)) return;

        const isEmissive = material.emissive.getHex() !== 0;

        if (!isEmissive) {
          material.roughness = Math.max(material.roughness, 0.7);

          if (material.color.getHex() === 0xffffff) {
            material.color.set(SOLID_WHITE_REPLACEMENT);
          }
        }

        if (isEmissive) {
          material.emissiveIntensity = 1.5;
          material.toneMapped = false;
        }
      });
    });

    const redSpotlight = new SpotLight(
      "#ff2b1c",
      2,
      1.2,
      MathUtils.degToRad(26),
      0.95,
      2,
    );
    const redSpotlightTarget = new Object3D();
    redSpotlight.position.copy(
      model.worldToLocal(new Vector3(...RED_SPOTLIGHT_SOURCE)),
    );
    redSpotlightTarget.position.copy(
      model.worldToLocal(new Vector3(...RED_SPOTLIGHT_TARGET)),
    );
    redSpotlight.target = redSpotlightTarget;
    model.add(redSpotlight, redSpotlightTarget);

    invalidate();
    return () => {
      model.remove(redSpotlight, redSpotlightTarget);
    };
  }, [invalidate, model]);

  return (
    <Center>
      <primitive object={model} dispose={null} scale={MODEL_SCALE} />
    </Center>
  );
}

function ModelOrbitControls({
  cameraCaptureRef,
}: {
  cameraCaptureRef: CameraCaptureRef;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, gl, invalidate } = useThree();

  useEffect(() => {
    cameraCaptureRef.current = () => {
      const controls = controlsRef.current;
      if (!controls) return null;

      return {
        position: [camera.position.x, camera.position.y, camera.position.z],
        target: [controls.target.x, controls.target.y, controls.target.z],
        distance: camera.position.distanceTo(controls.target),
        azimuth: MathUtils.radToDeg(controls.getAzimuthalAngle()),
        polar: MathUtils.radToDeg(controls.getPolarAngle()),
      };
    };

    return () => {
      cameraCaptureRef.current = null;
    };
  }, [camera, cameraCaptureRef]);

  useEffect(() => {
    const canvas = gl.domElement;
    const ownerDocument = canvas.ownerDocument;
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 2) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      activePointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return;

      event.preventDefault();
      const deltaX = event.clientX - lastX;
      const deltaY = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;

      const controls = controlsRef.current;
      if (!controls || canvas.clientHeight === 0) return;

      const viewDirection = camera.getWorldDirection(new Vector3());
      const spherical = new Spherical().setFromVector3(viewDirection);
      const rotationPerPixel =
        (2 * Math.PI * 0.65) / canvas.clientHeight;

      spherical.theta -= deltaX * rotationPerPixel;
      spherical.phi = MathUtils.clamp(
        spherical.phi + deltaY * rotationPerPixel,
        0.01,
        Math.PI - 0.01,
      );

      viewDirection.setFromSpherical(spherical).normalize();
      const lookDistance = Math.max(
        camera.position.distanceTo(controls.target),
        0.001,
      );
      controls.target
        .copy(camera.position)
        .addScaledVector(viewDirection, lookDistance);
      controls.update();
      invalidate();
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerId === activePointerId) activePointerId = null;
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      const controls = controlsRef.current;
      if (!controls) return;

      const deltaScale =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? canvas.clientHeight
            : 1;
      const travel =
        -event.deltaY * deltaScale * WHEEL_TRAVEL_PER_PIXEL;
      if (travel === 0) return;

      const forward = camera.getWorldDirection(new Vector3());
      camera.position.addScaledVector(forward, travel);
      controls.target.addScaledVector(forward, travel);
      controls.update();
      invalidate();
    };

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    canvas.addEventListener("pointerdown", handlePointerDown, true);
    ownerDocument.addEventListener("pointermove", handlePointerMove, true);
    ownerDocument.addEventListener("pointerup", handlePointerUp, true);
    ownerDocument.addEventListener("pointercancel", handlePointerUp, true);
    canvas.addEventListener("contextmenu", handleContextMenu, true);
    canvas.addEventListener("wheel", handleWheel, {
      capture: true,
      passive: false,
    });

    return () => {
      canvas.removeEventListener("pointerdown", handlePointerDown, true);
      ownerDocument.removeEventListener("pointermove", handlePointerMove, true);
      ownerDocument.removeEventListener("pointerup", handlePointerUp, true);
      ownerDocument.removeEventListener("pointercancel", handlePointerUp, true);
      canvas.removeEventListener("contextmenu", handleContextMenu, true);
      canvas.removeEventListener("wheel", handleWheel, true);
    };
  }, [camera, gl, invalidate]);

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 0, 0]}
      enablePan
      enableRotate
      enableZoom
      mouseButtons={{ LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY }}
      minDistance={0}
      maxDistance={8}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.65}
      zoomSpeed={0.8}
      onChange={() => invalidate()}
    />
  );
}

export default function ModelCanvas({
  cameraCaptureRef,
}: {
  cameraCaptureRef: CameraCaptureRef;
}) {
  const [webglAvailable] = useState(supportsWebGL2);

  if (webglAvailable !== true) {
    return (
      <div className={styles.canvasLayer}>
        <div className={styles.sceneMessage} role="status">
          Browser ini tidak menyediakan WebGL 2. Silakan coba browser atau
          perangkat lain.
        </div>
      </div>
    );
  }

  return (
    <div className={styles.canvasLayer}>
      <Canvas
        shadows="percentage"
        camera={{ fov: 40, position: [1.1, -0.16, 1.6] }}
        dpr={[1, 1.5]}
        frameloop="demand"
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: AgXToneMapping,
          toneMappingExposure: 1,
        }}
      >
        <Environment environmentIntensity={0.12} resolution={256}>
          <Lightformer
            form="rect"
            color="#0a1320"
            intensity={0.9}
            position={[0, 6, 1]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 10, 1]}
          />
          <Lightformer
            color="#0a1320"
            intensity={0.45}
            position={[4, 2, 4]}
            scale={[6, 6, 1]}
          />
          <Lightformer
            color="#0a1320"
            intensity={0.4}
            position={[-5, 2, -3]}
            scale={[6, 8, 1]}
          />
        </Environment>
        <hemisphereLight args={["#0a1320", "#0a1320", 1]} />
        <directionalLight
          castShadow
          color="#0a1320"
          intensity={0.8}
          position={[3, 5, 4]}
          shadow-bias={-0.0005}
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight
          color="#42cfff"
          intensity={0.55}
          distance={4}
          position={[-1.5, 0.3, 1]}
        />
        <ModelOrbitControls cameraCaptureRef={cameraCaptureRef} />
        <Suspense fallback={null}>
          <AnimatedModel />
        </Suspense>
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.15}
            intensity={0.2}
            radius={0.65}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);