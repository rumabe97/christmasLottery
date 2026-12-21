// Starts every surface of the workspace in development, in one terminal.
//
//   pnpm dev                 every web, API, docs and package watcher; mobile stays off
//   pnpm dev android         the same, plus the mobile app on an Android emulator
//   pnpm dev ios             the same, plus the mobile app on an iOS simulator (macOS only)
//   pnpm dev --only web,api  only the named surfaces (add android/ios as usual)
//   pnpm dev --list          what would start, and nothing else
//
// What a "surface" is, its command and its port come from workspace.config.json, written by
// /kickoff-workspace. This file knows no framework: adding one is a row in that file.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, openSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'workspace.config.json'), 'utf8'));
const args = process.argv.slice(2);
const platform = args.find(arg => arg === 'android' || arg === 'ios');
const list = args.includes('--list');
const onlyAt = args.indexOf('--only');
const only = onlyAt >= 0 ? new Set((args[onlyAt + 1] ?? '').split(',').filter(Boolean)) : null;
const unknown = args.filter((arg, at) => !['android', 'ios', '--list', '--only'].includes(arg) && (onlyAt < 0 || at !== onlyAt + 1));

function fail(message) {
  console.error(`[dev] ${message}`);
  process.exit(1);
}

if (unknown.length > 0) fail(`unknown argument: ${unknown.join(' ')} — try: pnpm dev [android|ios] [--only a,b] [--list]`);

const surfaces = config.surfaces ?? [];

if (surfaces.length === 0) {
  fail(
    'this workspace has no surfaces yet. Run /kickoff-workspace in Claude Code: it asks what to build and writes workspace.config.json.'
  );
}

const has = (command, ...probe) => spawnSync(command, probe.length > 0 ? probe : ['--version'], { stdio: 'ignore' }).status === 0;
/** Is the tool installed at all? Asked of the PATH, because some tools exit non-zero on their own version flag. */
const onPath = command =>
  (process.env.PATH ?? '')
    .split(delimiter)
    .some(dir => dir && ['', '.exe', '.cmd', '.bat'].some(ext => existsSync(join(dir, command + ext))));
const out = (command, commandArgs) => spawnSync(command, commandArgs, { encoding: 'utf8' }).stdout ?? '';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/** An Android device is ready when adb lists one and it has finished booting. */
async function android() {
  if (!onPath('adb'))
    fail('adb is not on the PATH. Install the Android SDK platform-tools and export ANDROID_HOME (docs/reference/standards/mobile.md).');

  const booted = () => /\tdevice$/m.test(out('adb', ['devices'])) && out('adb', ['shell', 'getprop', 'sys.boot_completed']).trim() === '1';

  if (booted()) return;

  // Which `emulator`: the SDK ships a legacy launcher in `<sdk>/tools` that cannot start a
  // current virtual device, and a PATH often lists it first. `<sdk>/emulator/emulator` is the
  // real one; the SDK's root is ANDROID_HOME, or the parent of wherever the tool was found.
  const found = (process.env.PATH ?? '').split(delimiter).find(dir => dir && existsSync(join(dir, 'emulator')));
  const sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT ?? (found ? dirname(found) : undefined);
  const emulatorBin = sdk && existsSync(join(sdk, 'emulator', 'emulator')) ? join(sdk, 'emulator', 'emulator') : found ? 'emulator' : null;

  if (!emulatorBin) {
    fail('no Android device is connected and the `emulator` tool was not found (it lives in $ANDROID_HOME/emulator).');
  }

  const env = { ...process.env, ...(sdk ? { ANDROID_HOME: sdk, ANDROID_SDK_ROOT: sdk } : {}) };
  const wanted = process.env.ANDROID_AVD ?? config.mobile?.androidAvd;
  const avds = (spawnSync(emulatorBin, ['-list-avds'], { encoding: 'utf8', env }).stdout ?? '')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('INFO'));
  const avd = wanted ?? avds[0];

  if (!avd)
    fail(
      'no Android virtual device exists. Create one in Android Studio (Device Manager) or with `avdmanager create avd`, then run this again.'
    );
  if (!avds.includes(avd)) fail(`the virtual device "${avd}" does not exist. There are: ${avds.join(', ') || 'none'}.`);

  const log = join(tmpdir(), `emulator-${avd}.log`);
  const sink = openSync(log, 'w');
  let exited = null;
  let told = false;

  console.log(`[dev] starting the Android emulator "${avd}"… (its output: ${log})`);

  const emulator = spawn(emulatorBin, ['-avd', avd], { detached: true, env, stdio: ['ignore', sink, sink] });

  emulator.on('exit', code => (exited = code ?? 1));
  emulator.unref();

  for (let waited = 0; waited < 240; waited += 3) {
    await sleep(3000);
    if (booted()) return;

    // A device that is up and refuses adb is waiting for a person, not for time.
    if (!told && /\tunauthorized$/m.test(out('adb', ['devices']))) {
      told = true;
      console.log('[dev] the emulator is up and has not authorised this computer: accept "Allow USB debugging" on its screen.');
      console.log('      If no dialog shows, run `adb kill-server` and start again.');
    }

    if (exited !== null) {
      fail(
        `the emulator "${avd}" stopped before it booted (exit ${exited}). Its last lines:\n${readFileSync(log, 'utf8').trim().split('\n').slice(-8).join('\n')}`
      );
    }
  }

  fail(`the emulator "${avd}" did not finish booting in four minutes. Its output is in ${log}.`);
}

/** A simulator exists only on a Mac. */
async function ios() {
  if (process.platform !== 'darwin') {
    fail(
      'iOS simulators exist only on macOS: Xcode does not run on Linux or Windows. Use `pnpm dev android` here, or a Mac (or a cloud build) for iOS.'
    );
  }

  if (!has('xcrun', 'simctl', 'help')) fail('Xcode command-line tools are missing: run `xcode-select --install` and open Xcode once.');
  if (/\(Booted\)/.test(out('xcrun', ['simctl', 'list', 'devices']))) return;

  const wanted = process.env.IOS_SIMULATOR ?? config.mobile?.iosSimulator ?? 'iPhone';
  const device = out('xcrun', ['simctl', 'list', 'devices', 'available'])
    .split('\n')
    .find(line => line.includes(wanted) && /\(([0-9A-F-]{36})\)/.test(line));
  const id = device?.match(/\(([0-9A-F-]{36})\)/)?.[1];

  if (!id) fail(`no available simulator matches "${wanted}". List them with: xcrun simctl list devices available`);

  console.log(`[dev] booting the simulator ${device.trim()}…`);
  spawnSync('xcrun', ['simctl', 'boot', id], { stdio: 'inherit' });
  spawnSync('open', ['-a', 'Simulator'], { stdio: 'ignore' });
}

const chosen = [];

for (const surface of surfaces) {
  if (only && !only.has(surface.name)) continue;

  const mobile = surface.kind === 'mobile';

  if (mobile && !platform) continue;

  const command = mobile ? surface.dev?.[platform] : surface.dev?.command;

  if (!command) {
    if (mobile) fail(`the mobile surface "${surface.name}" has no dev.${platform} command in workspace.config.json.`);
    continue;
  }

  chosen.push({ ...surface, command });
}

if (platform && !chosen.some(surface => surface.kind === 'mobile')) {
  fail(`"${platform}" was asked for and this workspace has no mobile surface. /kickoff-workspace adds one.`);
}

if (chosen.length === 0) fail('nothing to start: no surface matched, or none has a dev command.');

if (list) {
  for (const surface of chosen)
    console.log(`${surface.name.padEnd(12)} ${String(surface.dev?.port ?? '').padEnd(6)} ${surface.path}  →  ${surface.command}`);
  process.exit(0);
}

for (const surface of chosen) {
  if (!existsSync(join(root, surface.path))) fail(`${surface.path} (surface "${surface.name}") does not exist.`);
}

if (platform === 'android') await android();
if (platform === 'ios') await ios();

const colours = [36, 35, 33, 32, 34, 31];
const width = Math.max(...chosen.map(surface => surface.name.length));
const children = [];
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;

  for (const child of children) {
    // The whole group: a framework's dev server is usually a grandchild of the shell.
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      /* already gone */
    }
  }

  setTimeout(() => process.exit(code), 500);
}

chosen.forEach((surface, at) => {
  const tag = `\u001b[${colours[at % colours.length]}m${surface.name.padEnd(width)}\u001b[0m │ `;
  const child = spawn(surface.command, { cwd: join(root, surface.path), shell: true, detached: true, env: process.env });

  children.push(child);

  for (const stream of [child.stdout, child.stderr]) {
    let rest = '';

    stream.on('data', chunk => {
      const lines = (rest + chunk).split('\n');

      rest = lines.pop();
      for (const line of lines) process.stdout.write(`${tag}${line}\n`);
    });
  }

  child.on('exit', code => {
    if (stopping) return;
    console.log(`${tag}stopped (exit ${code ?? 'signal'}) — stopping the others`);
    stop(code ?? 1);
  });

  console.log(`${tag}${surface.command}${surface.dev?.port ? `  (port ${surface.dev.port})` : ''}`);
});

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
