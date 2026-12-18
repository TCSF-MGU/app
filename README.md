# TCsF Turn Video

**iDrive 7 · 0.1.51 Beta · Factory 360° Surround View required**

Based on **Side View**, TCsF Turn Video shows the left or right side camera on the BMW center display when you signal a turn. The camera appears over the current screen and closes when you cancel the signal. Factory parking views take priority.

> [!WARNING]
> **Vehicle compatibility varies.** Some models and software versions have not been tested. On these vehicles, the video feed may be temporarily unavailable even when the app detects the turn signal. You may need to troubleshoot the setup yourself and adjust it to match your vehicle’s camera equipment and head unit software.
>
> This release has passed offline checks only. Test while parked. **C2** means the app could not confirm that the camera session ended. Cancel the turn signal and stop testing. Do not repeatedly trigger the camera.

## Troubleshoot your vehicle

### Windows Log Analyzer v1.0

[Download the Windows tool and source](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-SideView-Log-Analyzer-Windows-v1.0.zip) · [Review the C# source](tools/windows/SideViewCheck.cs)

**For Windows PCs only.** This unsigned utility reads exported logs locally. It cannot connect to the car or collect logs. Do not install the ZIP on your head unit.

1. Extract the ZIP and open `SideViewCheck.exe` on Windows x64 with .NET Framework 4.8. Try `Example.log` for a simulated case.
2. Enter your vehicle details without a VIN, then open your own exported text log. Compare the left and right camera timelines.
3. Save `Report.txt` and `Agent-Task.md`. Review and redact the task before sharing it with your coding agent. If you have no log, use `No-Log-Task.md` instead.

The ZIP includes the source, build script and offline tests. SHA-256 for the ZIP is `adb71e3b266d4f42190e775b273cc2369f38ec540397677ac4254c8ee90fc827`.

### Browser self-check

[Download the offline camera check](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-Side-Camera-Check.html) · [Full troubleshooting guide and fault codes](docs/troubleshooting.md) · [Tool source](tools/side-camera-check.html)

Save the HTML file on your computer and open it in a browser. Choose the symptom and fault code, then enter the installed versions if known. You can also paste a short log excerpt. The tool works offline, does not access the car and excludes raw logs from the support summary. Do not install it on the head unit.

| What you see | First check |
|---|---|
| Still waiting when you signal | Check that Side cam is on. Compare left and right with hazards off. |
| Connecting, then unavailable | The app detected a turn. Record the code and how many seconds passed. |
| Active but black or frozen | Compare Fixed layout and Full-screen overlay on the same side. |
| Only one side works | Note whether both sides reach Connecting. A trigger failure and a missing video frame need different checks. |
| Settings cannot be saved | A fresh zero-speed reading is required even when the vehicle is parked. |

## How it works

![The app detects a turn, checks camera availability and prepares the display layer. Camera 3/4 sends the selected ICAM feed through shared memory to the official renderer for display on the center screen.](docs/turn-video-architecture.svg)

The app waits for both the receiver and the display layer to be ready before requesting a camera view. The Store manages installation and updates. Video stays on the vehicle.

[View full-size diagram](docs/turn-video-architecture.svg) · [Source and build instructions](SOURCE.md) · [App](apps/turn-video) · [Helper](native/cid-helper) · [Formatted JavaScript](review)

## Install or update

[Download the 0.1.51 USB package](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-Turn-Video-v0.1.51-Beta-MGU-USB.zip) · [Release notes](https://github.com/TCSF-MGU/app/releases/tag/catalog)

1. Remove older USB media. Refresh the built-in MGU Store and the `TCSF-MGU/app` Releases source.
2. Use the official Store's shared Renderer (`mgu-render` 0.6.26 or later). If a compatible version is already installed, keep it. For offline installation, install Renderer and `mgu-deploy` 0.7.0 or later beforehand.
3. Update **TC CID Background Helper** first, then **Turn Video**, both to **0.1.51**. Use the original installation source for each. If the Store shows a pending restart, restart the head unit while parked.

## If no video appears

- Check that the factory surround view works. Close the parking view and test each turn signal separately while parked.
- For **H4**, check the installed Helper version and any pending restart. For **C2**, stop testing because the app could not confirm that the camera session ended.
- If Renderer updates are blocked, keep the shared Renderer installed. Do not force removal or use an older USB backup to update it.
- [Report problems to TCSF-MGU](https://github.com/TCSF-MGU/app/issues) with the vehicle model, head unit software version, fault code, and installed versions and sources of Store, Updater, and Renderer. Remove personal details from screenshots.

## Uninstall

Remove Turn Video first. Remove TC CID Background Helper only if no other app needs it. Leave the shared Renderer installed.
