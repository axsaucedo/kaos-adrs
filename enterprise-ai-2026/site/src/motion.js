// The document leads; the hardware follows with a slower, gently underdamped spring.
// One scalar drives all structural poses, so reverse scrolling preserves the assembly.
export function createFollower(value = 0, frequency = 3.8, damping = 0.86) {
  let position = value,
    velocity = 0;
  return {
    snap(value) {
      position = value;
      velocity = 0;
    },
    step(target, dt) {
      const count = Math.max(1, Math.ceil(dt * 120)),
        h = Math.min(dt, 0.08) / count;
      for (let i = 0; i < count; i++) {
        velocity +=
          (frequency * frequency * (target - position) -
            2 * damping * frequency * velocity) *
          h;
        position += velocity * h;
      }
      if (
        Math.abs(target - position) < 0.00002 &&
        Math.abs(velocity) < 0.0001
      ) {
        position = target;
        velocity = 0;
      }
      return position;
    },
    get position() {
      return position;
    },
    get velocity() {
      return velocity;
    },
  };
}
