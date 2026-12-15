// Recovered from hash-matched readable upstream 522a5a8; MIT (BIAsia). See LICENSE.upstream.
export function fuzzyScore(query, text) {
    if (!query) return 1;
    const q = query.toLowerCase(), t = text.toLowerCase();
    const idx = t.indexOf(q);
    if (idx !== -1) return 100 - idx;
    let qi = 0, score = 0;
    for (let ti = 0; ti < t.length && qi < q.length; ti++) {
      if (t[ti] === q[qi]) { qi++; score += 2; }
    }
    return qi === q.length ? score : 0;
  }
