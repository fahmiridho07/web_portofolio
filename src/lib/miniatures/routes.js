// A schematic town, not the locations of the 24 real inspection sites.
// Both plans start and finish at the same stops.
export const stops = [
  [-1.36, 0.7],
  [-1.36, -0.7],
  [0, -0.7],
  [0, 0.7],
  [1.36, 0.7],
  [1.36, -0.7],
];
export const plans = [
  { label: "Before", order: [0, 2, 4, 1, 3, 5], color: "#35566d" },
  { label: "Optimized", order: [0, 1, 2, 3, 4, 5], color: "#ce401d" },
];
