# FieldVisit

Offline-first visit tracker for the **Works without signal** mobile assessment. Field agents can log shop visits without a connection, review today's visits, and see whether each saved visit has synchronized.

## Features

- Two focused screens: today's visits and a visit form.
- Visits are written to device storage before success feedback or sync starts.
- Today's list uses the device's local date; older unsynced visits remain stored and eligible for sync.
- Per-visit pending, syncing, synced, and failed status with manual retry.
- Automatic sync at startup, after saving, and when connectivity returns; automatic attempts are bounded.
- Deterministic mock failures and focused sync tests.

## Technology stack

- React Native Community CLI 0.89.1 and TypeScript 6.
- React Navigation 7 (native stack) for the two app screens.
- Zustand 5 for application state.
- AsyncStorage 3 for persistent local visit data.
- NetInfo 12 for connectivity changes.
- Jest 29 for synchronization and storage regression tests.
- A local TypeScript mock API for deterministic sync success and failure simulation.

## Requirements and setup

- Node 22.13 or newer (Node 22.23.4 was used during setup).
- JDK 17, Android Studio/SDK and an Android emulator or device. The template uses compile/target SDK 37, build tools 37, and Gradle 9.4.1. The setup machine had SDK platforms/build tools through 37.
- On macOS, install Xcode and CocoaPods to build iOS.

Install dependencies and launch Android:

```sh
npm install
npm run android
```

Start Metro separately if needed: `npm start`. On Windows PowerShell where script execution blocks `npm.ps1`, use `npm.cmd` in place of `npm`.

For iOS, from macOS run `npm run ios` (install pods first if your environment requires it).

## Checks

```sh
npm test -- --runInBand
npx tsc --noEmit
npm run lint
```

Android build/run verification requires an emulator or connected device. `npm run android` builds and installs the app.

## Architecture

```text
src/
  components/  visit card and status presentation
  hooks/       NetInfo subscription and startup hydration
  screens/     today's visits and visit form
  services/    serialized storage, mock API, sync runner
  store/       Zustand UI state and visit actions
  types/       visit and status types
  utils/       local-date filtering
```

AsyncStorage is the source of truth. `storageService.mutateVisits` serializes the complete read-modify-write operation: each mutation reads the latest persisted collection inside the queue, applies one change, and persists it before returning. A failed operation is returned to its caller while the queue is recovered for the next mutation. Zustand is updated only with the successfully persisted collection. The single sync runner uses this same mutation path for each status change, so a new visit cannot be overwritten by an older sync snapshot. A leftover `syncing` record is recovered as pending on startup. Connectivity is a signal to try; request failures are still handled. A network drop during a mock request returns that visit to pending for a later connection.

Automatic sync makes up to three total attempts per visit: the original request, then retries after 500 ms and 1,000 ms. A failed visit stays on the device after the third attempt. Manual retry resets that visit's counter and makes one request; this keeps a user-initiated retry bounded and immediately understandable. Pending records are scanned without filtering by date.

## Development-Only Sync Testing

The **DEV · Sync testing** controls let evaluators verify synchronization and retry behavior without modifying the source code. On the Today's Visits screen in a development build, expand the **DEV · Sync testing** panel. It is rendered only when React Native's `__DEV__` is true and is excluded from release builds.

To demonstrate the flows, first make sure there are no other pending visits, choose a failure option, then create one visit:

- **Fail next 1** fails its first request; automatic retry should then sync it successfully.
- **Fail next 3** fails all three automatic attempts and leaves the visit Failed. Tap **Retry sync** on that visit to recover it with a fresh request.
- **Reset failures** clears any remaining simulated failures without starting sync. **Normal sync** also clears failures and starts syncing pending visits.

The failure counter is in-memory and resets when the app restarts. The local mock does not send data to a server or simulate server-side idempotency.

If connectivity drops during a mock request, the visit returns to Pending and is eligible after connectivity returns. The mock itself cannot model whether a real server accepted a request before the connection dropped.

Offline simulation: disable Wi-Fi/mobile data in Android quick settings or use the emulator's network controls. Re-enable connectivity to trigger pending sync.

## Trade-offs and limitations

- AsyncStorage is unencrypted key-value storage. It suits this small assessment dataset, not sensitive production data or large collections.
- The mock endpoint is local, has no server idempotency key, and cannot prove exactly-once delivery. The in-process runner prevents duplicate concurrent calls within one app process.
- A real request accepted by a server before the response is lost would need backend idempotency in production.
- There is no deletion/edit flow, authentication, real backend, photo capture, or background sync while the OS has suspended the app.
- Failure simulation resets on restart by design.

## Future improvements

- Replace the stub with an idempotent API and durable request diagnostics.
- Consider SQLite for larger datasets, migrations, and stronger transactional guarantees.
- Add background sync and optional photo attachment after validating the core workflow.

## Manual checklist

- Save a visit online and offline; confirm it appears only after local persistence.
- Close/reopen the app and confirm saved visits remain.
- Restore connectivity and confirm pending visits sync, including visits from earlier dates.
- Trigger deterministic failures; verify bounded retries and manual retry.
- Check blank shop validation, saving feedback, empty/loading states, and storage error handling.
- Restart with a persisted `syncing` record and confirm it becomes eligible again.

## Manual testing summary

On a physical Android device, I tested online visit creation, multiple offline visits, offline status, persistence across restart while offline, automatic sync after reconnecting, pending and total counts, one simulated request failure followed by automatic success, three failures followed by manual retry, and persistence of synced status after restart. The final device check showed 9 visits and 0 pending, with no observed duplicate or missing records.

## How I Used Codex

Codex helped review the assessment requirements and refine the implementation plan, implement the offline-first app, review synchronization and retry behavior, identify and fix the concurrent storage mutation race, add regression tests and development-only failure controls, and run final technical checks. I reviewed the implementation decisions and performed the manual tests on a physical Android device.
