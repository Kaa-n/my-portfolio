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
// Use supplied project screenshots when available and a shared fallback otherwise.
// Pill actions contrast with the 4px editorial surfaces as a tactile interaction cue.
// Repeated slashes in section indices provide the identity motif.
// Control outlines are brighter than editorial dividers to meet the non-text contrast threshold.
// The project modal presents each project's documented features, workflows, and technologies.
// R-37 override: the user chose to omit the capsule badge shown above the headline in ui-ver-1.html.

type Project = {
  id: string;
  index: string;
  title: string;
  category: string;
  summary: string;
  sections?: { title: string; body: string }[];
  technologies?: string[];
  technologyGroups?: { area: string; items: string[] }[];
  images: { src: string; alt: string }[];
  repository: string;
  demo?: string;
  repositoryPrivate?: boolean;
  caseStudy?: ProjectCaseStudy;
};

type ProjectCaseStudy = {
  context: string;
  approach: string;
  introHeading: string;
  audienceHeading: string;
  audienceNote?: string;
  workflowHeading: string;
  audiences: { role: string; need: string }[];
  workflows: { title: string; body: string }[];
  focusSection: {
    label: string;
    title: string;
    items: { label: string; value: string; detail: string }[];
  };
  evaluation: {
    heading: string;
    score: string;
    scoreLabel: string;
    scoreDetail: string;
    findings: { value: string; label: string; detail: string }[];
    scope: string;
  };
};

const fallbackProjectImage = {
  src: "/projects/project-preview.svg",
  alt: "Fallback illustration; no project screenshot was supplied.",
};

const projects: Project[] = [
  {
    id: "ngelapak",
    index: "01",
    title: "Ngelapak",
    category: "Campus marketplace",
    summary:
      "A campus stall platform shaped through user-centered design for Universitas Udayana's Bukit Jimbaran and Sudirman campuses.",
    images: [
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20185543.png",
        alt: "Ngelapak marketplace catalog with stall search and location filters.",
      },
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20185532.png",
        alt: "Ngelapak renter guide and public permit verification form.",
      },
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20185714.png",
        alt: "Ngelapak renter order list with booking progress and payment status.",
      },
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20185913.png",
        alt: "Ngelapak administrator dashboard with revenue and occupancy summaries.",
      },
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20185927.png",
        alt: "Ngelapak administrator form for stall location, map coordinates, and facilities.",
      },
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20191141.png",
        alt: "Ngelapak stall detail with operational schedule and rental dates.",
      },
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20191353.png",
        alt: "Ngelapak campus map showing spatial stall locations and date-based availability.",
      },
      {
        src: "/projects/images/ngelapak/Screenshot%202026-12-12%20191451.png",
        alt: "Ngelapak Midtrans checkout with QRIS payment and booking countdown.",
      },
    ],
    repository: "https://github.com/Kaa-n/Ngelapak",
    demo: "https://gelapak-beige.vercel.app",
    technologyGroups: [
      {
        area: "Web application",
        items: ["Next.js 16.4.3", "React 19.3.0", "TypeScript 5"],
      },
      {
        area: "Interface and forms",
        items: [
          "Tailwind CSS v4",
          "shadcn/ui",
          "Lucide",
          "Material Symbols",
          "React Hook Form",
          "Zod",
          "date-fns",
        ],
      },
      {
        area: "Maps",
        items: ["Leaflet 1.9.4", "React-Leaflet 5.0.0", "OpenStreetMap"],
      },
      {
        area: "Backend and payments",
        items: [
          "Supabase (PostgreSQL, Auth, RLS, RPC)",
          "Midtrans Snap (sandbox and production)",
        ],
      },
      {
        area: "Documents and tests",
        items: ["pdf-lib", "qrcode", "Node.js test runner"],
      },
    ],
    caseStudy: {
      context:
        "Ngelapak maps, rents, and verifies business stalls across four zones at Universitas Udayana's Bukit Jimbaran and Sudirman campuses. It brings public stall discovery, the rental process, and permit checks into one service.",
      approach:
        "The team followed the five stages of ISO 9241-210 user-centered design and mapped decisions through Garrett's five UX layers. Eleven user requirements informed the navigation, wireframes, rental policies, implementation, and evaluation.",
      introHeading: "Designed around campus stall rentals",
      audienceHeading: "Who the service is for",
      audienceNote:
        "The report describes these role-based proto-personas as design inputs, not interview-confirmed profiles.",
      workflowHeading: "From stall search to permit check",
      audiences: [
        {
          role: "Public visitors",
          need: "Browse stalls and check a permit ticket without creating an account.",
        },
        {
          role: "Student entrepreneurs",
          need: "Find an affordable stall with dates that fit around a campus schedule.",
        },
        {
          role: "Small-business renters",
          need: "Compare stall facilities, rental dates, and written terms before booking.",
        },
        {
          role: "Asset managers",
          need: "Manage stall inventory, rental terms, payments, cancellations, and refunds.",
        },
        {
          role: "Field officers",
          need: "Scan a QR ticket and confirm the permit, renter, stall, and validity on site.",
        },
      ],
      workflows: [
        {
          title: "Explore stalls across campus",
          body: "The public catalog filters by area, zone, facilities, stall size, and rental dates. Listings show location, daily price, availability, operating hours, ratings, and reviews. A Leaflet map marks stalls that are operating, available, or under maintenance.",
        },
        {
          title: "Choose dates with clear rental rules",
          body: "A two-step booking flow collects rental dates and business details, then shows an order summary and the terms before payment. The calendar blocks conflicting dates and explains why they cannot be selected, including the preparation and cleaning periods.",
        },
        {
          title: "Pay and track the order",
          body: "Renters can pay through Midtrans Snap using QRIS, virtual accounts, or GoPay. In Supabase mode, the order is marked paid only after the Midtrans notification is verified. Demo mode includes a payment simulator for trying the flow without a real card or QR payment.",
        },
        {
          title: "Download documents and verify permits",
          body: "After payment, renters can download a generated receipt and SPPLA. A QR ticket opens a public verification page without login, showing the permit status, renter, stall, and validity needed by field officers.",
        },
        {
          title: "Manage the rental operation",
          body: "The admin panel covers stall and map-location management, rental terms, payment history, verification queues, cancellations, refunds, and dashboard summaries. Supabase and browser-based demo modes share the same rental policy so their date rules stay aligned.",
        },
        {
          title: "Describe a business and review a rental",
          body: "Renters can add a product description to a stall listing, then leave a review after completing a rental. These optional details help future renters learn more about the offer before booking.",
        },
      ],
      focusSection: {
        label: "04 / Rental policy",
        title: "Rules that shape availability",
        items: [
          {
            label: "Earliest rental start",
            value: "Two days ahead, at 08:00 WITA",
            detail: "Leaves time for the manager to prepare the stall.",
          },
          {
            label: "Cleaning buffer",
            value: "Three days after a rental ends",
            detail: "Keeps the stall unavailable while it is prepared for the next renter.",
          },
          {
            label: "Payment window",
            value: "60 minutes",
            detail: "An unpaid booking does not hold a stall indefinitely.",
          },
          {
            label: "Cancellation deadline",
            value: "The earlier of 24 hours after payment or 24 hours before the rental starts",
            detail: "Gives renters time to reconsider while leaving the manager time to reopen dates.",
          },
          {
            label: "Date handling",
            value: "Asia/Makassar (WITA, UTC+8)",
            detail: "Keeps booking dates and deadlines consistent across devices.",
          },
        ],
      },
      evaluation: {
        heading: "What the tests found",
        score: "74.5",
        scoreLabel: "Average SUS score out of 100",
        scoreDetail:
          "From 25 prototype respondents. The score was graded B / Good and exceeded the report's reference score of 68.",
        findings: [
          {
            value: "6 / 6",
            label: "Automated scenarios passed",
            detail:
              "These ran in demo mode; Supabase flows and the Midtrans webhook were not covered.",
          },
          {
            value: "8",
            label: "Heuristic findings",
            detail:
              "All were rated 1 or 2 for severity, with no major usability issue recorded.",
          },
          {
            value: "64.0",
            label: "Learnability subscale",
            detail:
              "The lowest SUS dimension, pointing to onboarding as the clearest area to improve.",
          },
          {
            value: "88%",
            label: "Would be very disappointed if unavailable",
            detail:
              "Reported by respondents after exploring the prototype.",
          },
        ],
        scope:
          "The user study measured impressions after exploring a prototype, not task completion or time. Asset managers and field officers were not represented as separate participant groups.",
      },
    },
  },
  {
    id: "my-creative-hub",
    index: "02",
    title: "My Creative Hub",
    category: "Creator platform",
    summary:
      "A creator platform combining an artist portfolio, commission management, and a dedicated writing space.",
    images: [
      {
        src: "/projects/images/my-creative-hub/Screenshot%202026-12-19%20150349.png",
        alt: "My Creative Hub artist profile and visual gallery page.",
      },
      {
        src: "/projects/images/my-creative-hub/Screenshot%202026-12-19%20150410.png",
        alt: "My Creative Hub commission listings and availability view.",
      },
      {
        src: "/projects/images/my-creative-hub/Screenshot%202026-12-19%20150515.png",
        alt: "My Creative Hub writing area with book and chapter information.",
      },
      {
        src: "/projects/images/my-creative-hub/Screenshot%202026-12-19%20150531.png",
        alt: "Additional My Creative Hub project screen.",
      },
      {
        src: "/projects/images/my-creative-hub/Screenshot%202026-12-19%20150548.png",
        alt: "Additional My Creative Hub project screen.",
      },
    ],
    repository: "https://github.com/Kaa-n/my-creative-hub",
    demo: "https://bit.ly/myowndomain",
    repositoryPrivate: true,
    sections: [
      {
        title: "Artist profile and gallery",
        body: "An artist profile introduces the creator and announcements, with a categorized gallery for browsing work and a dedicated section for commission services.",
      },
      {
        title: "Commission request and order tracking",
        body: "Visitors review service terms and submit a multi-step brief. The order workflow includes commission availability, queue and order tracking, payment, reviews, and administrator approval.",
      },
      {
        title: "A separate writing space",
        body: "The writing app organizes books and chapters alongside side stories, character profiles, and world-building references.",
      },
      {
        title: "Module boundaries and shared services",
        body: "The monorepo contains the portfolio site, writing app, shared authentication, and serverless order functions. Each module has its own build and deployment boundary, with Supabase providing shared backend services.",
      },
    ],
    technologies: ["React", "Vite", "Supabase", "Netlify Functions", "Notion"],
  },
  {
    id: "anfis-food-delivery",
    index: "03",
    title: "ANFIS Food Delivery Time Estimator",
    category: "Applied machine learning",
    summary:
      "A Streamlit learning application for estimating food-delivery duration with an Adaptive Neuro-Fuzzy Inference System (ANFIS), from dataset preparation and training through a traceable five-layer prediction.",
    images: [fallbackProjectImage],
    repository: "https://github.com/Kaa-n/anfis-food-delivery",
    technologyGroups: [
      {
        area: "Application",
        items: ["Python 3.11", "Streamlit 1.67.0", "Docker"],
      },
      {
        area: "Data and modelling",
        items: ["NumPy", "pandas", "scikit-learn", "Matplotlib"],
      },
    ],
    caseStudy: {
      context:
        "This Streamlit prototype estimates food-delivery time from order and operating conditions. It uses distance, preparation time, courier experience, traffic, and weather to predict delivery duration.",
      approach:
        "The team built a five-layer Takagi-Sugeno ANFIS. Gaussian membership functions form 32 rules, while hybrid learning combines Ridge least-squares estimation for rule consequents with gradient descent for premise parameters.",
      introHeading: "A traceable estimate from order conditions",
      audienceHeading: "Who uses the application",
      workflowHeading: "From dataset setup to a checked estimate",
      audiences: [
        {
          role: "People checking a delivery estimate",
          need: "Enter order conditions or generate a repeatable scenario, then read the estimated arrival time in minutes.",
        },
        {
          role: "Researchers and developers",
          need: "Train the model, inspect each inference layer, and review its performance on held-out data.",
        },
      ],
      workflows: [
        {
          title: "Generate or enter an order scenario",
          body: "The home tab can generate repeatable operating conditions from a date-and-time seed, or accept manual values for all five inputs. The model returns an arrival-time estimate in minutes.",
        },
        {
          title: "Prepare the dataset",
          body: "The dataset tab loads or accepts a CSV, removes rows with missing values, ordinally encodes traffic and weather, splits data 80:20, and applies Min-Max scaling.",
        },
        {
          title: "Train and inspect the model",
          body: "The training tab exposes epoch, learning-rate, and Ridge regularization settings, then plots training RMSE and Gaussian membership curves. The simulation tab displays the values from all five layers for each of the 32 rules.",
        },
        {
          title: "Evaluate and review model parameters",
          body: "The evaluation tab reports RMSE, MAE, and R² on test data with actual-versus-predicted plots and an error table. The information tab lists trained premise parameters and the Sugeno rule matrix.",
        },
      ],
      focusSection: {
        label: "04 / Model design",
        title: "A compact rule system with visible intermediate values",
        items: [
          {
            label: "Dataset",
            value: "1,000 raw rows, 911 after cleaning",
            detail: "The report records 89 rows removed for missing values, then an 80:20 split of 728 training and 183 test rows.",
          },
          {
            label: "Inputs",
            value: "Distance, preparation time, courier experience, traffic, and weather",
            detail: "Time of day and vehicle type are listed in the source dataset but are outside this model's inputs.",
          },
          {
            label: "Inference structure",
            value: "5 inputs, 10 Gaussian membership functions, 32 rules",
            detail: "Each input has Low and High membership functions; the first-order Sugeno rules produce the delivery-time estimate.",
          },
          {
            label: "Selected training setup",
            value: "10 epochs, η = 0.001, λ = 0.1",
            detail: "Selected from 48 settings using five-fold cross-validation on the training data.",
          },
        ],
      },
      evaluation: {
        heading: "How the hold-out test performed",
        score: "8.93",
        scoreLabel: "RMSE in minutes on the test split",
        scoreDetail:
          "The final evaluation used 183 held-out orders. The validation process selected the model, then the report evaluated it once on this separate split.",
        findings: [
          {
            value: "6.46 min",
            label: "Mean absolute error",
            detail: "Average absolute difference between predicted and actual delivery times.",
          },
          {
            value: "0.8256",
            label: "R² on the test split",
            detail: "The report notes that this single split may be easier to predict than the cross-validation folds.",
          },
          {
            value: "20.86 min",
            label: "One large example error",
            detail: "In test sample 6, the actual time was 114 minutes and the prediction was 93.14 minutes; this is an example, not an overall metric.",
          },
        ],
        scope:
          "The final metrics use one 80:20 hold-out split. Weather is encoded as an ordinal value, and the live-style scenario is generated from a seed rather than real-time traffic or weather data.",
      },
    },
  },
  {
    id: "hotelins",
    index: "04",
    title: "HOTELINS",
    category: "Review analytics",
    summary:
      "A web application for collecting Indonesian hotel reviews and analyzing sentiment, complaints, and seven service aspects.",
    images: [fallbackProjectImage],
    repository: "https://github.com/gunammr/hotelins",
    technologyGroups: [
      {
        area: "Web application",
        items: ["Python", "Django", "PostgreSQL", "Docker Compose"],
      },
      {
        area: "Analysis and reporting",
        items: ["TF-IDF", "Logistic Regression", "IndoBERT", "Chart.js"],
      },
    ],
    caseStudy: {
      context:
        "HOTELINS collects Indonesian hotel reviews and breaks each review into sentiment for seven service aspects. The dashboard pairs aggregate results with individual reviews so hotel staff can inspect what guests praise or report as a problem.",
      approach:
        "The report compares TF-IDF with Logistic Regression against fine-tuned IndoBERT. A background worker processes submitted reviews asynchronously, and each model assigns a four-class label to each aspect: positive, negative, neutral, or not mentioned.",
      introHeading: "Hotel feedback organized by service aspect",
      audienceHeading: "Who uses the system",
      workflowHeading: "From a guest review to staff analysis",
      audiences: [
        {
          role: "Hotel guests",
          need: "Browse hotel information and published reviews, then share a rating and written feedback in Indonesian.",
        },
        {
          role: "Hotel staff",
          need: "Manage incoming reviews and imports, then inspect sentiment, aspect, and complaint summaries alongside individual reviews.",
        },
      ],
      workflows: [
        {
          title: "Read or submit a hotel review",
          body: "Visitors can browse the hotel profile, room types, and published reviews, then submit a rating and written feedback in Indonesian.",
        },
        {
          title: "Analyze reviews in a background worker",
          body: "The web application queues submissions for asynchronous processing. The selected model predicts positive, negative, neutral, or not-mentioned sentiment across location, cleanliness, service, rooms, price, food, and supporting facilities.",
        },
        {
          title: "Inspect trends and source reviews",
          body: "Authenticated staff can manage review imports and use dashboard charts to examine sentiment, aspect, and complaint summaries. Individual reviews remain available beside the aggregate results.",
        },
        {
          title: "Compare candidate models",
          body: "The project report evaluates TF-IDF with Logistic Regression and fine-tuned IndoBERT on the same review split, using macro-F1 across the seven aspects and separate CPU latency checks.",
        },
      ],
      focusSection: {
        label: "04 / Data and model scope",
        title: "Seven aspects, four sentiment states",
        items: [
          {
            label: "Aspect coverage",
            value: "Location, cleanliness, service, rooms, price, food, and supporting facilities",
            detail: "The report treats each review-aspect pair as a separate prediction.",
          },
          {
            label: "Label set",
            value: "Positive, negative, neutral, or not mentioned",
            detail: "Not mentioned is distinct from a neutral opinion, so an unreviewed aspect is not counted as neutral.",
          },
          {
            label: "Training set",
            value: "2,478 machine-labelled reviews",
            detail: "These silver labels were not human-verified, according to the report.",
          },
          {
            label: "Gold evaluation sets",
            value: "100 validation reviews and 400 test reviews",
            detail: "The validation set was used for model selection; the test set was reserved for final evaluation.",
          },
        ],
      },
      evaluation: {
        heading: "What the model comparison found",
        score: "0.5934",
        scoreLabel: "Mean macro-F1 for IndoBERT on 400 test reviews",
        scoreDetail:
          "TF-IDF with Logistic Regression scored 0.5655 on the same test split. IndoBERT led on four of the seven aspects.",
        findings: [
          {
            value: "0.6038",
            label: "Validation macro-F1",
            detail: "IndoBERT scored 0.5417 for Logistic Regression on the 100-review model-selection set.",
          },
          {
            value: "50.775 s",
            label: "Processing 1,000 reviews",
            detail: "This end-to-end result exceeded the report's three-second target.",
          },
          {
            value: "Review-level check",
            label: "Cleanliness complaints can be missed",
            detail: "The report highlights negative cleanliness reviews that IndoBERT classified as not mentioning cleanliness.",
          },
        ],
        scope:
          "The training labels are machine-generated and unverified, while human-verified data is limited to model selection and testing. The report also notes that user acceptance testing and seven-day availability results were unavailable.",
      },
    },
  },
];

// The shared case-study order lets readers compare a project's context, users, workflows, evidence, and measured results.
// Each focus section follows the project source, so rental terms, model design, or dataset scope appears only where documented.
// The evaluation score remains the focal point, while the findings and scope keep its limits visible.
function ProjectCaseStudyDetails({ caseStudy }: { caseStudy: ProjectCaseStudy }) {
  return (
    <div className={styles.caseStudy}>
      <section className={styles.caseStudyIntro}>
        <div>
          <p className={styles.sectionIndex}>01 / Project context</p>
          <h3>{caseStudy.introHeading}</h3>
        </div>
        <div className={styles.caseStudyIntroCopy}>
          <p>{caseStudy.context}</p>
          <p>{caseStudy.approach}</p>
        </div>
      </section>

      <section className={styles.caseStudyAudienceSection}>
        <div className={styles.caseStudySectionHeading}>
          <p className={styles.sectionIndex}>02 / People</p>
          <h3>{caseStudy.audienceHeading}</h3>
        </div>
        {caseStudy.audienceNote && (
          <p className={styles.caseStudyNote}>{caseStudy.audienceNote}</p>
        )}
        <div className={styles.caseStudyAudienceGrid}>
          {caseStudy.audiences.map((audience) => (
            <article className={styles.caseStudyAudience} key={audience.role}>
              <h4>{audience.role}</h4>
              <p>{audience.need}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.caseStudyWorkflowSection}>
        <div className={styles.caseStudySectionHeading}>
          <p className={styles.sectionIndex}>03 / Product flows</p>
          <h3>{caseStudy.workflowHeading}</h3>
        </div>
        <div className={styles.caseStudyWorkflowList}>
          {caseStudy.workflows.map((workflow) => (
            <article className={styles.caseStudyWorkflow} key={workflow.title}>
              <h4>{workflow.title}</h4>
              <p>{workflow.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.caseStudyFocusSection}>
        <div className={styles.caseStudySectionHeading}>
          <p className={styles.sectionIndex}>{caseStudy.focusSection.label}</p>
          <h3>{caseStudy.focusSection.title}</h3>
        </div>
        <dl className={styles.caseStudyFacts}>
          {caseStudy.focusSection.items.map((item) => (
            <div className={styles.caseStudyFact} key={item.label}>
              <dt>{item.label}</dt>
              <dd>
                <strong>{item.value}</strong>
                <span>{item.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.caseStudyEvaluation}>
        <div className={styles.caseStudyEvaluationLead}>
          <p className={styles.sectionIndex}>05 / Evaluation</p>
          <h3>{caseStudy.evaluation.heading}</h3>
          <p className={styles.caseStudyScore}>{caseStudy.evaluation.score}</p>
          <p className={styles.caseStudyScoreLabel}>
            {caseStudy.evaluation.scoreLabel}
          </p>
          <p className={styles.caseStudyScoreDetail}>
            {caseStudy.evaluation.scoreDetail}
          </p>
        </div>
        <div className={styles.caseStudyEvaluationFindings}>
          {caseStudy.evaluation.findings.map((finding) => (
            <article className={styles.caseStudyFinding} key={finding.label}>
              <p className={styles.caseStudyFindingValue}>{finding.value}</p>
              <div>
                <h4>{finding.label}</h4>
                <p>{finding.detail}</p>
              </div>
            </article>
          ))}
        </div>
        <p className={styles.caseStudyScope}>{caseStudy.evaluation.scope}</p>
      </section>
    </div>
  );
}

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
                My work spans a campus marketplace, a creator platform, a
                delivery-time estimator, and hotel review analytics, combining
                user-facing interfaces with data-driven workflows.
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
            <h2 id="projects-title">Selected projects</h2>
            <p>
              Explore the features, workflows, and technologies behind each
              project.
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
                      alt={project.images[0].alt}
                      className={styles.projectPreviewImage}
                      height={540}
                      src={project.images[0].src}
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
                      {project.demo && (
                        <a
                          aria-label={`Open ${project.title} live demo`}
                          className={styles.projectOpenButton}
                          href={project.demo}
                          rel="noreferrer"
                          target="_blank"
                        >
                          Live Demo
                        </a>
                      )}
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

            <section
              aria-label={`${activeProject.title} screenshots`}
              className={styles.projectGallerySection}
            >
              <h3>Project screenshots</h3>
              <div className={styles.projectGallery}>
                {activeProject.images.map((image) => (
                  <figure className={styles.projectGalleryItem} key={image.src}>
                    <div className={styles.projectGalleryFrame}>
                      <Image
                        alt={image.alt}
                        className={styles.projectGalleryImage}
                        fill
                        sizes="(max-width: 760px) calc(100vw - 4rem), 24rem"
                        src={image.src}
                      />
                    </div>
                  </figure>
                ))}
              </div>
            </section>

            {activeProject.caseStudy ? (
              <ProjectCaseStudyDetails caseStudy={activeProject.caseStudy} />
            ) : (
              <div className={styles.dialogSections}>
                {activeProject.sections?.map((section) => (
                  <section key={section.title}>
                    <h3>{section.title}</h3>
                    <p>{section.body}</p>
                  </section>
                ))}
              </div>
            )}

            <section className={styles.technologySection}>
              {activeProject.technologyGroups ? (
                <>
                  <h3>Technology stack</h3>
                  <dl className={styles.technologyGroups}>
                    {activeProject.technologyGroups.map((group) => (
                      <div className={styles.technologyGroup} key={group.area}>
                        <dt>{group.area}</dt>
                        <dd>{group.items.join(" · ")}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <>
                  <h3>Technologies documented</h3>
                  <p>{activeProject.technologies?.join(" · ")}</p>
                </>
              )}
            </section>

          </div>
        )}
      </dialog>
    </div>
  );
}