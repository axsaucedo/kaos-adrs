import { clamp, mix, smooth } from "./journey.js";

// A speaking stop is a location in an editorial landscape, not a replacement page.
// These are the directions travelled AFTER each stop. Reverse scroll retraces them.
const directions = {"01": "right", "02": "down", "03": "left", "04": "down", "05": "right", "06": "down", "07": "left", "08": "down", "09": "right", "10": "down", "11": "left", "12": "down", "13": "right", "14": "down", "15": "left", "16": "down", "17": "right", "18": "down", "19": "left", "20": "down", "21": "right", "22": "down", "23": "left"};
const vectors = {
  down: [0, 1160],
  up: [0, -1160],
  right: [2040, 0],
  left: [-2040, 0],
};
export function createScrollRoute(slides) {
  const anchors = [{ x: 0, y: 0 }];
  for (let i = 1; i < slides.length; i++) {
    const [x, y] = vectors[directions[slides[i - 1].id] || "down"];
    anchors.push({ x: anchors[i - 1].x + x, y: anchors[i - 1].y + y });
  }
  function sample(position) {
    const p = clamp(position, 0, slides.length - 1),
      i = Math.min(Math.floor(p), slides.length - 2);
    const t = smooth(0.025, 0.975, p - i),
      a = anchors[i],
      b = anchors[i + 1];
    return {
      x: mix(a.x, b.x, t),
      y: mix(a.y, b.y, t),
      dx: b.x - a.x,
      dy: b.y - a.y,
      t,
      index: i,
    };
  }
  function offset(index, position) {
    const camera = sample(position),
      anchor = anchors[index];
    return { x: anchor.x - camera.x, y: anchor.y - camera.y };
  }
  return { anchors, sample, offset };
}
