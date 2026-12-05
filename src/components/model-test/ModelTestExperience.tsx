"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { CameraCaptureRef, CameraPose } from "./ModelCanvas";
import styles from "./ModelTestExperience.module.css";

// Ubah ke true untuk mengaktifkan kontrol kamera.
const CAMERA_CONTROLS_ENABLED = false;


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
  const cameraCaptureRef = useRef<CameraCaptureRef["current"]>(null);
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
              scrollProgressRef={scrollProgressRef}
            />
          </SceneErrorBoundary>
          <div className={styles.stageOverlay}>
            <p className={styles.stageIndex}>RedHulk</p>

            <div className={styles.cameraPanel}>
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