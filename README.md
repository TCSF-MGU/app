# TCsF Turn Video

**iDrive 7 · 0.1.51 Beta · Factory 360° Surround View required**

Based on **Side View**, TCsF Turn Video shows the left or right side camera on the BMW center display when you signal a turn. The camera appears over the current screen and closes when you cancel the signal. Factory parking views take priority.

> [!WARNING]
> **Vehicle compatibility varies.** Some models and software versions have not been tested. On these vehicles, the video feed may be temporarily unavailable even when the app detects the turn signal. You may need to troubleshoot the setup yourself and adjust it to match your vehicle’s camera equipment and head unit software.
>
> This release has passed offline checks only. Test while parked. **C2** means the app could not confirm that the camera session ended. Cancel the turn signal and stop testing. Do not repeatedly trigger the camera.

## How it works

![The app detects a turn, checks camera availability and prepares the display layer. Camera 3/4 sends the selected ICAM feed through shared memory to the official renderer for display on the center screen.](docs/turn-video-architecture.svg)

The app waits for both the receiver and the display layer to be ready before requesting a camera view. The Store manages installation and updates. Video stays on the vehicle.

[View full-size diagram](docs/turn-video-architecture.svg) · [Source and build instructions](SOURCE.md) · [App](apps/turn-video) · [Helper](native/cid-helper) · [Formatted JavaScript](review)

## Install or update

[Download the 0.1.51 USB package](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-Turn-Video-v0.1.51-Beta-MGU-USB.zip) · [Release notes](https://github.com/TCSF-MGU/app/releases/tag/catalog)

1. Remove older USB media. Refresh the built-in MGU Store and the `TCSF-MGU/app` Releases source.
2. Use the official Store's shared Renderer (`mgu-render` 0.6.26 or later). If a compatible version is already installed, keep it. For offline installation, install Renderer and `mgu-deploy` 0.7.0 or later beforehand.
3. Update **TC CID Background Helper** first, then **Turn Video**, both to **0.1.51**. Use the original installation source for each. If the Store shows a pending restart, restart the head unit while parked.

## Uninstall

Remove Turn Video first. Remove TC CID Background Helper only if no other app needs it. Leave the shared Renderer installed.

## On-screen fault codes

Open **Turn Video** and check **Status** after a failed turn signal test while parked. The app normally shows **Side camera unavailable [code]**. H4 has its own message. Note the exact code, the affected side and whether the status reached **Connecting**.

**A missing component does not always produce a code.** The Store may block installation before the app starts. During a preview, the first failure can hide later ones. A code identifies where the attempt stopped, not proof that a component is missing.

| Code | What happened | First check |
|---|---|---|
| **H1** | The app could not connect to the Helper, or the connection closed before it was ready. | Check that TC CID Background Helper is installed. Complete any pending restart while parked. |
| **H2** | The Helper rejected a command or the layout handshake failed. | Check the App and Helper versions. Compare Fixed layout with Full-screen overlay. |
| **H3** | The Helper is already handling another session. | Cancel the signal and let the previous preview close before trying again. |
| **H4** | The running Helper returned an unsupported or unrecognized version response. | The screen says **Update Helper 0.1.50+ [H4]**. The 0.1.51 Store package requires Helper **0.1.51 or newer**. Check the installed version and pending restart. |
| **R1** | The renderer reported unsupported logical display dimensions. | Record the reported width and height if available. Panel size in inches is not enough. |
| **R2** | The Helper could not connect to Renderer, lost the connection, or could not obtain a video layer. | Check the official Store’s shared Renderer, version **0.6.26 or newer**. Do not force removal. |
| **R3** | Layer placement, frame submission or display failed. A first-frame timeout can also appear here. | Note whether a picture ever appeared. Compare the same side in Fixed layout. |
| **V1** | Camera 3/4 was unavailable or video frames were missing, invalid or stalled. | Check the installed receiver version (**0.2.1** for this release). Compare left and right. |
| **C1** | The factory camera state was unavailable or unsuitable, or the requested view failed. | Check factory Surround View, then close the parking screen normally. This can occur before any camera request. |
| **C2** | The app could not confirm that the camera session ended. | **Cancel the signal and stop testing.** Do not repeatedly trigger the camera or force a release. |
| **E1** | The error did not match a more specific category. | Record the preceding status, side, software version and time to failure. |

**No code?** If the status stays at **Waiting for turn signal**, the app may not be receiving direction events. **Signal unavailable**, **Paused for hazard lights** and **Factory parking view** are separate status messages. A cancelled turn may return directly to the waiting state.

If you need help adapting the code, give your coding agent the exact status, vehicle model and year, iDrive software version, installed component versions and results for each side. Ask it to review a [separate source copy](SOURCE.md) and test changes offline. Omit your VIN and personal information.
