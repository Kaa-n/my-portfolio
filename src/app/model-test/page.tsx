import type { Metadata } from "next";
import ModelTestExperience from "../../components/model-test/ModelTestExperience";

export const metadata: Metadata = {
  title: "Uji Model 3D | Portfolio",
  description:
    "Prototipe lokal untuk menguji model Terem dengan pencahayaan, paralaks kursor, dan gerak scroll.",
};

export default function ModelTestPage() {
  return <ModelTestExperience />;
}