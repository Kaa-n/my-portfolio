"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { CameraCaptureRef } from "../model-test/ModelCanvas";
import SocialLinksDock from "../model-test/SocialLinksDock";
import styles from "./PortfolioExperience.module.css";

// Design Read: personal portfolio for engineering recruiters, in the Orchestrated Udayana editorial language, dial ENERGY 3 / RHYTHM 3 / MOTION 3.
// The obsidian, bone, and vermilion palette follows the supplied identity; the named fonts separate display, reading, and metadata roles.
// The navy scene ground preserves the existing TEREM render, while opaque text surfaces maintain contrast over it.
// The camera-only stage lets scroll finish moving the scene before content begins.
// Desktop reserves a side rail for the dock; narrow screens move it to the bottom.
// Hairline dividers and tonal surfaces keep project notes readable without floating cards or decorative imagery.
// Wide spacing separates the identity statement from the denser project ledger, then contracts for mobile reading.
// Labeled preview panels fill the design-system thumbnail slot without inventing project screenshots.
// Pill actions contrast with the 4px editorial surfaces as a tactile interaction cue.
// Repeated slashes in section indices provide the identity motif.
// Control outlines are brighter than editorial dividers to meet the non-text contrast threshold.
// The project modal uses the documented flow as context, while each note preserves its source status and limitations.
// R-37 override: the user chose to omit the capsule badge shown above the headline in ui-ver-1.html.

type Project = {
  id: string;
  index: string;
  title: string;
  category: string;
  summary: string;
  sections: { title: string; body: string }[];
  technologies: string[];
  repository: string;
  repositoryPrivate?: boolean;
  note?: string;
};

const projects: Project[] = [
  {
    id: "ngelapak",
    index: "01",
    title: "Ngelapak",
    category: "Campus marketplace",
    summary:
      "A marketplace for finding and booking temporary business stalls around Universitas Udayana.",
    repository: "https://github.com/Kaa-n/Ngelapak",
    sections: [
      {
        title: "Finding a stall",
        body: "The public catalog brings location, facilities, price, availability, and rental rules together before a renter chooses a spot.",
      },
      {
        title: "From request to review",
        body: "The reservation flow checks dates and booking rules before payment. Admin tools cover stall management, payment review, cancellations, and refunds.",
      },
    ],
    technologies: ["Next.js", "TypeScript", "Supabase", "Midtrans", "Leaflet"],
    note:
      "The project notes describe an application and prototype. They do not confirm live campus operations or production transactions.",
  },
  {
    id: "my-creative-hub",
    index: "02",
    title: "My Creative Hub",
    category: "Creator platform",
    summary:
      "A creator site with a visual portfolio, commission orders, and a separate writing app.",
    repository: "https://github.com/Kaa-n/my-creative-hub",
    repositoryPrivate: true,
    sections: [
      {
        title: "Separate modules",
        body: "The monorepo contains a portfolio site, a writing app, shared authentication, and serverless order functions. Each module has its own build and deployment boundary.",
      },
      {
        title: "Commission flow",
        body: "The documented experience covers service terms, a multi-step brief, order status, and an admin approval area.",
      },
    ],
    technologies: ["React", "Vite", "Supabase", "Netlify Functions", "Notion"],
    note:
      "Readiness varies by module. Commission and writing are marked as in development or preview, while Feed is disabled for public access in the documented feature configuration.",
  },
  {
    id: "anfis-food-delivery",
    index: "03",
    title: "ANFIS Food Delivery Time Estimator",
    category: "Applied machine learning",
    summary:
      "A Streamlit project for exploring delivery-time estimates with an Adaptive Neuro-Fuzzy Inference System.",
    repository: "https://github.com/Kaa-n/anfis-food-delivery",
    sections: [
      {
        title: "Inputs and model",
        body: "The model uses distance, preparation time, courier experience, traffic, and weather to estimate delivery duration. Its five-layer inference flow can be inspected in the app.",
      },
      {
        title: "Experiments",
        body: "The interface covers dataset preparation, training, membership functions, manual scenarios, and evaluation on held-out data.",
      },
    ],
    technologies: ["Python", "Streamlit", "NumPy", "pandas", "scikit-learn"],
    note:
      "This is a learning and experimentation prototype, not a live delivery predictor. Reported evaluation figures need methodological review before publication.",
  },
  {
    id: "hotelins",
    index: "04",
    title: "HOTELINS",
    category: "Review analytics",
    summary:
      "A single-hotel review application with asynchronous, aspect-based sentiment analysis for Indonesian text.",
    repository: "https://github.com/gunammr/hotelins",
    sections: [
      {
        title: "Review to analysis",
        body: "A public form accepts a rating and written review. A separate worker processes analysis jobs, so model inference does not run in the submission request.",
      },
      {
        title: "Staff view",
        body: "The dashboard organizes review and sentiment data by aspects such as location, cleanliness, service, rooms, price, food, and supporting facilities.",
      },
    ],
    technologies: ["Python", "Django", "PostgreSQL", "IndoBERT", "Chart.js"],
    note:
      "The project notes say deployment and user-acceptance evidence still need confirmation. Seed reviews are fictional demo data, not guest feedback.",
  },
];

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

const ModelCanvas = dynamic(() => import("../model-test/ModelCanvas"), {
  ssr: false,
  loading: () => null,
});

type SceneErrorBoundaryProps = {
  children: ReactNode;
  onError: () => void;
};

type SceneErrorBoundaryState = {
  hasError: boolean;
};

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;

    return this.props.children;
  }
}

export default function PortfolioExperience() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [sceneStatus, setSceneStatus] = useState<
    "loading" | "ready" | "unavailable" | "error"
  >("loading");
  const cameraStageRef = useRef<HTMLDivElement | null>(null);
  const cameraProgressRef = useRef(0);
  const cameraCaptureRef = useRef<CameraCaptureRef["current"]>(null);
  const socialDockRef = useRef<HTMLElement | null>(null);
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);
  const socialAudioRef = useRef<HTMLAudioElement | null>(null);
  const socialAudioFadeRef = useRef<number | null>(null);
  const socialHoverActiveRef = useRef(false);
  const socialAudioGraphRef = useRef<SocialAudioGraph | null>(null);
  const projectDialogRef = useRef<HTMLDialogElement | null>(null);

  const handleModelReady = useCallback(() => setSceneStatus("ready"), []);
  const handleModelUnavailable = useCallback(
    () => setSceneStatus("unavailable"),
    [],
  );
  const handleSceneError = useCallback(() => setSceneStatus("error"), []);
  const reloadScene = useCallback(() => window.location.reload(), []);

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
        .catch(() => undefined);
    },
    [fadeSocialAudio, prepareSocialAudio],
  );

  const handleSocialAudioLeave = useCallback(() => {
    if (!socialHoverActiveRef.current) return;

    socialHoverActiveRef.current = false;
    fadeSocialAudio(0);
  }, [fadeSocialAudio]);

  const toggleAmbientAudio = useCallback(() => {
    const audio = ambientAudioRef.current;
    if (!audio) return;

    if (audioEnabled) {
      audio.pause();
      setAudioEnabled(false);
      return;
    }

    audio.volume = 0.3;
    void audio
      .play()
      .then(() => setAudioEnabled(true))
      .catch(() => setAudioEnabled(false));
  }, [audioEnabled]);

  const updateCameraProgress = useCallback(() => {
    const stage = cameraStageRef.current;
    if (!stage) return;

    const stageBounds = stage.getBoundingClientRect();
    const scrollDistance = stageBounds.height;
    const progress =
      scrollDistance <= 0
        ? 0
        : Math.min(1, Math.max(0, -stageBounds.top / scrollDistance));

    cameraProgressRef.current = progress;
  }, []);

  useEffect(() => {
    updateCameraProgress();
    window.addEventListener("scroll", updateCameraProgress, { passive: true });
    window.addEventListener("resize", updateCameraProgress);

    return () => {
      window.removeEventListener("scroll", updateCameraProgress);
      window.removeEventListener("resize", updateCameraProgress);
    };
  }, [updateCameraProgress]);

  useEffect(() => {
    const audio = ambientAudioRef.current;
    if (!audio) return;

    audio.volume = 0.3;
    return () => audio.pause();
  }, []);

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

  useEffect(() => {
    const dialog = projectDialogRef.current;
    if (activeProject && dialog && !dialog.open) dialog.showModal();
  }, [activeProject]);

  const closeProject = useCallback(() => {
    const dialog = projectDialogRef.current;
    if (dialog?.open) dialog.close();
    setActiveProject(null);
  }, []);

  return (
    <div className={styles.page} id="top">
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>

      <div className={styles.modelBackground}>
        <SceneErrorBoundary onError={handleSceneError}>
          <ModelCanvas
            cameraCaptureRef={cameraCaptureRef}
            cameraControlsEnabled={false}
            decorative
            language="en"
            motionPaused={false}
            onModelReady={handleModelReady}
            onModelUnavailable={handleModelUnavailable}
            scrollProgressRef={cameraProgressRef}
            socialDockRef={socialDockRef}
          />
        </SceneErrorBoundary>
      </div>

      <audio ref={ambientAudioRef} aria-hidden="true" loop preload="auto">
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

      {sceneStatus === "error" && (
        <div className={styles.sceneNotice} role="alert">
          <p>The 3D scene could not load. Project content remains available.</p>
          <button
            className={styles.sceneRetry}
            onClick={reloadScene}
            type="button"
          >
            Reload scene
          </button>
        </div>
      )}

      {sceneStatus === "unavailable" && (
        <div className={styles.sceneNotice} role="status">
          <p>
            WebGL 2 is unavailable. Project content remains available without
            the 3D scene.
          </p>
        </div>
      )}

      {sceneStatus === "loading" && (
        <p className={styles.sceneStatus} role="status">
          Loading the 3D scene…
        </p>
      )}

      <p className={styles.siteName}>Portfolio</p>

      <button
        aria-label={audioEnabled ? "Turn audio off" : "Turn audio on"}
        aria-pressed={audioEnabled}
        className={styles.audioToggle}
        onClick={toggleAmbientAudio}
        type="button"
      >
        <span
          aria-hidden="true"
          className={`${styles.audioIndicator} ${audioEnabled ? styles.audioIndicatorActive : ""}`}
        >
          <span className={styles.audioBar} />
          <span className={styles.audioBar} />
          <span className={styles.audioBar} />
        </span>
        Audio
      </button>

      <header className={styles.dockHeader}>
        <SocialLinksDock
          dockRef={socialDockRef}
          navigationLinks={[
            { label: "About", href: "#about" },
            { label: "Projects", href: "#projects" },
          ]}
          onAudioEnter={handleSocialAudioEnter}
          onAudioLeave={handleSocialAudioLeave}
          variant="portfolio"
        />
      </header>

      <div
        aria-hidden="true"
        className={styles.cameraJourney}
        ref={cameraStageRef}
      >
        <div className={styles.stickyHero} />
      </div>

      <main className={styles.content} id="main-content">
        <section
          aria-labelledby="about-title"
          className={styles.aboutSection}
          id="about"
        >
          <div className={styles.aboutLayout}>
            <p className={styles.sectionIndex}>01 / Identity</p>
            <div className={styles.aboutCopy}>
              <h1 id="about-title">
                An Informatics student at Universitas Udayana.
              </h1>
              <p>
                These project notes span a campus marketplace, a creator
                platform, a delivery-time estimator, and hotel review analytics.
                Each one connects an interface to the data and rules behind it.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="projects-title"
          className={styles.projectsSection}
          id="projects"
        >
          <div className={styles.projectsIntro}>
            <p className={styles.sectionIndex}>02 / Selected work</p>
            <h2 id="projects-title">Project notes</h2>
            <p>
              Open a case study for the flow and technical limits recorded in
              the project notes.
            </p>
          </div>

          <div className={styles.projectList}>
            {projects.length === 0 ? (
              <p className={styles.emptyState}>
                Project notes are being prepared.
              </p>
            ) : (
              projects.map((project) => (
                <article className={styles.projectRow} key={project.id}>
                  <span className={styles.projectIndex}>{project.index}</span>
                  <div className={styles.projectCopy}>
                    <p className={styles.projectCategory}>{project.category}</p>
                    <h3>{project.title}</h3>
                    <p className={styles.projectSummary}>{project.summary}</p>
                  </div>
                  <div className={styles.projectPreview}>
                    <Image
                      alt={`Dummy preview image for ${project.title}`}
                      className={styles.projectPreviewImage}
                      height={540}
                      src="/projects/project-preview.svg"
                      width={960}
                    />
                  </div>
                  <div className={styles.projectActions}>
                    <button
                      aria-controls="project-dialog"
                      aria-haspopup="dialog"
                      aria-label={`Read the ${project.title} case study`}
                      className={styles.projectOpenButton}
                      onClick={() => setActiveProject(project)}
                      type="button"
                    >
                      Read Detail
                    </button>
                    <div className={styles.projectRepoAction}>
                      <a
                        aria-label={`Open ${project.title} repository on GitHub`}
                        className={styles.projectOpenButton}
                        href={project.repository}
                        rel="noreferrer"
                        target="_blank"
                      >
                        See Repo
                      </a>
                      {project.repositoryPrivate && (
                        <span className={styles.privateRepoNote}>
                          Private repo
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>

      <footer className={styles.siteFooter} id="footer">
        <div className={styles.footerContent}>
          <p className={styles.footerNote}>
            Project readiness varies. Each case study keeps its documented
            limits in view.
          </p>
          <div className={styles.modelCredit}>
            <p>
              3D model: <a href="https://sketchfab.com/3d-models/terem-e215b6fd60ca48ddabaa77373f35176c">TEREM by uvnik</a>,
              licensed under{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
              .
            </p>
          </div>
          <a className={styles.backToTop} href="#top">
            Back to top
          </a>
        </div>
      </footer>

      <dialog
        aria-labelledby="project-dialog-title"
        className={styles.projectDialog}
        id="project-dialog"
        onCancel={() => setActiveProject(null)}
        onClose={() => setActiveProject(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeProject();
        }}
        ref={projectDialogRef}
      >
        {activeProject && (
          <div className={styles.dialogContent}>
            <div className={styles.dialogHeader}>
              <div>
                <p className={styles.projectCategory}>
                  {activeProject.category}
                </p>
                <h2 id="project-dialog-title">{activeProject.title}</h2>
              </div>
              <button
                className={styles.dialogClose}
                onClick={closeProject}
                type="button"
              >
                Close
              </button>
            </div>

            <p className={styles.dialogSummary}>{activeProject.summary}</p>

            <div className={styles.dialogSections}>
              {activeProject.sections.map((section) => (
                <section key={section.title}>
                  <h3>{section.title}</h3>
                  <p>{section.body}</p>
                </section>
              ))}
            </div>

            <section className={styles.technologySection}>
              <h3>Technologies documented</h3>
              <p>{activeProject.technologies.join(" · ")}</p>
            </section>

            {activeProject.note && (
              <aside className={styles.projectNote}>
                <h3>Project note</h3>
                <p>{activeProject.note}</p>
              </aside>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}