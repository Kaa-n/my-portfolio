"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { CameraCaptureRef, CameraPose } from "./ModelCanvas";
import styles from "./ModelTestExperience.module.css";
import SocialLinksDock from "./SocialLinksDock";

// Ubah ke true untuk mengaktifkan kontrol kamera.
const CAMERA_CONTROLS_ENABLED = false;
const SOCIAL_AUDIO_VOLUME = 0.65;
const SOCIAL_AUDIO_FADE_IN_MS = 140;
const SOCIAL_AUDIO_FADE_OUT_MS = 280;
const SOCIAL_AUDIO_GAIN = 1.4;

type SocialAudioGraph = {
  context: AudioContext;
  source: MediaElementAudioSourceNode;
  lowShelf: BiquadFilterNode;
  presence: BiquadFilterNode;
  gain: GainNode;
  compressor: DynamicsCompressorNode;
};


const ModelCanvas = dynamic(() => import("./ModelCanvas"), {
  ssr: false,
  loading: () => (
    <div className={styles.sceneMessage} role="status">
      Menyiapkan renderer 3D…
    </div>
  ),
});

type SceneBoundaryState = {
  hasError: boolean;
};

type CameraLogFileHandle = {
  getFile: () => Promise<File>;
  createWritable: () => Promise<{
    write: (contents: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
};

type CameraLogDirectoryHandle = {
  getFileHandle: (
    name: string,
    options: { create: boolean },
  ) => Promise<CameraLogFileHandle>;
};

type WindowWithDirectoryPicker = Window & {
  showDirectoryPicker?: (options: {
    id: string;
    mode: "readwrite";
  }) => Promise<CameraLogDirectoryHandle>;
};

function formatCameraVector(values: [number, number, number]) {
  return `[${values.map((value) => value.toFixed(4)).join(", ")}]`;
}

function createCameraLogEntry(pose: CameraPose) {
  const recordedAt = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(new Date());

  return [
    `### ${recordedAt}`,
    "",
    `- Posisi kamera: \`${formatCameraVector(pose.position)}\``,
    `- Target pandang: \`${formatCameraVector(pose.target)}\``,
    `- Jarak: \`${pose.distance.toFixed(4)}\``,
    `- Azimuth / polar: \`${pose.azimuth.toFixed(2)}° / ${pose.polar.toFixed(2)}°\``,
  ].join("\n");
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  SceneBoundaryState
> {
  state: SceneBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.sceneMessage} role="alert">
          <p>Model atau WebGL gagal dimuat.</p>
          <button
            className={styles.retryButton}
            onClick={() => window.location.reload()}
            type="button"
          >
            Muat ulang halaman
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function ModelTestExperience() {
  // ref dan state untuk kontrol audio dan loading
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);
  const loadingAudioRef = useRef<HTMLAudioElement | null>(null);
  const socialAudioRef = useRef<HTMLAudioElement | null>(null);
  const socialAudioFadeRef = useRef<number | null>(null);
  const socialHoverActiveRef = useRef(false);
  const socialAudioNeedsResetRef = useRef(false);
  const socialAudioGraphRef = useRef<SocialAudioGraph | null>(null);
  const [ambientReady, setAmbientReady] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioNeedsGesture, setAudioNeedsGesture] = useState(false);

  const isLoading = !ambientReady || !modelReady;
  const handleModelReady = useCallback(() => setModelReady(true), []);

  const prepareSocialAudio = useCallback((audio: HTMLAudioElement) => {
    if (typeof window !== "undefined" && window.AudioContext) {
      let graph = socialAudioGraphRef.current;

      if (!graph) {
        const context = new window.AudioContext();
        const source = context.createMediaElementSource(audio);
        const lowShelf = context.createBiquadFilter();
        const presence = context.createBiquadFilter();
        const gain = context.createGain();
        const compressor = context.createDynamicsCompressor();

        lowShelf.type = "lowshelf";
        lowShelf.frequency.value = 140;
        lowShelf.gain.value = 5;
        presence.type = "peaking";
        presence.frequency.value = 1800;
        presence.Q.value = 0.8;
        presence.gain.value = 2;
        gain.gain.value = SOCIAL_AUDIO_GAIN;
        compressor.threshold.value = -20;
        compressor.knee.value = 12;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.006;
        compressor.release.value = 0.22;

        source.connect(lowShelf);
        lowShelf.connect(presence);
        presence.connect(gain);
        gain.connect(compressor);
        compressor.connect(context.destination);

        graph = { context, source, lowShelf, presence, gain, compressor };
        socialAudioGraphRef.current = graph;
      }

      if (graph.context.state === "suspended") {
        void graph.context.resume().catch(() => undefined);
      }
    }
  }, []);

  const fadeSocialAudio = useCallback((targetVolume: number) => {
    const audio = socialAudioRef.current;
    if (!audio) return;

    if (socialAudioFadeRef.current !== null) {
      cancelAnimationFrame(socialAudioFadeRef.current);
      socialAudioFadeRef.current = null;
    }

    const startVolume = audio.volume;
    if (Math.abs(targetVolume - startVolume) < 0.001) {
      audio.volume = targetVolume;
      if (targetVolume === 0 && !socialHoverActiveRef.current) {
        audio.pause();
        audio.currentTime = 0;
      }
      return;
    }

    const startTime = performance.now();
    const duration =
      targetVolume > startVolume
        ? SOCIAL_AUDIO_FADE_IN_MS
        : SOCIAL_AUDIO_FADE_OUT_MS;

    const updateVolume = (time: number) => {
      const progress = Math.max(
        0,
        Math.min((time - startTime) / duration, 1),
      );
      audio.volume = startVolume + (targetVolume - startVolume) * progress;

      if (progress < 1) {
        socialAudioFadeRef.current = requestAnimationFrame(updateVolume);
        return;
      }

      socialAudioFadeRef.current = null;
      if (targetVolume === 0 && !socialHoverActiveRef.current) {
        audio.pause();
        audio.currentTime = 0;
      }
    };

    socialAudioFadeRef.current = requestAnimationFrame(updateVolume);
  }, []);

  const handleSocialAudioEnter = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "touch") return;

      socialHoverActiveRef.current = true;
      const audio = socialAudioRef.current;
      if (!audio) return;

      if (socialAudioNeedsResetRef.current) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
        socialAudioNeedsResetRef.current = false;
      }

      if (socialAudioFadeRef.current !== null) {
        cancelAnimationFrame(socialAudioFadeRef.current);
        socialAudioFadeRef.current = null;
      }

      prepareSocialAudio(audio);
      void audio
        .play()
        .then(() => {
          if (socialHoverActiveRef.current) {
            fadeSocialAudio(SOCIAL_AUDIO_VOLUME);
          } else {
            audio.pause();
          }
        })
        .catch(() => setAudioNeedsGesture(true));
    },
    [fadeSocialAudio, prepareSocialAudio],
  );

  const handleSocialAudioLeave = useCallback(() => {
    if (!socialHoverActiveRef.current) return;

    socialHoverActiveRef.current = false;
    socialAudioNeedsResetRef.current = true;
    fadeSocialAudio(0);
  }, [fadeSocialAudio]);

  useEffect(() => {
    const audio = socialAudioRef.current;
    if (!audio) return;

    audio.volume = 0;
    return () => {
      if (socialAudioFadeRef.current !== null) {
        cancelAnimationFrame(socialAudioFadeRef.current);
      }
      audio.pause();
      const graph = socialAudioGraphRef.current;
      if (graph) void graph.context.close();
    };
  }, []);

  useEffect(() => { //mencoba autoplay dan membersihkan audio saat halaman ditinggalkan
    const ambient = ambientAudioRef.current;
    const loading = loadingAudioRef.current;
    if (!ambient || !loading) return;

    ambient.volume = 0.3;
    loading.volume = 0.18;
    let mounted = true;

    const startAudio = async () => {
      try {
        // Panggil keduanya sebelum await agar sama-sama mencoba mulai saat mount.
        const ambientPlayback = ambient.play();
        const loadingPlayback = loading.play().catch(() => undefined);

        await ambientPlayback;
        await loadingPlayback;

        if (mounted) {
          setAudioEnabled(true);
          setAudioNeedsGesture(false);
        }
      } catch {
        if (mounted) setAudioNeedsGesture(true);
      }
    };

    void startAudio();

    return () => {
      mounted = false;
      ambient.pause();
      loading.pause();
    };
  }, []);

  useEffect(() => { //Hentikan dan reset suara loading setelah kedua aset siap. Jika loading masih berlangsung dan suara sudah berhasil dimulai, effect ini juga mencoba memastikan suara loading sedang berputar
    const loading = loadingAudioRef.current;
    if (!loading || !audioEnabled) return;

    if (isLoading) {
      void loading.play().catch(() => undefined);
    } else {
      loading.pause();
      loading.currentTime = 0;
    }
  }, [audioEnabled, isLoading]);

  const enableAudio = async () => { //handler untuk tombol izin suara
    const ambient = ambientAudioRef.current;
    const loading = loadingAudioRef.current;
    if (!ambient) return;

    try {
      const ambientPlayback = ambient.play();
      const loadingPlayback = isLoading
          ? loading?.play().catch(() => undefined)
          : undefined;

      await ambientPlayback;
      await loadingPlayback;
      setAudioEnabled(true);
      setAudioNeedsGesture(false);
    } catch {
      setAudioNeedsGesture(true);
    }
  };

  // ref dan state untuk kontrol kamera dan penyimpanan
  const cameraCaptureRef = useRef<CameraCaptureRef["current"]>(null);
  const socialDockRef = useRef<HTMLElement | null>(null);
  const docsDirectoryRef = useRef<CameraLogDirectoryHandle | null>(null);
  const [cameraSaveStatus, setCameraSaveStatus] = useState("");

  const recordCameraPosition = async () => {
    const pose = cameraCaptureRef.current?.();
    if (!pose) {
      setCameraSaveStatus("Kamera belum siap. Tunggu model selesai dimuat.");
      return;
    }

    const entry = createCameraLogEntry(pose);

    try {
      const directoryPicker = (window as WindowWithDirectoryPicker)
        .showDirectoryPicker;

      if (!directoryPicker) {
        await navigator.clipboard.writeText(entry);
        setCameraSaveStatus(
          "Entri disalin. Tempelkan ke docs/MODEL-CAMERA-POSITIONS.md.",
        );
        return;
      }

      const directory =
        docsDirectoryRef.current ??
        (await directoryPicker({
          id: "model-camera-positions",
          mode: "readwrite",
        }));
      docsDirectoryRef.current = directory;

      const fileHandle = await directory.getFileHandle(
        "MODEL-CAMERA-POSITIONS.md",
        { create: true },
      );
      const existingContent = await (await fileHandle.getFile()).text();
      const separator = existingContent.trim() ? "\n\n" : "";
      const writable = await fileHandle.createWritable();
      await writable.write(
        `${existingContent.trimEnd()}${separator}${entry}\n`,
      );
      await writable.close();
      setCameraSaveStatus(
        "Posisi kamera berhasil ditambahkan ke MODEL-CAMERA-POSITIONS.md.",
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setCameraSaveStatus("Pencatatan dibatalkan.");
        return;
      }

      setCameraSaveStatus(
        "Gagal menyimpan. Periksa izin folder, lalu coba lagi.",
      );
    }
  };

  const stageRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const updateScrollProgress = () => {
      const stage = stageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      const scrollDistance = rect.height - window.innerHeight;

      scrollProgressRef.current =
          scrollDistance <= 0
              ? 0
              : Math.min(1, Math.max(0, -rect.top / scrollDistance));
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress);

    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, []);



  return (
    <main className={styles.page} id="top">
      <SocialLinksDock
        dockRef={socialDockRef}
        onAudioEnter={handleSocialAudioEnter}
        onAudioLeave={handleSocialAudioLeave}
      />
      <audio
          ref={ambientAudioRef}
          aria-hidden="true"
          loop
          preload="auto"
          onCanPlay={() => setAmbientReady(true)}
          onError={() => setAmbientReady(true)}
      >
        <source
            src="/ambients/ambient-loop-opus-full.webm"
            type='audio/webm; codecs="opus"'
        />
        <source src="/ambients/ambient-loop-full.mp3" type="audio/mpeg" />
      </audio>

      <audio ref={socialAudioRef} aria-hidden="true" loop preload="auto">
        <source
          src="/sounds/424287__goredon__ambient_loops_iv_intro_strings.webm"
          type='audio/webm; codecs="opus"'
        />
        <source
          src="/sounds/424287__goredon__ambient_loops_iv_intro_strings.mp3"
          type="audio/mpeg"
        />
      </audio>

      <audio ref={loadingAudioRef} aria-hidden="true" loop preload="auto">
        <source
            src="/sounds/400982__erokia__osy33.webm"
            type='audio/webm; codecs="opus"'
        />
        <source
            src="/sounds/400982__erokia__osy33.mp3"
            type="audio/mpeg"
        />
      </audio>

      <section
        ref={stageRef}
        aria-label="Pratinjau model Terem"
        className={styles.stage}
      >
        <div className={styles.stickyStage}>
          <div className={styles.stageGrid} aria-hidden="true" />
          <SceneErrorBoundary>
            <ModelCanvas
              cameraCaptureRef={cameraCaptureRef}
              cameraControlsEnabled={CAMERA_CONTROLS_ENABLED}
              socialDockRef={socialDockRef}
              scrollProgressRef={scrollProgressRef}
              onModelReady={handleModelReady}
            />
          </SceneErrorBoundary>
          <div className={styles.stageOverlay}>
            <p className={styles.stageIndex}>RedHulk</p>

            <div className={styles.cameraPanel}>
              {audioNeedsGesture && (
                  <button
                      className={styles.cameraRecordButton}
                      onClick={enableAudio}
                      type="button"
                  >
                    Aktifkan suara
                  </button>
              )}
              {CAMERA_CONTROLS_ENABLED && (
                <button
                  className={styles.cameraRecordButton}
                  onClick={recordCameraPosition}
                  type="button"
                >
                  Catat posisi
                </button>
              )}
            </div>


          </div>
        </div>
      </section>


    </main>
  );
}