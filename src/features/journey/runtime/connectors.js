// Recovered from hash-matched readable upstream 522a5a8; MIT (BIAsia). See LICENSE.upstream.
export function connectorPath(points) {
    let path = `M ${points[0].join(' ')}`;
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i];
      const [px, py] = points[i - 1], [nx, ny] = points[i + 1];
      const incoming = Math.hypot(x - px, y - py), outgoing = Math.hypot(nx - x, ny - y);
      const radius = Math.min(16, incoming / 2, outgoing / 2);
      if (!radius) continue;
      const entry = [x + (px - x) * radius / incoming, y + (py - y) * radius / incoming];
      const exit = [x + (nx - x) * radius / outgoing, y + (ny - y) * radius / outgoing];
      path += ` L ${entry.join(' ')} Q ${x} ${y} ${exit.join(' ')}`;
    }
    return `${path} L ${points.at(-1).join(' ')}`;
  }
