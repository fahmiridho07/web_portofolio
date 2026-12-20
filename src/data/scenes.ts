import type { projectCategoryIds } from "./profile";
export const scenes = [
  "computer",
  "town",
  "machine",
  "semester",
  "software",
  "classifier",
  "pipeline",
  "weather",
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
