import type { projectCategoryIds } from "./profile";
export const scenes = [
  "computer",
  "town",
  "machine",
  "semester",
  "software",
  "classifier",
  "pipeline",
] as const;
export type Scene = (typeof scenes)[number];
const defaults: Record<(typeof projectCategoryIds)[number], Scene> = {
  "analytics-business-intelligence": "computer",
  "optimization-operations-research": "town",
  "software-engineering-devops": "software",
  "machine-learning-data-science": "classifier",
  "data-engineering": "pipeline",
};
export const sceneFor = (data: {
  scene?: Scene;
  category: keyof typeof defaults;
}) => data.scene ?? defaults[data.category];
export const replayLabels: Record<Scene, string> = {
  computer: "Replay build",
  town: "Run route",
  machine: "Replay workflow",
  semester: "Replay semester",
  software: "Assemble layers",
  classifier: "Sort samples",
  pipeline: "Run pipeline",
};
