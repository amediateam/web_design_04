// Recovered from hash-matched readable upstream 522a5a8; MIT (BIAsia). See LICENSE.upstream.
export function stepSpring(x, v, target, omega, dt) {
    const dx = x - target;
    const exp = Math.exp(-omega * dt);
    const a = v + omega * dx;
    return [target + (dx + a * dt) * exp, (v - a * omega * dt) * exp];
  }
