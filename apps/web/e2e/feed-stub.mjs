// A stand-in for the community results feed, so no run ever reads the live one. It serves the
// four files of the feed from the state a test selects, built from the engine's recorded
// fixtures and re-dated to the draw of the current year (the app takes the draw's year from the
// clock in Madrid, so the stub does too). Plain node, no dependency.
//
//   POST /__state?name=partial   selects a state (not-started, partial, final, down)
//   GET  /__state                says which one is selected
//   GET  /<file>.json            the feed file of the selected state; 500 while "down"
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const PORT = Number(process.env.FEED_STUB_PORT ?? 4999);
const FIXTURES = new URL('../../../packages/lottery-engine/fixtures/', import.meta.url);
const YEAR = Number(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', year: 'numeric' }).format(new Date()));
const DRAW_DATE = `${YEAR}-12-22T09:00:00+01:00`;
const unixSeconds = iso => Math.floor(Date.parse(iso) / 1000);

const readFixture = (directory, file) => JSON.parse(readFileSync(new URL(`${directory}/${file}`, FIXTURES), 'utf8'));

/** A recorded draw, moved into this year: its year, status and last update say the draw of 2026. */
function recordedDraw(directory, status, updatedAt) {
  const summary = { ...readFixture(directory, 'LoteriaNavidadResumen.json'), status, timestamp: unixSeconds(updatedAt) };
  return {
    'LoteriaNavidad.json': { ...readFixture(directory, 'LoteriaNavidad.json'), status: String(status) },
    'LoteriaNavidadResumen.json': summary,
    'LoteriaNavidadStatus.json': { status, error: 0 },
    'LoteriaNavidadCurrentStatus.json': { year: YEAR, status, drawDate: DRAW_DATE, timezone: 'Europe/Madrid', error: 0 }
  };
}

const notStarted = Object.fromEntries(
  ['LoteriaNavidad.json', 'LoteriaNavidadResumen.json', 'LoteriaNavidadStatus.json', 'LoteriaNavidadCurrentStatus.json'].map(file => [
    file,
    readFixture('navidad-2026-not-started', file)
  ])
);
// The recorded not-started file is the draw of 2026; it says the current year's instead.
notStarted['LoteriaNavidadCurrentStatus.json'] = { ...notStarted['LoteriaNavidadCurrentStatus.json'], year: YEAR, drawDate: DRAW_DATE };

const STATES = {
  'not-started': notStarted,
  partial: recordedDraw('navidad-2025-partial', 1, `${YEAR}-12-22T09:30:00+01:00`),
  final: recordedDraw('navidad-2025', 4, `${YEAR}-12-22T13:00:00+01:00`),
  down: null
};

let selected = 'not-started';

function send(response, status, body) {
  response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  response.end(JSON.stringify(body));
}

createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://stub');
  if (url.pathname === '/__state') {
    if (request.method === 'POST') {
      const name = url.searchParams.get('name') ?? '';
      if (!Object.hasOwn(STATES, name)) return send(response, 400, { error: 'unknown state' });
      selected = name;
    }
    return send(response, 200, { state: selected });
  }
  const files = STATES[selected];
  if (files === null) return send(response, 500, { error: 'down' });
  const file = files[url.pathname.slice(1)];
  return file === undefined ? send(response, 404, { error: 'no such file' }) : send(response, 200, file);
}).listen(PORT, '127.0.0.1');
