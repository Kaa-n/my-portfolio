"use client";

import {
  Center,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  MOUSE,
  Object3D,
  RGBAFormat,
  Spherical,
  SpotLight as ThreeSpotLight,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
} from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import styles from "./ModelTestExperience.module.css";
import { SCENE_LIGHTING } from "./sceneLighting";

const MODEL_URL = "/models/terem-v1-pbr.glb";
const MODEL_SCALE = 0.02; // scale of the model
const WHEEL_TRAVEL_PER_PIXEL = 0.002; // how much the wheels travel per pixel
const MOUSE_PARALLAX_ANGLE = MathUtils.degToRad(1.5); // distance of mouse parallax effect
const MOUSE_PARALLAX_MAX_SPEED = 3; // normalized pointer units per second
const SOCIAL_DOCK_PARALLAX_SCALE = 360;
const SOCIAL_DOCK_PARALLAX_MAX = 24;
const SNOW_PARTICLE_COUNT = SCENE_LIGHTING.snow.count; // number of snow particles
const INITIAL_CAMERA_POSITION: [number, number, number] = [
  -0.3057, -0.8569, -0.3209,
];
const INITIAL_CAMERA_TARGET: [number, number, number] = [
  0.9598, -0.8659, 2.1976,
];

const END_CAMERA_POSITION = new Vector3(
    ...INITIAL_CAMERA_POSITION,
).add(new Vector3(0.19, 0.25, 0.18));

const END_CAMERA_TARGET = new Vector3(
    ...INITIAL_CAMERA_TARGET,
).add(new Vector3(0.0617, -4.9, 0.2846));

function getSnowNoise(index: number, salt: number) { // noise function for snow particles
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;// noise value
  return value - Math.floor(value); // noise value
}

function createRadialGlowTexture() { // radial glow texture for snow particles
  const size = 64; // size of the texture
  const data = new Uint8Array(size * size * 4); // data for the texture

  for (let y = 0; y < size; y += 1) { // loop through each pixel in the texture
    for (let x = 0; x < size; x += 1) {
      const normalizedX = ((x + 0.5) / size) * 2 - 1;
      const normalizedY = ((y + 0.5) / size) * 2 - 1;
      const radius = Math.sqrt(normalizedX ** 2 + normalizedY ** 2);
      const alpha = Math.round(Math.pow(Math.max(0, 1 - radius), 2.5) * 255);
      const index = (y * size + x) * 4;

      data[index] = 255;
      data[index + 1] = 255;
      data[index + 2] = 255;
      data[index + 3] = alpha;
    }
  }

  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.needsUpdate = true;
  return texture;
}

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

function AnimatedModel({ onModelReady }: { onModelReady: () => void }) {
  const { scene } = useGLTF(MODEL_URL);
  const model = useMemo(() => scene.clone(true), [scene]);
  const { invalidate } = useThree();

  useEffect(() => {
    model.updateWorldMatrix(true, true);
    const blueEmitterPositions: Vector3[] = [];
    const matCfg = SCENE_LIGHTING.materials;

    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;

      child.castShadow = true;
      child.receiveShadow = true;

      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];
      const isBakedSnowflakes = materials.some(
        (material) => material.name.toLowerCase() === "snejinka",
      );

      if (isBakedSnowflakes) {
        child.visible = false;
        return;
      }

      const hasBlueEmitter = materials.some(
        (material) =>
          material instanceof MeshStandardMaterial &&
          material.emissive.b > material.emissive.r * 1.4 &&
          material.emissive.b > material.emissive.g * 1.05,
      );

      if (hasBlueEmitter && blueEmitterPositions.length < 12) {
        child.geometry.computeBoundingBox();
        const box = child.geometry.boundingBox;
        const meshSize = box?.getSize(new Vector3());
        const meshCenter = box?.getCenter(new Vector3());

        // Hanya pasang sprite halo pada emitter menara/papan yang terlokalisasi
        // (bukan mesh lantai/halaman yang ukurannya besar).
        if (meshCenter && meshSize && meshSize.length() < 25) {
          const emitterPosition = model.worldToLocal(
            child.localToWorld(meshCenter),
          );
          const isNearExistingEmitter = blueEmitterPositions.some(
            (position) => position.distanceToSquared(emitterPosition) < 36,
          );

          if (!isNearExistingEmitter) {
            blueEmitterPositions.push(emitterPosition.clone());
          }
        }
      }

      materials.forEach((material) => {
        if (!(material instanceof MeshStandardMaterial)) return;

        const name = material.name.toLowerCase();

        if (name === "tros") {
          material.emissive.setHex(0);
          material.emissiveIntensity = 0;
          material.toneMapped = true;
          material.color.set(matCfg.wireAlbedo);
          material.roughness = 0.78;
          if (material instanceof MeshPhysicalMaterial) {
            material.ior = matCfg.fixedIor;
            material.specularIntensity = matCfg.matteSpecularIntensity;
          }
          return;
        }

        if (name === "pnl_on") {
          material.emissive.set(matCfg.signEmissiveColor);
          material.emissiveIntensity = matCfg.signEmissiveIntensity;
          material.toneMapped = false;
          return;
        }

        if (name === "blue_light" || name === "blue_light2") {
          material.emissiveIntensity = matCfg.blueEmissiveIntensity;
          material.toneMapped = false;
          return;
        }

        if (name === "red_light" || name === "material") {
          material.emissive.set(matCfg.redEmissiveColor);
          material.emissiveIntensity = matCfg.redEmissiveIntensity;
          material.toneMapped = true;
          return;
        }

        if (name === "screen") {
          material.emissiveIntensity = matCfg.screenEmissiveIntensity;
          material.toneMapped = true;
          return;
        }

        const isSnowSurface =
          name === "snow" || name === "displ" || name === "flat";
        const isGlass = name === "glass";

        if (material.color.getHex() === 0xffffff) {
          material.color.set(
            isSnowSurface ? matCfg.snowAlbedo : matCfg.whiteAlbedo,
          );
        } else if (name === "snow") {
          material.color.set(matCfg.snowAlbedo);
        }

        if (!isGlass) {
          material.roughness = Math.max(
            material.roughness,
            isSnowSurface
              ? matCfg.snowRoughnessFloor
              : matCfg.matteRoughnessFloor,
          );
        }

        if (material instanceof MeshPhysicalMaterial) {
          material.ior = isGlass ? 1.5 : matCfg.fixedIor;
          if (!isGlass && name !== "provoda") {
            material.specularIntensity = matCfg.matteSpecularIntensity;
          }
        }
      });
    });

    const glowTexture = createRadialGlowTexture();
    const towerCfg = SCENE_LIGHTING.towerCyanLight;
    const blueGlowMaterial = new SpriteMaterial({
      blending: AdditiveBlending,
      color: towerCfg.glowSpriteColor,
      depthWrite: false,
      map: glowTexture,
      opacity: towerCfg.glowSpriteOpacity,
      toneMapped: false,
      transparent: true,
    });
    const blueGlowSprites = blueEmitterPositions.map((position) => {
      const glow = new Sprite(blueGlowMaterial);
      glow.position.copy(position);
      glow.scale.set(towerCfg.glowSpriteScale, towerCfg.glowSpriteScale, 1);
      model.add(glow);
      return glow;
    });

    invalidate();
    onModelReady();
    return () => {
      model.remove(...blueGlowSprites);
      blueGlowMaterial.dispose();
      glowTexture.dispose();
    };
  }, [invalidate, model, onModelReady]);

  return (
    <Center>
      <primitive object={model} dispose={null} scale={MODEL_SCALE} />
    </Center>
  );
}

function Snowfall({ active }: { active: boolean }) {
  const pointsRef = useRef<import("three").Points>(null);
  const cyclesRef = useRef(new Uint16Array(SNOW_PARTICLE_COUNT));
  const particles = useMemo(() => {
    const positions = new Float32Array(SNOW_PARTICLE_COUNT * 3);
    const fallSpeeds = new Float32Array(SNOW_PARTICLE_COUNT);
    const driftPhases = new Float32Array(SNOW_PARTICLE_COUNT);

    for (let index = 0; index < SNOW_PARTICLE_COUNT; index += 1) {
      positions[index * 3] = getSnowNoise(index, 1) * 1.9 - 0.95;
      positions[index * 3 + 1] = getSnowNoise(index, 2) * 2.7 - 1.35;
      positions[index * 3 + 2] = getSnowNoise(index, 3) * 1.5 - 0.75;
      fallSpeeds[index] = 0.12 + getSnowNoise(index, 4) * 0.16;
      driftPhases[index] = getSnowNoise(index, 5) * Math.PI * 2;
    }

    return { driftPhases, fallSpeeds, positions };
  }, []);
  const geometry = useMemo(() => {
    const particleGeometry = new BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new BufferAttribute(particles.positions, 3),
    );
    return particleGeometry;
  }, [particles]);

  const snowTexture = useMemo(() => createRadialGlowTexture(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      snowTexture.dispose();
    };
  }, [geometry, snowTexture]);

  useFrame(({ clock }, delta) => {
    const points = pointsRef.current;
    if (!active || !points) return;

    const frameDelta = Math.min(delta, 0.05);
    const positionAttribute = points.geometry.getAttribute(
      "position",
    ) as BufferAttribute;
    const positions = positionAttribute.array as Float32Array;

    for (let index = 0; index < SNOW_PARTICLE_COUNT; index += 1) {
      const xIndex = index * 3;
      const yIndex = xIndex + 1;
      const zIndex = xIndex + 2;

      positions[yIndex] -= particles.fallSpeeds[index] * frameDelta;
      positions[xIndex] +=
        Math.sin(clock.elapsedTime * 0.45 + particles.driftPhases[index]) *
        0.025 *
        frameDelta;

      if (positions[yIndex] < -1.35) {
        positions[yIndex] = 1.35;
        cyclesRef.current[index] = (cyclesRef.current[index] + 1) % 1000;
        const cycleIndex = index + cyclesRef.current[index] * SNOW_PARTICLE_COUNT;
        positions[xIndex] = getSnowNoise(cycleIndex, 1) * 1.9 - 0.95;
        positions[zIndex] = getSnowNoise(cycleIndex, 3) * 1.5 - 0.75;
      }
    }

    positionAttribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color={SCENE_LIGHTING.snow.color}
        depthWrite={false}
        map={snowTexture}
        opacity={SCENE_LIGHTING.snow.opacity}
        size={SCENE_LIGHTING.snow.size}
        sizeAttenuation
        transparent
      />
    </points>
  );
}

function SceneLights() {
  const spotLightRef = useRef<ThreeSpotLight>(null);
  const spotTarget = useMemo(() => {
    const target = new Object3D();
    target.position.set(...SCENE_LIGHTING.warmHeroLight.spillTarget);
    return target;
  }, []);

  useEffect(() => {
    const spot = spotLightRef.current;
    if (!spot) return;
    spotTarget.position.set(...SCENE_LIGHTING.warmHeroLight.spillTarget);
    spot.target = spotTarget;
  }, [spotTarget]);

  const {
    atmosphere,
    environment,
    worldLight,
    moonLight,
    warmHeroLight,
    signAccentLight,
    towerCyanLight,
  } = SCENE_LIGHTING;

  return (
    <>
      <fogExp2
        attach="fog"
        args={[atmosphere.fogColor, atmosphere.fogDensity]}
      />
      <Environment
        environmentIntensity={environment.intensity}
        resolution={environment.resolution}
      >
        {environment.lightformers.map((lf, index) => (
          <Lightformer
            key={index}
            form={lf.form}
            color={lf.color}
            intensity={lf.intensity}
            position={lf.position}
            rotation={lf.rotation}
            scale={lf.scale}
          />
        ))}
      </Environment>

      {/* World / Sky Ambient */}
      <hemisphereLight
        args={[
          worldLight.skyColor,
          worldLight.groundColor,
          worldLight.intensity,
        ]}
      />

      {/* Moonlight (Directional Sun Lamp) */}
      <directionalLight
        castShadow
        color={moonLight.color}
        intensity={moonLight.intensity}
        position={moonLight.position}
        shadow-bias={moonLight.shadowBias}
        shadow-normalBias={moonLight.shadowNormalBias}
        shadow-radius={moonLight.shadowRadius}
        shadow-mapSize={moonLight.shadowMapSize}
        shadow-camera-left={-moonLight.shadowFrustum}
        shadow-camera-right={moonLight.shadowFrustum}
        shadow-camera-top={moonLight.shadowFrustum}
        shadow-camera-bottom={-moonLight.shadowFrustum}
        shadow-camera-near={0.5}
        shadow-camera-far={9}
      />

      {/* Warm Hero Core at Front-Right House Corner */}
      <pointLight
        castShadow
        color={warmHeroLight.coreColor}
        intensity={warmHeroLight.coreIntensity}
        distance={warmHeroLight.coreDistance}
        decay={warmHeroLight.coreDecay}
        position={warmHeroLight.corePosition}
        shadow-mapSize={warmHeroLight.shadowMapSize}
        shadow-bias={warmHeroLight.shadowBias}
        shadow-normalBias={warmHeroLight.shadowNormalBias}
        shadow-radius={warmHeroLight.shadowRadius}
        shadow-camera-near={0.03}
        shadow-camera-far={1.2}
      />

      {/* Warm Hero Directional Spill Across Snow Mound & Pipes */}
      <primitive object={spotTarget} />
      <spotLight
        ref={spotLightRef}
        castShadow
        color={warmHeroLight.spillColor}
        intensity={warmHeroLight.spillIntensity}
        distance={warmHeroLight.spillDistance}
        decay={warmHeroLight.spillDecay}
        angle={MathUtils.degToRad(warmHeroLight.spillAngleDeg)}
        penumbra={warmHeroLight.spillPenumbra}
        position={warmHeroLight.spillPosition}
        shadow-mapSize={warmHeroLight.shadowMapSize}
        shadow-bias={warmHeroLight.shadowBias}
        shadow-normalBias={warmHeroLight.shadowNormalBias}
        shadow-radius={warmHeroLight.shadowRadius}
        shadow-camera-near={0.03}
        shadow-camera-far={1.5}
      />

      {/* Vertical Sign Warm Accent */}
      <pointLight
        color={signAccentLight.color}
        intensity={signAccentLight.intensity}
        distance={signAccentLight.distance}
        decay={signAccentLight.decay}
        position={signAccentLight.position}
      />

      {/* Tower Cyan Core Fill */}
      <pointLight
        color={towerCyanLight.color}
        intensity={towerCyanLight.intensity}
        distance={towerCyanLight.distance}
        decay={towerCyanLight.decay}
        position={towerCyanLight.position}
      />
    </>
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
      target={INITIAL_CAMERA_TARGET}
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

function getCenteredParallax(value: number) {
  const centeredValue = MathUtils.clamp(value, -1, 1);
  return Math.sign(centeredValue) * centeredValue ** 2;
}

function SocialCameraParallax({
  dockRef,
  prefersReducedMotion,
}: {
  dockRef: RefObject<HTMLElement | null>;
  prefersReducedMotion: boolean;
}) {
  const { camera } = useThree();
  const startPosition = useMemo(
    () => new Vector3(...INITIAL_CAMERA_POSITION),
    [],
  );
  const viewDirection = useMemo(
    () => new Vector3(...INITIAL_CAMERA_TARGET).sub(startPosition).normalize(),
    [startPosition],
  );
  const right = useMemo(
    () => viewDirection.clone().cross(new Vector3(0, 1, 0)).normalize(),
    [viewDirection],
  );
  const up = useMemo(
    () => right.clone().cross(viewDirection).normalize(),
    [right, viewDirection],
  );
  const cameraOffset = useMemo(() => new Vector3(), []);

  useFrame(() => {
    const dock = dockRef.current;
    if (!dock) return;

    if (prefersReducedMotion) {
      dock.style.setProperty("--camera-shift-x", "0px");
      dock.style.setProperty("--camera-shift-y", "0px");
      return;
    }

    cameraOffset.subVectors(camera.position, startPosition);
    const shiftX = MathUtils.clamp(
      -cameraOffset.dot(right) * SOCIAL_DOCK_PARALLAX_SCALE,
      -SOCIAL_DOCK_PARALLAX_MAX,
      SOCIAL_DOCK_PARALLAX_MAX,
    );
    const shiftY = MathUtils.clamp(
      cameraOffset.dot(up) * SOCIAL_DOCK_PARALLAX_SCALE,
      -SOCIAL_DOCK_PARALLAX_MAX,
      SOCIAL_DOCK_PARALLAX_MAX,
    );

    dock.style.setProperty("--camera-shift-x", `${shiftX.toFixed(2)}px`);
    dock.style.setProperty("--camera-shift-y", `${shiftY.toFixed(2)}px`);
  });

  return null;
}

function ScrollCamera({
                        scrollProgressRef,
                        prefersReducedMotion,
                        motionPaused,
                      }: {
  scrollProgressRef: { current: number };
  prefersReducedMotion: boolean;
  motionPaused: boolean;
}) {
  const { camera, frameloop, invalidate, gl } = useThree();
  const progress = useRef(0);
  const pointer = useRef(new Vector2());
  const smoothedPointer = useRef(new Vector2());
  const pointerDelta = useMemo(() => new Vector2(), []);
  const orbitOffset = useMemo(() => new Vector3(), []);
  const orbitCenter = useMemo(() => new Vector3(), []);
  const sphericalRef = useRef(new Spherical());
  const basePosition = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  const startPosition = useMemo(
      () => new Vector3(...INITIAL_CAMERA_POSITION),
      [],
  );
  const startTarget = useMemo(
      () => new Vector3(...INITIAL_CAMERA_TARGET),
      [],
  );

  useEffect(() => {
    const invalidateOnScroll = () => invalidate();
    window.addEventListener("scroll", invalidateOnScroll, { passive: true });
    window.addEventListener("resize", invalidateOnScroll);

    return () => {
      window.removeEventListener("scroll", invalidateOnScroll);
      window.removeEventListener("resize", invalidateOnScroll);
    };
  }, [invalidate]);

  useEffect(() => {
    pointer.current.set(0, 0);
    smoothedPointer.current.set(0, 0);

    const handlePointerMove = (event: PointerEvent) => {
      if (
        prefersReducedMotion ||
        motionPaused ||
        event.pointerType !== "mouse"
      ) {
        return;
      }

      const bounds = gl.domElement.getBoundingClientRect();
      const insideCanvas =
          event.clientX >= bounds.left &&
          event.clientX <= bounds.right &&
          event.clientY >= bounds.top &&
          event.clientY <= bounds.bottom;

      if (!bounds.width || !bounds.height || !insideCanvas) return;

      pointer.current.set(
          MathUtils.clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1),
          MathUtils.clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1),
      );

      // Perlu untuk meminta frame baru saat frameloop memakai "demand".
      invalidate();
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [gl, invalidate, motionPaused, prefersReducedMotion]);

  useFrame((_, delta) => {
    const spherical = sphericalRef.current;
    const desiredProgress = MathUtils.clamp(scrollProgressRef.current, 0, 1);

    if (prefersReducedMotion) {
      pointer.current.set(0, 0);
      smoothedPointer.current.set(0, 0);
    } else {
      const frameDelta = Math.min(delta, 0.05);
      progress.current +=
          (desiredProgress - progress.current) * (1 - Math.exp(-5 * delta));
      if (motionPaused) {
        pointer.current.set(0, 0);
        smoothedPointer.current.set(0, 0);
      } else {
        pointerDelta
            .subVectors(pointer.current, smoothedPointer.current)
            .multiplyScalar(1 - Math.exp(-8 * frameDelta));
        const pointerStep = pointerDelta.length();
        const maxPointerStep = MOUSE_PARALLAX_MAX_SPEED * frameDelta;

        if (pointerStep > maxPointerStep) {
          pointerDelta.multiplyScalar(maxPointerStep / pointerStep);
        }

        smoothedPointer.current.add(pointerDelta);
      }
    }

    basePosition.lerpVectors(
        startPosition,
        END_CAMERA_POSITION,
        progress.current,
    );
    target.lerpVectors(startTarget, END_CAMERA_TARGET, progress.current);

    // Pose dasar berasal dari scroll; parallax hanya menjadi offset tambahan.
    camera.position.copy(basePosition);

    if (!prefersReducedMotion && !motionPaused) {
      // Pusat orbit berada 80% dari kamera menuju target (20% lebih dekat).
      orbitCenter.lerpVectors(basePosition, target, 0.2);
      orbitOffset.copy(basePosition).sub(orbitCenter);
      spherical.setFromVector3(orbitOffset);

      spherical.theta +=
          getCenteredParallax(smoothedPointer.current.x) * MOUSE_PARALLAX_ANGLE;
      spherical.phi +=
          getCenteredParallax(smoothedPointer.current.y) * MOUSE_PARALLAX_ANGLE;
      spherical.phi = MathUtils.clamp(spherical.phi, 0.05, Math.PI - 0.05);

      camera.position.copy(orbitCenter).add(orbitOffset.setFromSpherical(spherical));

      camera.lookAt(orbitCenter);
    } else {
      camera.lookAt(target);
    }



    // Di mode demand, teruskan frame selama gerakan scroll atau pointer belum stabil.
    const scrollStillMoving =
        Math.abs(desiredProgress - progress.current) > 0.001;
    const pointerStillMoving =
        !motionPaused &&
        pointer.current.distanceToSquared(smoothedPointer.current) > 0.000001;

    if (
        frameloop === "demand" &&
        !prefersReducedMotion &&
        (scrollStillMoving || pointerStillMoving)
    ) {
      invalidate();
    }
  });

  return null;
}

export default function ModelCanvas({
  cameraCaptureRef,
  cameraControlsEnabled,
  decorative = false,
  language = "id",
  motionPaused = false,
  onModelUnavailable,
  socialDockRef,
  scrollProgressRef,
  onModelReady,
}: {
  cameraCaptureRef: CameraCaptureRef;
  cameraControlsEnabled: boolean;
  decorative?: boolean;
  language?: "en" | "id";
  motionPaused?: boolean;
  onModelUnavailable?: () => void;
  socialDockRef: RefObject<HTMLElement | null>;
  scrollProgressRef: { current: number };
  onModelReady: () => void;
}) {
  const [webglAvailable] = useState(supportsWebGL2);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const updateMotionPreference = () =>
      setPrefersReducedMotion(motionPreference.matches);

    updateMotionPreference();
    motionPreference.addEventListener("change", updateMotionPreference);
    return () =>
      motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (!webglAvailable) onModelUnavailable?.();
  }, [onModelUnavailable, webglAvailable]);

  if (webglAvailable !== true) {
    return (
      <div className={styles.canvasLayer}>
        <div
          aria-hidden={decorative ? true : undefined}
          className={styles.sceneMessage}
          role="status"
        >
          {language === "en"
            ? "This browser does not support WebGL 2. Try another browser or device."
            : "Browser ini tidak menyediakan WebGL 2. Silakan coba browser atau perangkat lain."}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.canvasLayer}>
      <Canvas
        aria-hidden={decorative ? true : undefined}
        shadows="percentage"
        camera={{
          fov: 40,
          near: 0.01, //jarak minimun kamera untuk merender
          far: 100,
          position: INITIAL_CAMERA_POSITION }}
          // properti kamera
        dpr={SCENE_LIGHTING.render.dpr}
        frameloop={prefersReducedMotion || motionPaused ? "demand" : "always"}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: SCENE_LIGHTING.render.toneMapping,
          toneMappingExposure: SCENE_LIGHTING.render.toneMappingExposure,
        }}
      >
        <SocialCameraParallax
          dockRef={socialDockRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        {!cameraControlsEnabled && (
            <ScrollCamera
                scrollProgressRef={scrollProgressRef}
                prefersReducedMotion={prefersReducedMotion}
                motionPaused={motionPaused}
            />
        )}
        <SceneLights />
        <Snowfall active={!prefersReducedMotion && !motionPaused} />
        {cameraControlsEnabled && (
          <ModelOrbitControls cameraCaptureRef={cameraCaptureRef} />
        )}
        <Suspense fallback={null}>
          <AnimatedModel onModelReady={onModelReady} />
        </Suspense>
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={SCENE_LIGHTING.bloom.luminanceThreshold}
            luminanceSmoothing={SCENE_LIGHTING.bloom.luminanceSmoothing}
            intensity={SCENE_LIGHTING.bloom.intensity}
            radius={SCENE_LIGHTING.bloom.radius}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);