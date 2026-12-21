# Mobile standards

> **Purpose**: rules for any mobile surface of a workspace: platform-neutral first, then per
> platform. Read with `docs/reference/stacks.md` (which lists the generators).
> **Audience**: agents. **Committed**: yes. **Maintained by**: agents.
> Re-verify before relying on a command. Lines starting `UNVERIFIED:` were not confirmed
> against official docs when written; `verify:` lines name the page to check.

## 1. Platform-neutral rules

### Structure
- Use the framework's official generated layout and keep it; add feature folders inside it rather than inventing a new tree. Shared business logic and API types go in a workspace package, UI stays in the app.
- One source of truth for API contracts (a shared package or generated client). Never copy types by hand.
- Environment config per build variant (debug/staging/release), never branching on hard-coded URLs.

### Navigation
- Use the framework's own navigator (see per platform). Every screen is reachable by a URL/route so deep links and state restoration work.
- Back behaviour must match the platform: Android system back, iOS edge-swipe. Never trap the user.

### State
- Server state (fetched data) and UI state (form input, toggles) are separate. Prefer the framework's documented approach before adding a library.
- Persist only what must survive a restart; everything else is derived.

### Accessibility (mandatory)
- Every interactive element has a spoken label and role: VoiceOver (iOS) and TalkBack (Android) must read a meaningful name, state and hint. Decorative images are hidden from the accessibility tree.
- Touch targets: at least 44 x 44 pt on iOS and 48 x 48 dp on Android, including spacing between neighbours.
- Dynamic type / font scaling: text follows the system size setting; layouts must reflow, not clip or truncate, at the largest accessibility size. No fixed-height text containers.
- Contrast: 4.5:1 for body text, 3:1 for large text and UI components; verify in light and dark appearance.
- Reduced motion: honour the system "reduce motion" setting; no essential information conveyed by motion or colour alone.
- Test with the screen reader on a real device before release, not only with lint rules.

### Performance
- Startup: render a first screen quickly; defer non-essential work (analytics, prefetch) until after first paint; keep the splash short and branded only as the platform recommends.
- Lists: always use the virtualised list primitive (never `map` over thousands of items in a scroll view); give items stable keys and fixed or estimated heights where the API allows.
- Images: request correctly sized images, cache them (disk + memory), use modern formats, lazy load off-screen.
- Bundle/app size: audit dependencies, strip unused assets, enable the release shrinking/minification the platform provides, measure size per release.
- Measure on a low-end real device, not only a flagship or simulator.

### Secure storage for tokens
- Tokens and secrets go in the OS secure store (iOS Keychain, Android Keystore-backed storage), never in plain preferences, async storage, files or logs.
- Short-lived access token + refresh token; clear both on sign-out; never ship API secrets in the app binary (anything in the bundle is public).
- Use the framework's official secure-storage module (see per platform).

### Deep links
- Prefer verified HTTPS links (iOS Universal Links, Android App Links) over custom schemes; host the association files (`apple-app-site-association`, `assetlinks.json`) on the web origin.
- Validate every incoming link parameter as untrusted input. Authenticated destinations must route through sign-in and resume.

### Offline behaviour
- Assume the network fails. Show cached content with a clear stale/offline indicator; queue writes and retry with back-off; make writes idempotent.
- Never block the whole UI on connectivity; surface errors with a retry action.
- Test by toggling airplane mode on a device or emulator, not only by mocking.

### Store-review pitfalls
- Privacy: declare data collection accurately (App Store privacy labels, Play Data safety form); provide a privacy-policy URL.
- Account deletion: if the app lets users create an account, it must let them delete it in-app (both stores require this).
- Login: if you offer third-party social sign-in on iOS, check the current App Store rules on equivalent options (verify: https://developer.apple.com/app-store/review/guidelines/).
- Permissions: ask in context, with a purpose string; request only what you use; the app must work when declined.
- Payments: digital goods generally must use the store billing system (verify the current rules on each store's policy page).
- Crashes, placeholder content, broken links and demo logins missing from review notes are the commonest rejections: supply a working test account.
- Target the API level / SDK the store currently requires (verify on Play Console and App Store Connect docs, not here).

---

## 2. Expo / React Native
- Structure and navigation: file-based routing with Expo Router (`app/` directory); layouts per folder (verify: https://docs.expo.dev/router/introduction/).
- State: React state/context first; add a store library only when needed.
- Accessibility: `accessibilityLabel`, `accessibilityRole`, `accessibilityState` props; check `allowFontScaling` stays on (verify: https://reactnative.dev/docs/accessibility).
- Lists: `FlatList` or `SectionList` (or FlashList); avoid `ScrollView` for large data (https://reactnative.dev/docs/optimizing-flatlist-configuration).
- Images: `expo-image` for caching (verify: https://docs.expo.dev/versions/latest/sdk/image/).
- Secure storage: `expo-secure-store` (verify: https://docs.expo.dev/versions/latest/sdk/securestore/).
- Deep links: scheme and universal links configured in app config (verify: https://docs.expo.dev/linking/overview/).
- Install native libraries with `npx expo install <pkg>`, keep dependencies aligned with `npx expo-doctor`.
- Dev server: `npx expo start`, port 8081 (verified in the Expo CLI reference).
- Open an emulator/simulator: from the dev server press `a` (Android) or `i` (iOS); also `npx expo start --android` / `--ios` and `npx expo run:android` / `run:ios` for native builds. UNVERIFIED: exact flags in the current CLI reference, check https://docs.expo.dev/more/expo-cli/ and https://docs.expo.dev/get-started/set-up-your-environment/.

## 3. Flutter
- Structure and navigation: the generated `lib/` tree; organise by feature; official routing guidance at https://docs.flutter.dev/ui/navigation (a declarative router package is the documented route for deep links).
- State: follow https://docs.flutter.dev/data-and-backend/state-mgmt/options (start with `ValueNotifier`/`ChangeNotifier`, add a package when needed).
- Accessibility: `Semantics` widget, `semanticsLabel`, minimum tap target guidance at https://docs.flutter.dev/ui/accessibility ; use `MediaQuery` text scaling and test with large fonts.
- Performance: `ListView.builder`, `const` widgets, profile with DevTools in profile mode (https://docs.flutter.dev/perf).
- Images: `cached_network_image` (community package, UNVERIFIED as official) or `Image.network` with `cacheWidth`.
- Secure storage: `flutter_secure_storage` (community package, UNVERIFIED as official; Keychain/Keystore under the hood).
- Commands (verified in the CLI reference): `flutter emulators` lists and launches emulators; `flutter devices` lists targets; `flutter run -d <device>`; `flutter analyze`; `flutter test`; `flutter build <target>`.
- Launch an emulator: `flutter emulators --launch <emulator-id>`; then `flutter run -d <device-id>`. UNVERIFIED: the `--launch` flag spelling, check `flutter emulators --help`.

## 4. Native Android (Kotlin + Compose)
- Structure and navigation: single-activity app, Navigation Compose, modules per feature/layer (https://developer.android.com/topic/architecture ; https://developer.android.com/develop/ui/compose/navigation).
- State: unidirectional data flow, `ViewModel` + `StateFlow`, state hoisting in composables.
- Accessibility: `contentDescription`, `Modifier.semantics`, 48 dp minimum touch targets, `sp` for text, run the Accessibility Scanner and TalkBack (https://developer.android.com/guide/topics/ui/accessibility).
- Performance: `LazyColumn` with stable `key`s, Baseline Profiles for startup, R8 shrinking for release (https://developer.android.com/topic/performance).
- Images: a Compose image loader with caching (Coil is the common choice, UNVERIFIED as official).
- Secure storage: Android Keystore, with the documented encrypted-storage approach (verify current guidance: https://developer.android.com/privacy-and-security/keystore).
- Deep links: App Links with `assetlinks.json` (https://developer.android.com/training/app-links).
- Emulator (Android command-line tools, verified in the emulator reference and `adb` reference):
  - Create an AVD: `avdmanager create avd -n <name> -k "system-images;<api>;<variant>;<abi>"` (install the image first with `sdkmanager`).
  - List AVDs: `emulator -list-avds`.
  - Start one: `emulator -avd <name>` (add `-no-snapshot` or `-wipe-data` to start clean; `-wipe-data` is documented).
  - Check it is up: `adb devices`; install an APK: `adb install <file.apk>`.
  - Hardware acceleration check: `emulator -accel-check`.
  - On Linux the emulator needs KVM; check with the accel-check command.

## 5. Native iOS (SwiftUI)
- Structure and navigation: `NavigationStack` with typed paths; one scene per feature (https://developer.apple.com/documentation/swiftui/navigationstack).
- State: `@State`, `@Observable`/`@Bindable`, environment values; keep views small.
- Accessibility: `.accessibilityLabel`, `.accessibilityHint`, traits; Dynamic Type via system fonts and `@ScaledMetric`; 44 pt minimum targets; Accessibility Inspector (verify: https://developer.apple.com/documentation/accessibility).
- Performance: lazy stacks (`LazyVStack`, `List`), avoid heavy work in `body`, profile with Instruments.
- Secure storage: Keychain Services (https://developer.apple.com/documentation/security/keychain-services).
- Deep links: Universal Links with the `apple-app-site-association` file.
- Simulator, command line (macOS with Xcode only): `xcrun simctl list devices` to list, `xcrun simctl boot <udid>` to start, `open -a Simulator` to show it, `xcrun simctl install booted <App.app>`, `xcrun simctl launch booted <bundle-id>`. UNVERIFIED: subcommand syntax was not fetched from the official page (it is JavaScript-rendered); confirm with `xcrun simctl help`.
- iOS simulators do not exist on Linux or Windows. Only Android emulators run there. iOS builds, signing and simulator runs need macOS; on other hosts use a macOS CI runner or a remote Mac.

## 6. Kotlin Multiplatform / Compose Multiplatform
- Follow the official wizard project layout (`shared` code plus platform app modules) (verify: https://kotlinlang.org/docs/multiplatform/).
- Navigation, state, accessibility: Compose semantics apply (see Android); iOS UI follows the iOS rules above.
- Run Android through Gradle install tasks and the Android emulator steps above; iOS targets build only on macOS.

## 7. Ionic / Capacitor
- A web app wrapped in a native shell: web framework rules apply inside; the native projects are generated with `npx cap add android|ios` and kept in sync with `npx cap sync` (verified).
- Secure storage: use a secure-storage plugin (Keychain/Keystore backed), never `localStorage` for tokens.
- Accessibility: web accessibility rules plus the platform touch-target sizes above; test with TalkBack/VoiceOver in the webview.
- Open on an emulator/simulator: `npx cap run android|ios` or `npx cap open android|ios` to use Android Studio/Xcode (verify: https://capacitorjs.com/docs/cli/commands/run ; the page was not fetchable when written).
- iOS steps require macOS.

## 8. Checklist before a release build
- Screen reader pass on both platforms; largest text size pass; reduced motion on; dark mode pass.
- Offline pass (airplane mode) on a real device; deep link pass from a cold start.
- No secrets in the bundle; tokens only in the secure store; release shrinking enabled; size recorded.
- Store forms (privacy, data safety), test account in review notes, account deletion path present.
