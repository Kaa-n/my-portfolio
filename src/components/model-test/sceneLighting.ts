import { AgXToneMapping, type ToneMapping } from "three";

export type Vec3Tuple = [number, number, number];

export type LightformerConfig = {
  color: string;
  form?: "rect" | "circle" | "ring";
  intensity: number;
  position: Vec3Tuple;
  rotation?: Vec3Tuple;
  scale: Vec3Tuple;
};

export type SceneLightingConfig = {
  render: {
    dpr: [number, number];
    toneMapping: ToneMapping;
    toneMappingExposure: number;
  };
  atmosphere: {
    fogColor: string;
    fogDensity: number;
  };
  environment: {
    intensity: number;
    resolution: number;
    lightformers: LightformerConfig[];
  };
  worldLight: {
    skyColor: string;
    groundColor: string;
    intensity: number;
  };
  moonLight: {
    color: string;
    intensity: number;
    position: Vec3Tuple;
    shadowMapSize: [number, number];
    shadowBias: number;
    shadowNormalBias: number;
    shadowRadius: number;
    shadowFrustum: number;
  };
  warmHeroLight: {
    coreColor: string;
    coreIntensity: number;
    coreDistance: number;
    coreDecay: number;
    corePosition: Vec3Tuple;
    spillColor: string;
    spillIntensity: number;
    spillDistance: number;
    spillDecay: number;
    spillAngleDeg: number;
    spillPenumbra: number;
    spillPosition: Vec3Tuple;
    spillTarget: Vec3Tuple;
    shadowMapSize: [number, number];
    shadowBias: number;
    shadowNormalBias: number;
    shadowRadius: number;
  };
  signAccentLight: {
    color: string;
    intensity: number;
    distance: number;
    decay: number;
    position: Vec3Tuple;
  };
  towerCyanLight: {
    color: string;
    intensity: number;
    distance: number;
    decay: number;
    position: Vec3Tuple;
    glowSpriteColor: string;
    glowSpriteOpacity: number;
    glowSpriteScale: number;
  };
  materials: {
    snowAlbedo: string;
    whiteAlbedo: string;
    wireAlbedo: string;
    matteRoughnessFloor: number;
    snowRoughnessFloor: number;
    matteSpecularIntensity: number;
    fixedIor: number;
    signEmissiveColor: string;
    signEmissiveIntensity: number;
    blueEmissiveIntensity: number;
    redEmissiveColor: string;
    redEmissiveIntensity: number;
    screenEmissiveIntensity: number;
  };
  bloom: {
    intensity: number;
    luminanceThreshold: number;
    luminanceSmoothing: number;
    radius: number;
  };
  snow: {
    count: number;
    color: string;
    opacity: number;
    size: number;
  };
};

/**
 * Konfigurasi terpusat untuk render, atmosfer, cahaya, material, dan bloom
 * pada scene Terem. Dirancang menyerupai panel World, Light, dan Color Management
 * di Blender agar mudah disetel ulang.
 *
 * Referensi koordinat dunia (setelah <Center>, skala 0.02):
 * - Permukaan tanah (`flat`)   : y ≈ -0.985
 * - Rumah Terem (`YELLOW`)     : x [-0.10..0.09], y [-0.97..-0.72], z [-0.12..0.11]
 * - Papan vertikal (`pnl_on`)  : [-0.209, -0.846, 0.085]
 * - Menara cyan (`BLUE_LIGHT`) : [0.035, -0.59, -0.03]
 */
export const SCENE_LIGHTING: SceneLightingConfig = {
  render: {
    dpr: [1, 1.5],
    toneMapping: AgXToneMapping,
    toneMappingExposure: 1.05,
  },
  atmosphere: {
    fogColor: "#06141e",
    fogDensity: 0.82,
  },
  environment: {
    intensity: 0.16,
    resolution: 256,
    lightformers: [
      {
        form: "rect",
        color: "#2c6d94",
        intensity: 0.8,
        position: [0, 6, 1],
        rotation: [Math.PI / 2, 0, 0],
        scale: [10, 10, 1],
      },
      {
        color: "#174361",
        intensity: 0.4,
        position: [-4, 2, -4],
        scale: [6, 6, 1],
      },
      {
        color: "#0b2438",
        intensity: 0.35,
        position: [4, 2, 3],
        scale: [6, 8, 1],
      },
    ],
  },
  worldLight: {
    skyColor: "#17435e",
    groundColor: "#04101a",
    intensity: 1.55,
  },
  moonLight: {
    color: "#5798c2",
    intensity: 0.45,
    position: [-2.4, 3.2, -1.8],
    shadowMapSize: [2048, 2048],
    shadowBias: -0.0004,
    shadowNormalBias: 0.01,
    shadowRadius: 3,
    shadowFrustum: 1.5,
  },
  warmHeroLight: {
    coreColor: "#ff5510",
    coreIntensity: 0.3,
    coreDistance: 0.09,
    coreDecay: 7,
    corePosition: [-0.190, -0.8, 0.148],
    spillColor: "#ff420c",
    spillIntensity: 2.48,
    spillDistance: 4.15,
    spillDecay: 1.15, //makin gede makin silau
    spillAngleDeg: 49,
    spillPenumbra: 0.19, //makin gede batas makin halus
    spillPosition: [-0.190, -0.862, 0.148],
    spillTarget: [0.055, -0.875, -0.12],
    shadowMapSize: [1024, 1024],
    shadowBias: -0.0008,
    shadowNormalBias: 0.012,
    shadowRadius: 4,
  },
  signAccentLight: {
    color: "#ff480e",
    intensity: 0.06,
    distance: 0.24,
    decay: 2,
    position: [-0.209, -0.846, 0.085],
  },
  towerCyanLight: {
    color: "#24d4f0",
    intensity: 0.0008,
    distance: 1.95,
    decay: 2,
    position: [0.035, -0.59, -0.03],
    glowSpriteColor: "#33d6f5",
    glowSpriteOpacity: 0.94,
    glowSpriteScale: 7,
  },
  materials: { //papan orange
    snowAlbedo: "#9ab0c4",
    whiteAlbedo: "#a8b4bf",
    wireAlbedo: "#1f3547",
    matteRoughnessFloor: 0.82,
    snowRoughnessFloor: 0.88,
    matteSpecularIntensity: 0.18,
    fixedIor: 1.45,
    signEmissiveColor: "#ff5214",
    signEmissiveIntensity: 9.1,
    blueEmissiveIntensity: 4.9,
    redEmissiveColor: "#ff3812",
    redEmissiveIntensity: 0.35,
    screenEmissiveIntensity: 0.45,
  },
  bloom: {
    intensity: 0.9, //makin gede makin silau
    luminanceThreshold: 0.001, //makin kecil bloom makin halus
    luminanceSmoothing: 0.05, // makin kecil batas tepi makin halus
    radius: 0.75,
  },
  snow: {
    count: 164,
    color: "#8fc5de",
    opacity: 0.3,
    size: 0.0055,
  },
};
