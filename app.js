// Get your free API key at https://www.api-sports.io/
const API_KEY = 'YOUR_API_KEY_HERE';
const BASE = 'https://v3.football.api-sports.io';

// --- Tab switching ---
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const mode = tab.dataset.mode;
    document.getElementById('singleMode').classList.toggle('hidden', mode !== 'single');
    document.getElementById('compareMode').classList.toggle('hidden', mode !== 'compare');
    document.getElementById('leadersMode').classList.toggle('hidden', mode !== 'leaders');
  });
});

// =====================
// STAT LEADERS MODE
// =====================
document.getElementById('leadersSearchBtn').addEventListener('click', loadLeaders);

async function loadLeaders() {
  const league  = document.getElementById('leagueSelect').value;
  const stat    = document.getElementById('statSelect').value;
  const season  = document.getElementById('leagueSeasonSelect').value;
  const panel   = document.getElementById('leadersPanel');

  const statLabels = {
    topscorers:    { label: 'Goals',        key: (s) => s.goals?.total },
    topassists:    { label: 'Assists',       key: (s) => s.goals?.assists },
    topyellowcards:{ label: 'Yellow Cards',  key: (s) => s.cards?.yellow },
    topredcards:   { label: 'Red Cards',     key: (s) => s.cards?.red },
  };

  const { label, key } = statLabels[stat];
  panel.innerHTML = '<p class="message">Loading leaders...</p>';

  try {
    const data = await apiFetch(`/players/${stat}?league=${league}&season=${season}`);
    const players = data.response || [];

    if (players.length === 0) {
      panel.innerHTML = '<p class="message">No data found for this selection.</p>';
      return;
    }

    const maxVal = key(players[0].statistics[0]) || 1;

    panel.innerHTML = `
      <div class="leaders-list">
        ${players.map((item, i) => {
          const p = item.player;
          const s = item.statistics[0] || {};
          const val = key(s) ?? 0;
          const pct = Math.round((val / maxVal) * 100);
          const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `<span class="rank-num">${i + 1}</span>`;
          return `
            <div class="leader-row">
              <div class="leader-rank">${medal}</div>
              <img src="${p.photo}" alt="${p.name}" onerror="this.src='https://media.api-sports.io/football/players/0.png'">
              <div class="leader-info">
                <div class="leader-name">${p.name}</div>
                <div class="leader-team">${s.team?.name || ''} · ${p.nationality || ''}</div>
                <div class="leader-bar-wrap">
                  <div class="leader-bar" style="width:${pct}%"></div>
                </div>
              </div>
              <div class="leader-stat">
                <span class="leader-val">${val}</span>
                <span class="leader-stat-label">${label}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } catch (err) {
    panel.innerHTML = `<p class="message error">Error: ${err.message}</p>`;
  }
}

// =====================
// SINGLE PLAYER MODE
// =====================
const searchInput = document.getElementById('searchInput');
const searchBtn   = document.getElementById('searchBtn');
const results     = document.getElementById('results');
const statsPanel  = document.getElementById('statsPanel');

searchBtn.addEventListener('click', () => doSearch(searchInput, results, id => loadStats(id)));
searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(searchInput, results, id => loadStats(id)); });

async function loadStats(playerId) {
  statsPanel.classList.remove('hidden');
  statsPanel.innerHTML = '<p class="message">Loading stats...</p>';
  try {
    const data = await apiFetch(`/players?id=${playerId}&season=2024`);
    renderStats(data.response, 2024, playerId);
  } catch (err) {
    statsPanel.innerHTML = `<p class="message error">Error: ${err.message}</p>`;
  }
}

function renderStats(response, selectedSeason, playerId) {
  if (!response || response.length === 0) {
    statsPanel.innerHTML = '<p class="message">No stats found for this player.</p>';
    return;
  }
  const { player, statistics } = response[0];
  const s = statistics[0] || {};
  statsPanel.innerHTML = `
    <div class="player-header">
      <img src="${player.photo || ''}" alt="${player.name}" onerror="this.src='https://media.api-sports.io/football/players/0.png'">
      <div>
        <h2>${player.name}</h2>
        <div class="meta">
          ${s.team?.name ? `🏟 ${s.team.name}` : ''}${s.league?.name ? ` · ${s.league.name}` : ''}${s.league?.country ? ` (${s.league.country})` : ''}<br>
          ${player.nationality ? `🌍 ${player.nationality}` : ''}${player.age ? ` · Age ${player.age}` : ''}${player.height ? ` · ${player.height}` : ''}
        </div>
      </div>
    </div>
    <div class="season-selector">
      <label>Season:</label>
      <select id="seasonSelect">
        ${[2024, 2023, 2022].map(y => `<option value="${y}" ${y === selectedSeason ? 'selected' : ''}>${y}/${y+1}</option>`).join('')}
      </select>
    </div>
    <div class="stat-grid">
      ${statBox(s.games?.appearences, 'Appearances')}
      ${statBox(s.games?.minutes, 'Minutes')}
      ${statBox(s.goals?.total, 'Goals')}
      ${statBox(s.goals?.assists, 'Assists')}
      ${statBox(s.shots?.total, 'Shots')}
      ${statBox(s.shots?.on, 'On Target')}
      ${statBox(s.passes?.total, 'Passes')}
      ${statBox(s.passes?.accuracy != null ? s.passes.accuracy + '%' : null, 'Pass Acc.')}
      ${statBox(s.dribbles?.success, 'Dribbles')}
      ${statBox(s.cards?.yellow, 'Yellow Cards')}
      ${statBox(s.cards?.red, 'Red Cards')}
      ${statBox(s.games?.rating ? parseFloat(s.games.rating).toFixed(1) : null, 'Avg Rating')}
    </div>
  `;
  document.getElementById('seasonSelect').addEventListener('change', async function () {
    statsPanel.innerHTML = '<p class="message">Loading stats...</p>';
    try {
      const data = await apiFetch(`/players?id=${playerId}&season=${this.value}`);
      renderStats(data.response, parseInt(this.value), playerId);
    } catch (err) {
      statsPanel.innerHTML = `<p class="message error">Error: ${err.message}</p>`;
    }
  });
}

function statBox(val, label) {
  return `<div class="stat-box"><div class="value">${val ?? '—'}</div><div class="label">${label}</div></div>`;
}

// =====================
// COMPARE MODE
// =====================
let comparePlayer = [null, null];

setupCompareSearch(1);
setupCompareSearch(2);

document.getElementById('compareSeasonSelect').addEventListener('change', renderComparison);

function setupCompareSearch(n) {
  const input   = document.getElementById(`searchInput${n}`);
  const btn     = document.getElementById(`searchBtn${n}`);
  const resList = document.getElementById(`results${n}`);
  btn.addEventListener('click', () => doSearch(input, resList, (id, name, photo) => selectComparePlayer(n, id, name, photo)));
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') doSearch(input, resList, (id, name, photo) => selectComparePlayer(n, id, name, photo));
  });
}

async function selectComparePlayer(n, id, name, photo) {
  comparePlayer[n - 1] = { id, name, photo, stats: null };
  const card = document.getElementById(`selectedPlayer${n}`);
  card.classList.remove('hidden');
  card.innerHTML = `
    <img src="${photo}" alt="${name}" onerror="this.src='https://media.api-sports.io/football/players/0.png'">
    <span>${name}</span>
  `;
  document.getElementById(`results${n}`).innerHTML = '';
  if (comparePlayer[0] && comparePlayer[1]) {
    document.getElementById('compareSeason').style.display = 'flex';
    renderComparison();
  }
}

async function renderComparison() {
  if (!comparePlayer[0] || !comparePlayer[1]) return;
  const panel = document.getElementById('comparisonPanel');
  panel.classList.remove('hidden');
  panel.innerHTML = '<p class="message">Loading comparison...</p>';

  const season = document.getElementById('compareSeasonSelect').value;

  try {
    // Fetch current season + all seasons for timeline
    const [d1, d2, t1_22, t2_22, t1_23, t2_23, t1_24, t2_24] = await Promise.all([
      apiFetch(`/players?id=${comparePlayer[0].id}&season=${season}`),
      apiFetch(`/players?id=${comparePlayer[1].id}&season=${season}`),
      apiFetch(`/players?id=${comparePlayer[0].id}&season=2022`),
      apiFetch(`/players?id=${comparePlayer[1].id}&season=2022`),
      apiFetch(`/players?id=${comparePlayer[0].id}&season=2023`),
      apiFetch(`/players?id=${comparePlayer[1].id}&season=2023`),
      apiFetch(`/players?id=${comparePlayer[0].id}&season=2024`),
      apiFetch(`/players?id=${comparePlayer[1].id}&season=2024`),
    ]);

    const r1 = d1.response?.[0];
    const r2 = d2.response?.[0];
    if (!r1 || !r2) {
      panel.innerHTML = '<p class="message error">Could not load stats for one or both players.</p>';
      return;
    }

    const p1 = r1.player;
    const p2 = r2.player;
    const s1 = r1.statistics[0] || {};
    const s2 = r2.statistics[0] || {};

    // Timeline data: goals and assists per season
    const extractStat = (data, key, subkey) => {
      const s = data.response?.[0]?.statistics?.[0];
      const val = s?.[key]?.[subkey];
      return val != null ? parseFloat(val) : 0;
    };

    const timeline = {
      seasons: ['22/23', '23/24', '24/25'],
      p1Goals:   [extractStat(t1_22,'goals','total'), extractStat(t1_23,'goals','total'), extractStat(t1_24,'goals','total')],
      p2Goals:   [extractStat(t2_22,'goals','total'), extractStat(t2_23,'goals','total'), extractStat(t2_24,'goals','total')],
      p1Assists: [extractStat(t1_22,'goals','assists'), extractStat(t1_23,'goals','assists'), extractStat(t1_24,'goals','assists')],
      p2Assists: [extractStat(t2_22,'goals','assists'), extractStat(t2_23,'goals','assists'), extractStat(t2_24,'goals','assists')],
    };

    const metrics = [
      { label: 'Goals',        v1: s1.goals?.total,      v2: s2.goals?.total },
      { label: 'Assists',      v1: s1.goals?.assists,     v2: s2.goals?.assists },
      { label: 'Appearances',  v1: s1.games?.appearences, v2: s2.games?.appearences },
      { label: 'Minutes',      v1: s1.games?.minutes,     v2: s2.games?.minutes },
      { label: 'Shots',        v1: s1.shots?.total,       v2: s2.shots?.total },
      { label: 'On Target',    v1: s1.shots?.on,          v2: s2.shots?.on },
      { label: 'Pass Acc. %',  v1: s1.passes?.accuracy,   v2: s2.passes?.accuracy },
      { label: 'Dribbles',     v1: s1.dribbles?.success,  v2: s2.dribbles?.success },
      { label: 'Yellow Cards', v1: s1.cards?.yellow,      v2: s2.cards?.yellow },
      { label: 'Avg Rating',   v1: s1.games?.rating ? parseFloat(s1.games.rating) : null,
                                v2: s2.games?.rating ? parseFloat(s2.games.rating) : null },
    ];

    panel.innerHTML = `
      <!-- Header -->
      <div class="compare-header">
        <div class="p-info">
          <img src="${p1.photo}" alt="${p1.name}" onerror="this.src='https://media.api-sports.io/football/players/0.png'">
          <h3>${p1.name}</h3>
          <p>${s1.team?.name || ''}</p>
        </div>
        <div class="vs-badge">VS</div>
        <div class="p-info">
          <img src="${p2.photo}" alt="${p2.name}" onerror="this.src='https://media.api-sports.io/football/players/0.png'">
          <h3>${p2.name}</h3>
          <p>${s2.team?.name || ''}</p>
        </div>
      </div>

      <div class="legend">
        <div class="legend-item"><div class="legend-dot p1"></div>${p1.name}</div>
        <div class="legend-item"><div class="legend-dot p2"></div>${p2.name}</div>
      </div>

      <!-- 1. Scorecard -->
      ${buildScorecard(metrics, p1.name, p2.name)}

      <!-- 2. Radar Chart -->
      <div class="chart-section-title">Radar Overview</div>
      <div class="radar-wrap">${buildRadar(s1, s2, p1.name, p2.name)}</div>

      <!-- 3. Percentile Rings -->
      <div class="chart-section-title">Stat Rings</div>
      <div class="rings-grid">${buildRings(s1, s2)}</div>

      <!-- 4. Season Timeline -->
      <div class="chart-section-title">Season Timeline — Goals &amp; Assists</div>
      <div class="timeline-wrap">${buildTimeline(timeline, p1.name, p2.name)}</div>

      <!-- 5. Bar Chart -->
      <div class="chart-section-title">Head-to-Head Stats</div>
      ${metrics.map(m => buildBarRow(m.label, m.v1, m.v2)).join('')}
    `;
  } catch (err) {
    panel.innerHTML = `<p class="message error">Error: ${err.message}</p>`;
  }
}

// =====================
// 1. SCORECARD
// =====================
function buildScorecard(metrics, name1, name2) {
  let w1 = 0, w2 = 0, draws = 0;
  metrics.forEach(m => {
    const n1 = parseFloat(m.v1) || 0;
    const n2 = parseFloat(m.v2) || 0;
    if (m.v1 == null && m.v2 == null) return;
    if (n1 > n2) w1++;
    else if (n2 > n1) w2++;
    else draws++;
  });
  const total = w1 + w2 + draws;
  return `
    <div class="scorecard">
      <div class="scorecard-name ${w1 > w2 ? 'sc-winner' : ''}">${name1}</div>
      <div class="scorecard-score">
        <span class="sc-num p1-col">${w1}</span>
        <span class="sc-divider">—</span>
        <span class="sc-num p2-col">${w2}</span>
      </div>
      <div class="scorecard-name right ${w2 > w1 ? 'sc-winner' : ''}">${name2}</div>
      <div class="sc-subtitle">Categories won out of ${total} stats compared${draws > 0 ? ` · ${draws} tied` : ''}</div>
    </div>
  `;
}

// =====================
// 2. RADAR CHART
// =====================
function buildRadar(s1, s2, name1, name2) {
  const axes = [
    { label: 'Goals',     v1: s1.goals?.total,      v2: s2.goals?.total,      max: 40 },
    { label: 'Assists',   v1: s1.goals?.assists,     v2: s2.goals?.assists,    max: 20 },
    { label: 'Shots',     v1: s1.shots?.total,       v2: s2.shots?.total,      max: 150 },
    { label: 'Pass %',    v1: s1.passes?.accuracy,   v2: s2.passes?.accuracy,  max: 100 },
    { label: 'Dribbles',  v1: s1.dribbles?.success,  v2: s2.dribbles?.success, max: 80 },
    { label: 'Rating',    v1: s1.games?.rating ? parseFloat(s1.games.rating) : null,
                          v2: s2.games?.rating ? parseFloat(s2.games.rating) : null, max: 10 },
  ];

  const cx = 200, cy = 185, r = 130;
  const n = axes.length;

  function point(i, pct) {
    const angle = (Math.PI * 2 * i / n) - Math.PI / 2;
    return [cx + r * pct * Math.cos(angle), cy + r * pct * Math.sin(angle)];
  }

  // Grid rings
  const rings = [0.2, 0.4, 0.6, 0.8, 1].map(pct => {
    const pts = axes.map((_, i) => point(i, pct).join(','));
    return `<polygon points="${pts.join(' ')}" fill="none" stroke="#2a2a3d" stroke-width="1"/>`;
  }).join('');

  // Axis lines + labels
  const axisLines = axes.map((ax, i) => {
    const [x, y] = point(i, 1);
    const [lx, ly] = point(i, 1.18);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#2a2a3d" stroke-width="1"/>
            <text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="#888" font-size="11">${ax.label}</text>`;
  }).join('');

  // Player polygons
  function polygon(colorClass, fill, opacity) {
    return (idx) => {
      const pts = axes.map((ax, i) => {
        const val = idx === 0 ? (parseFloat(ax.v1) || 0) : (parseFloat(ax.v2) || 0);
        const pct = Math.min(val / ax.max, 1);
        return point(i, pct).join(',');
      });
      return `<polygon points="${pts.join(' ')}" fill="${fill}" fill-opacity="${opacity}" stroke="${fill}" stroke-width="2" stroke-linejoin="round"/>`;
    };
  }

  const poly1 = polygon('#4f8ef7', '#4f8ef7', 0.15)(0);
  const poly2 = polygon('#f76f4f', '#f76f4f', 0.15)(1);

  return `
    <svg viewBox="0 0 400 370" xmlns="http://www.w3.org/2000/svg" class="radar-svg">
      ${rings}${axisLines}${poly1}${poly2}
    </svg>
  `;
}

// =====================
// 3. PERCENTILE RINGS
// =====================
function buildRings(s1, s2) {
  const rings = [
    { label: 'Goals',    v1: s1.goals?.total,     v2: s2.goals?.total,     max: 40 },
    { label: 'Assists',  v1: s1.goals?.assists,    v2: s2.goals?.assists,   max: 20 },
    { label: 'Shots',    v1: s1.shots?.total,      v2: s2.shots?.total,     max: 150 },
    { label: 'Pass %',   v1: s1.passes?.accuracy,  v2: s2.passes?.accuracy, max: 100 },
    { label: 'Dribbles', v1: s1.dribbles?.success, v2: s2.dribbles?.success,max: 80 },
    { label: 'Rating',   v1: s1.games?.rating ? parseFloat(s1.games.rating) : null,
                         v2: s2.games?.rating ? parseFloat(s2.games.rating) : null, max: 10 },
  ];

  return rings.map(r => {
    const n1 = Math.min((parseFloat(r.v1) || 0) / r.max, 1);
    const n2 = Math.min((parseFloat(r.v2) || 0) / r.max, 1);
    const d1 = r.v1 != null ? (Number.isInteger(parseFloat(r.v1)) ? parseFloat(r.v1) : parseFloat(r.v1).toFixed(1)) : '—';
    const d2 = r.v2 != null ? (Number.isInteger(parseFloat(r.v2)) ? parseFloat(r.v2) : parseFloat(r.v2).toFixed(1)) : '—';
    const circ = 2 * Math.PI * 28;
    const dash1 = `${(n1 * circ).toFixed(1)} ${circ}`;
    const dash2 = `${(n2 * circ).toFixed(1)} ${circ}`;
    return `
      <div class="ring-card">
        <svg viewBox="0 0 80 80" class="ring-svg">
          <circle cx="40" cy="40" r="28" fill="none" stroke="#1e1e32" stroke-width="8"/>
          <circle cx="40" cy="40" r="28" fill="none" stroke="#f76f4f" stroke-width="8"
            stroke-dasharray="${dash2}" stroke-dashoffset="0"
            transform="rotate(-90 40 40)" stroke-linecap="round" opacity="0.85"/>
          <circle cx="40" cy="40" r="28" fill="none" stroke="#4f8ef7" stroke-width="8"
            stroke-dasharray="${dash1}" stroke-dashoffset="0"
            transform="rotate(-90 40 40)" stroke-linecap="round" opacity="0.85"/>
        </svg>
        <div class="ring-label">${r.label}</div>
        <div class="ring-vals">
          <span class="p1-col">${d1}</span>
          <span class="ring-sep">·</span>
          <span class="p2-col">${d2}</span>
        </div>
      </div>
    `;
  }).join('');
}

// =====================
// 4. SEASON TIMELINE
// =====================
function buildTimeline(tl, name1, name2) {
  const allVals = [...tl.p1Goals, ...tl.p2Goals, ...tl.p1Assists, ...tl.p2Assists];
  const maxVal = Math.max(...allVals, 1);
  const W = 520, H = 160, padL = 30, padR = 20, padT = 20, padB = 35;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const xs = tl.seasons.map((_, i) => padL + (i / (tl.seasons.length - 1)) * chartW);

  function toY(v) { return padT + chartH - (v / maxVal) * chartH; }

  function polyline(vals, color, dashed) {
    const pts = vals.map((v, i) => `${xs[i]},${toY(v)}`).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5"
      stroke-dasharray="${dashed ? '5,4' : 'none'}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  function dots(vals, color) {
    return vals.map((v, i) => `
      <circle cx="${xs[i]}" cy="${toY(v)}" r="4" fill="${color}" stroke="#0f0f1a" stroke-width="2"/>
      <text x="${xs[i]}" y="${toY(v) - 10}" text-anchor="middle" fill="${color}" font-size="10">${v}</text>
    `).join('');
  }

  const xLabels = tl.seasons.map((s, i) =>
    `<text x="${xs[i]}" y="${H - 5}" text-anchor="middle" fill="#888" font-size="11">${s}</text>`
  ).join('');

  // Y axis gridlines
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(pct => {
    const y = padT + chartH * (1 - pct);
    const val = Math.round(pct * maxVal);
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#1e1e32" stroke-width="1"/>
            <text x="${padL - 5}" y="${y + 4}" text-anchor="end" fill="#555" font-size="9">${val}</text>`;
  }).join('');

  return `
    <div class="timeline-legend">
      <span class="tl-key p1-col">— Goals P1</span>
      <span class="tl-key p1-col" style="opacity:.6">- - Assists P1</span>
      <span class="tl-key p2-col">— Goals P2</span>
      <span class="tl-key p2-col" style="opacity:.6">- - Assists P2</span>
    </div>
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="timeline-svg">
      ${gridLines}
      ${polyline(tl.p1Goals, '#4f8ef7', false)}
      ${polyline(tl.p1Assists, '#4f8ef7', true)}
      ${polyline(tl.p2Goals, '#f76f4f', false)}
      ${polyline(tl.p2Assists, '#f76f4f', true)}
      ${dots(tl.p1Goals, '#4f8ef7')}
      ${dots(tl.p2Goals, '#f76f4f')}
      ${xLabels}
    </svg>
  `;
}

// =====================
// 5. BAR CHART ROWS
// =====================
function buildBarRow(label, v1, v2) {
  const n1 = parseFloat(v1) || 0;
  const n2 = parseFloat(v2) || 0;
  const max = Math.max(n1, n2, 1);
  const pct1 = Math.round((n1 / max) * 100);
  const pct2 = Math.round((n2 / max) * 100);
  const w1 = n1 > n2 ? 'winner' : '';
  const w2 = n2 > n1 ? 'winner' : '';
  const disp1 = v1 != null ? (Number.isInteger(n1) ? n1 : n1.toFixed(1)) : '—';
  const disp2 = v2 != null ? (Number.isInteger(n2) ? n2 : n2.toFixed(1)) : '—';
  return `
    <div class="bar-row">
      <div class="bar-left">
        <span class="bar-val ${w1}">${disp1}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${pct1}%"></div></div>
      </div>
      <div class="bar-label">${label}</div>
      <div class="bar-right">
        <div class="bar-track"><div class="bar-fill p2" style="width:${pct2}%"></div></div>
        <span class="bar-val ${w2}">${disp2}</span>
      </div>
    </div>
  `;
}

// =====================
// SHARED HELPERS
// =====================
async function doSearch(input, resultEl, onSelect) {
  const query = input.value.trim();
  if (!query) return;
  resultEl.innerHTML = '<p class="message">Searching...</p>';
  try {
    const data = await apiFetch(`/players/profiles?search=${encodeURIComponent(query)}`);
    const players = data.response || [];
    if (players.length === 0) {
      resultEl.innerHTML = '<p class="message">No players found.</p>';
      return;
    }
    resultEl.innerHTML = '';
    players.slice(0, 6).forEach(item => {
      const p = item.player;
      const card = document.createElement('div');
      card.className = 'player-card';
      card.innerHTML = `
        <img src="${p.photo || ''}" alt="${p.name}" onerror="this.src='https://media.api-sports.io/football/players/0.png'">
        <div class="player-card-info">
          <h3>${p.name}</h3>
          <p>${p.nationality || ''} · Age ${p.age || '?'}</p>
        </div>
      `;
      card.addEventListener('click', () => onSelect(p.id, p.name, p.photo));
      resultEl.appendChild(card);
    });
  } catch (err) {
    resultEl.innerHTML = `<p class="message error">Error: ${err.message}</p>`;
  }
}

async function apiFetch(path) {
  const res = await fetch(`${BASE}${path}`, { headers: { 'x-apisports-key': API_KEY } });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
