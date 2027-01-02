// Shared by the offline opening frames and the interactive weather station.
export const columns = 6;
export const rows = 5;
export const frameCount = columns * rows;

function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

export function weatherFlight(travel) {
  const arrive = smooth((travel - 0.02) / 0.88);
  return {
    arrive,
    angle: 0.31 + Math.sin(Math.PI * arrive) * 0.26,
    yaw: -0.39 + Math.sin(2 * Math.PI * arrive) * 0.38,
    rain: 1 - smooth((travel - 0.015) / 0.425) + smooth((travel - 0.44) / 0.52),
  };
}
