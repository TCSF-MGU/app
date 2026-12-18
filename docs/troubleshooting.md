# Turn Video 0.1.51 · Vehicle troubleshooting

Use the **last status you saw** to choose a check. A working camera in BMW’s parking screen confirms that the factory view works. It does not establish that the head unit can select an individual side view, deliver its video to Camera 3/4, or show an overlay.

> [!WARNING]
> Test only while parked, with the ignition on. Never rely on this beta to check for traffic. If **C2** appears, the factory camera behaves unexpectedly, or the wrong side appears, cancel the signal and stop testing. Do not bypass parking safeguards or force a camera session.

## Start with a controlled comparison

1. **Confirm the equipment.** This build targets iDrive 7 with factory 360° Surround View. A reversing camera alone does not meet that requirement. Check the available factory views. If a factory view is faulty, resolve that first.
2. **Check installed versions**, not just versions offered by the Store. For this test, use Turn Video and TC CID Background Helper **0.1.51**, Camera 3/4 **0.2.1**, and the official shared Renderer **0.6.26 or newer**. Record the source of each component. If a restart is pending, complete it while parked.
3. **Clear competing views.** Close the factory parking screen normally. Leave factory parking assistance enabled. Close other aftermarket camera previews for this comparison. Confirm hazards are off and **Side cam** is **On**.
4. **Keep the status page visible.** Wait for **Waiting for turn signal**. Use a sustained left indication rather than a brief tap so the signal does not end during setup. Record the status, exact code and elapsed time. Cancel the signal, wait for the previous session to finish, then test the right side under the same conditions.
5. **Change one thing at a time.** Repeat only the failing side after a change. A new signal is needed for another attempt. The app does not continuously retry a failed request while the same direction remains active.

## Find your symptom

| What you see | What it narrows down | What to try next |
|---|---|---|
| No Turn Video page or the app exits immediately | The app may not have started. Camera and overlay checks come later. | Check the installed App version, installation errors and pending restart. Record whether other Store apps open. |
| **Disabled** or **Settings not saved** | The switch is off or the app could not read or save its settings. | Enable Side cam while parked. Reopen the page and check whether the setting persisted. |
| **Starting** or **Signal unavailable** persists | The light service may be unavailable or its subscription may have failed. | Confirm the car is awake and ignition is on. Check whether the status changes after the head unit finishes starting. |
| **Waiting for turn signal** never changes | The app may see the service without receiving usable direction events. | Try each side separately with hazards off. If neither reaches Connecting, investigate signal reception before changing video settings. |
| **Paused for hazard lights** remains after hazards are off | One light notification may still report hazards, or the status text may be stale. | Confirm both indicators are off, then test one fresh turn. Note whether it starts a session. Do not disable hazard detection. |
| **Factory parking view** | Factory parking has priority. | End the factory view normally. Wait for it to close, then start a new turn. |
| **Connecting** followed by **Side camera unavailable** | A direction was accepted. Setup can still fail before the camera is requested. | Record the code in brackets and how long Connecting lasted. Use the code table below. |
| **Left camera active** or **Right camera active**, but no usable image | The renderer reported a visible layer. That does not verify the picture content. | Record whether the screen shows no overlay, a black rectangle, a frozen frame or a cropped picture. Try the layout comparison below. |
| The picture appears, then disappears | A short signal may have ended, parking may have taken priority, or frames may have stopped. | Note whether the signal was still active and whether parking appeared. Record the first new status or code. |
| Only one side works | The two directions may fail at different stages. | Compare whether **both** reach Connecting. If only one does, check direction events. If both do, compare the reported view and first-frame status for each. |
| The sample picture works but live video does not | The settings preview uses a bundled image. | Diagnose the live signal and video path separately. The sample does not test the receiver. |
| Adjust or Save does nothing while parked | Controls need a fresh speed reading of zero, at most three seconds old. | Wait for a valid stationary reading. If the controls stay locked, record the message. Do not simulate a speed reading. |

## Compare the two display modes

With the turn signal off, press **Adjust** until **Display mode** is selected. Press **−** for **Fixed layout**, then **Save**. Wait for the saved confirmation and start a fresh turn. End the signal before switching back with **+** for **Full-screen overlay**. Save and repeat on the same side.

- **Only Fixed layout works.** In Full-screen overlay, select **Recenter**, press **−** or **+**, set **Size** to 75% and **Corners** to zero, then save. Retest before adjusting one value at a time. This points toward placement or layout negotiation. It does not prove a specific screen defect.
- **Neither mode works.** Both modes check the Helper version in 0.1.51. Fixed layout skips custom geometry, not the version check. Follow the code or last status.
- **Both work, but the image is misplaced.** Record size, X, Y, corner radius and the display’s reported resolution if known. Fixed layout ignores custom size, position and corners.

## Read the fault code

Codes identify a stage, not a confirmed root cause. In particular, a first-frame timeout can look like a camera or rendering error.

| Code | Meaning and next check |
|---|---|
| **H1** | Helper connection failed or closed early. Check that the Helper is installed and any pending restart has completed. |
| **H2** | Helper command or layout negotiation failed. Verify the App and Helper pair, then compare Fixed layout. |
| **H3** | Helper is busy. Cancel the previous turn, close competing previews and let the session end before retrying. |
| **H4** | The running Helper failed the version handshake. Check the installed version and source. A version offered by the Store may not be running yet. |
| **C1** | Camera state or request failure. Check factory parking first. A stale or unfamiliar camera state can prevent the app from sending any request. |
| **C2** | **Stop testing.** The app could not confirm camera release. Record the preceding event and code. Do not keep triggering the camera. |
| **V1** | The receiver was unavailable, the shared video data was invalid, or frames stopped advancing. Verify Camera 3/4 and compare left with right. |
| **R1** | Renderer reported an unsupported logical screen size. Record the reported width and height. The physical panel size in inches is not sufficient. |
| **R2** | Renderer connection or video-layer capability check failed. Verify the official Renderer version, update source and restart status. |
| **R3** | Layer placement, frame submission or display failed. Check whether a first frame arrived before blaming the renderer. Try Fixed layout. |
| **E1** | Unclassified failure. Capture the exact text and the last successful step. |

## If Renderer cannot update

Remove older USB installation media and refresh both the built-in Store and the TCSF-MGU/app Releases source. The 0.1.51 catalog no longer supplies a separate Renderer. A compatible installed copy can remain in use. If another app requires a higher version, look for the update under the built-in source. If it is still blocked, record the listed sources and exact refusal. Do not force removal of the shared renderer or install an older USB backup over it.

## Optional checks for developers

If you already have diagnostic logs, follow one session ID and side. No shell access is needed for the checks above.

| Last evidence | What to inspect |
|---|---|
| No `CID turn detected` | Look for subscription warnings for `StatusFunctionsIndicators` and `StatusFunctionsIndicators2`. The app can retain the first direction source. |
| Turn detected, no `guard-clear` | Check the ICAM application, mode, perspective and freshness. An unknown state blocks the request. |
| `guard-clear` | Look for both `receiver-ready` and `renderer-ready helper`. They can arrive in either order. |
| `icam-start` without `icam-confirmed` | Check the actual returned perspective against the requested side, 3 for left or 4 for right. Do not force another perspective. |
| `icam-confirmed` without `first-frame-submitted` | Look for receiver messages about missing, invalid or stalled frames. The current path expects 1088 × 408 I420 frames in three slots. |
| `first-frame-submitted` without `on-screen` | Compare the two layouts and check renderer state or parking takeover. |

Timing clues in this build include a 10.5-second camera preflight limit, a 7.5-second receiver readiness timeout and a 6.5-second first-frame limit after camera confirmation. These timers start at different events and some overlap. Elapsed time alone cannot identify the failed component.

[Signal handling](../apps/turn-video/javascript/turn-link.js) · [Camera checks](../apps/turn-video/javascript/parking.js) · [Session logic](../review/apps/turn-video/javascript/pilot.js) · [Video receiver interface](../apps/turn-video/javascript/video-link.js) · [Helper](../review/native/cid-helper/files/daemon.js)

## Report a reproducible case

[Open a TCSF-MGU issue](https://github.com/TCSF-MGU/app/issues/new) and paste the following. Remove VINs, account details, addresses, location data and credentials from screenshots and logs. A short excerpt from one session is enough.

~~~text
Vehicle model / model year / iDrive software:
Factory 360° views working:
App / Helper / Camera 3/4 / Renderer installed versions and sources:
Store / Updater versions and any pending restart:
Last working version and what changed:
Left signal — status sequence, elapsed seconds, exact code:
Right signal — status sequence, elapsed seconds, exact code:
Fixed layout vs full-screen overlay:
Image absent, black, frozen, cropped or briefly visible:
Changes already tried and results:
~~~
