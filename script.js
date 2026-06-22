// ── State ──────────────────────────────────────────
let startTime   = 0;   // timestamp when timer last started
let elapsed     = 0;   // total elapsed ms (persists across pause/resume)
let timerInterval = null;
let running     = false;
let laps        = [];  // array of lap durations in ms
let lapStart    = 0;   // timestamp of current lap start

// ── Helpers ────────────────────────────────────────

/**
 * Pads a number with leading zeros.
 * @param {number} n - Number to pad
 * @param {number} len - Target length (default 2)
 * @returns {string}
 */
function pad(n, len = 2) {
  return String(n).padStart(len, '0');
}

/**
 * Breaks milliseconds into hours, minutes, seconds, milliseconds.
 * @param {number} ms
 * @returns {{ h: number, m: number, s: number, mil: number }}
 */
function formatTime(ms) {
  const h   = Math.floor(ms / 3600000);
  const m   = Math.floor((ms % 3600000) / 60000);
  const s   = Math.floor((ms % 60000) / 1000);
  const mil = ms % 1000;
  return { h, m, s, mil };
}

/**
 * Returns a formatted time string HH:MM:SS:mmm
 * @param {number} ms
 * @returns {string}
 */
function timeStr(ms) {
  const { h, m, s, mil } = formatTime(ms);
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(mil, 3)}`;
}

// ── Display ────────────────────────────────────────

/**
 * Updates the on-screen timer display.
 * @param {number} ms - Current elapsed milliseconds
 */
function updateDisplay(ms) {
  const { h, m, s, mil } = formatTime(ms);
  document.getElementById('d-hh').textContent = pad(h);
  document.getElementById('d-mm').textContent = pad(m);
  document.getElementById('d-ss').textContent = pad(s);
  document.getElementById('d-ms').textContent = pad(mil, 3);
}

// ── Core Controls ──────────────────────────────────

/**
 * Starts or resumes the stopwatch.
 */
function startWatch() {
  if (running) return;

  running   = true;
  startTime = Date.now() - elapsed;

  // Mark the beginning of the first lap
  if (laps.length === 0) lapStart = startTime;

  timerInterval = setInterval(() => {
    elapsed = Date.now() - startTime;
    updateDisplay(elapsed);
  }, 10); // update every 10ms for smooth millisecond display

  document.getElementById('btn-start').textContent = 'Running';
  document.getElementById('btn-lap').disabled = false;
}

/**
 * Pauses the stopwatch, preserving elapsed time.
 */
function pauseWatch() {
  if (!running) return;

  running = false;
  clearInterval(timerInterval);

  document.getElementById('btn-start').textContent = 'Resume';
  document.getElementById('btn-lap').disabled = true;
}

/**
 * Resets the stopwatch and clears all lap times.
 */
function resetWatch() {
  running = false;
  clearInterval(timerInterval);

  elapsed  = 0;
  laps     = [];
  lapStart = 0;

  updateDisplay(0);

  document.getElementById('btn-start').textContent = 'Start';
  document.getElementById('btn-lap').disabled = true;
  document.getElementById('lap-list').innerHTML = '';
  document.getElementById('lap-section').classList.remove('visible');
}

// ── Lap Tracking ───────────────────────────────────

/**
 * Records a lap time and re-renders the lap list.
 */
function recordLap() {
  if (!running) return;

  const now     = Date.now();
  const lapTime = now - lapStart;
  lapStart      = now;

  laps.push(lapTime);
  renderLaps();
}

/**
 * Renders all recorded laps into the lap list.
 * Best lap = green, worst lap = red (only when 2+ laps exist).
 */
function renderLaps() {
  const list    = document.getElementById('lap-list');
  const section = document.getElementById('lap-section');

  section.classList.add('visible');

  const minT = Math.min(...laps);
  const maxT = Math.max(...laps);

  // Show newest lap first
  list.innerHTML = laps
    .slice()
    .reverse()
    .map((t, i) => {
      const num = laps.length - i;
      let cls   = '';

      if (laps.length > 1) {
        if (t === minT) cls = 'lap-best';
        else if (t === maxT) cls = 'lap-worst';
      }

      return `
        <div class="lap-item ${cls}">
          <span class="lap-num">Lap ${num}</span>
          <span class="lap-time">${timeStr(t)}</span>
        </div>`;
    })
    .join('');
}