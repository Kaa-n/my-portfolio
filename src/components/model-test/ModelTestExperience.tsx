"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { CameraCaptureRef, CameraPose } from "./ModelCanvas";
import styles from "./ModelTestExperience.module.css";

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

  return (
    <main className={styles.page} id="top">
      {/*<header className={styles.header}>*/}
      {/*  <Link className={styles.backLink} href="/">*/}
      {/*    <span aria-hidden="true">←</span> Kembali*/}
      {/*  </Link>*/}
      {/*  <p className={styles.eyebrow}>PROTOTIPE</p>*/}
      {/*  <h1>Terem, di ruang dan gerak.</h1>*/}
      {/*  <p className={styles.intro}>*/}
      {/*    Halaman uji .*/}
      {/*  </p>*/}
      {/*  <p className={styles.assetPath}>*/}
      {/*    <span className={styles.statusDot} aria-hidden="true" />*/}
      {/*    <code>/models/terem-v1-pbr.glb</code>*/}
      {/*    <span>·</span>*/}
      {/*    <span>WebGL / Three.js</span>*/}
      {/*  </p>*/}
      {/*</header>*/}

      <section
        aria-label="Pratinjau model Terem dengan kontrol kamera"
        className={styles.stage}
      >
        <div className={styles.stickyStage}>
          <div className={styles.stageGrid} aria-hidden="true" />
          <SceneErrorBoundary>
            <ModelCanvas cameraCaptureRef={cameraCaptureRef} />
          </SceneErrorBoundary>
          <div className={styles.stageOverlay}>
            <p className={styles.stageIndex}>01</p>
            <div className={styles.cameraPanel}>
              <p className={styles.cameraInstructions}>
                Klik kiri + seret: orbit · Ctrl + klik kiri + seret: geser · klik
                kanan + seret: putar arah pandang · roda: maju/mundur linear ·
                pinch: zoom
              </p>
              <button
                className={styles.cameraRecordButton}
                onClick={recordCameraPosition}
                type="button"
              >
                Catat posisi
              </button>

            </div>
            {/*<div className={styles.stageCaption}>*/}
            {/*  <p className={styles.stageEyebrow}>ORBIT &amp; PAN</p>*/}
            {/*  <h2>P.</h2>*/}
            {/*  <p>*/}
            {/*    O.*/}
            {/*  </p>*/}
            {/*</div>*/}
          </div>
        </div>
      </section>

      <section className={styles.checks}>
        <p className={styles.eyebrow}>YANG PERLU DIPERIKSA</p>
        <div className={styles.checkGrid}>
          <article>
            <h2>01 — Siluet & material</h2>
            <p>
              Pastikan seluruh model terlihat, detail tidak terpotong, dan
              material tetap terbaca di area terang maupun bayangan.
            </p>
          </article>
          <article>
            <h2>02 — Kamera & catatan</h2>
            <p>
              Putar dan zoom model, lalu simpan posisi kamera pilihan ke folder
              docs untuk digunakan kembali.
            </p>
          </article>
          <article>
            <h2>03 — Perangkat & fallback</h2>
            <p>
              Coba mouse dan layar sentuh pada ukuran layar berbeda. Konten
              halaman tetap tersedia jika WebGL tidak didukung.
            </p>
          </article>
        </div>
        <Link className={styles.backLink} href="#top">
          Kembali ke atas <span aria-hidden="true">↑</span>
        </Link>
        <p className={styles.credit}>
          Model{" "}
          <a
            href="https://sketchfab.com/3d-models/terem-e215b6fd60ca48ddabaa77373f35176c"
            rel="noreferrer"
            target="_blank"
          >
            TEREM oleh uvnik
          </a>
          {" · "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            rel="noreferrer"
            target="_blank"
          >
            CC BY 4.0
          </a>
        </p>
      </section>
    </main>
  );
}