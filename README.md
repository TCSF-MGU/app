## [MTheme 简体中文实验版 0.16.2](https://github.com/TCSF-MGU/app/tree/mtheme-cn-beta)

**此版本初步测试中，如果有BUG请自主卸载**

在 MGU Store 添加 GitHub 来源 `TCSF-MGU/app`，选择 **Branch → mtheme-cn-beta**。已使用该分支的用户可直接刷新。仅刷新 Releases 看不到此主题。已使用 TC Releases 的用户也可保留现有来源，另加 [TCSF-MGU/MTheme](https://github.com/TCSF-MGU/MTheme) 的 `main` 分支。两个入口提供相同应用，任选一个即可。

保留原版车机端构建和信号检测。中控已汉化，仪表音乐页支持中文歌名、歌手和车机收到的动态歌词，保留原版数字、英文和动效。实际歌词取决于播放器和连接方式。请停车后安装并先停止其他仪表主题。

---

# Meridian仪表主题 CN-beta 0.2.14

iDrive 7 独立仪表主题，支持中英文、音乐卡片大小、长文字滚动、切歌动画和动态歌词。歌词取决于播放器发送的内容。

## 更新内容（相比公开版 0.2.0）

- 左下角里程可选「总里程」「本次加油」「本次行驶」。
- 主题配色可跟随驾驶模式，也可选择原版动态或固定颜色。限速牌可选自动、圆形或长方形。
- 「里程记录」可控制熄火结算，结算信息改在仪表中央窄条显示。
- 音乐卡片默认自动。
- 已知问题：切换驾驶模式时，主题配色会稍有延迟，暂未优化。

在 MGU Store 刷新 TCSF-MGU/app，搜索 Meridian。需要 cluster-render 0.10.0+ 和 waze-on-cluster 0.18.0+。请先停止其他仪表主题。

[USB 安装包](https://github.com/TCSF-MGU/app/releases/download/catalog/Meridian-CN-beta-0.2.14-USB.zip) · [对应源码](https://github.com/TCSF-MGU/app/releases/download/catalog/Meridian-CN-beta-0.2.14-Source.zip) · [原项目](https://github.com/Drake1804/meridian-cluster)

---

# TCsF Turn Video

**iDrive 7 · 0.1.58 Beta · Factory 360° Surround View required**

Based on **Side View**, TCsF Turn Video shows the left or right side camera on the BMW center display when you signal a turn. The camera appears over the current screen and closes when you cancel the signal. Factory parking views take priority.

> [!WARNING]
> **Vehicle compatibility varies.** Some models and software versions have not been tested. On these vehicles, the video feed may be temporarily unavailable even when the app detects the turn signal. You may need to troubleshoot the setup yourself and adjust it to match your vehicle’s camera equipment and head unit software.
>
> This release passed desktop checks and the author's vehicle test (video appeared around the second indicator flash). In-place Store updates have not been tested on a vehicle. Test while parked. **C2** means the app could not confirm that the camera session ended. Cancel the turn signal and stop testing. Do not repeatedly trigger the camera.

## 0.1.58 Beta 更新 / What's new

- 首帧加速：优化转向触发、安全状态复查和首帧提交；作者实车约第二次闪灯出图，实际耗时因车型而异。
- 保留 400 ms 防残帧、双闪暂停及原厂泊车优先。Helper 0.1.54、Cam34 0.2.4 和渲染器依赖均未变化。
- Faster first frame: improved turn-signal handling, camera state checks and frame submission. On the author's vehicle, video appeared around the second indicator flash; timing varies by vehicle.
- The 400 ms stale-frame guard, hazard pause and factory parking priority remain. Helper 0.1.54, Cam34 0.2.4 and the shared renderer requirement are unchanged.

[0.1.58 USB 安装包 / USB package](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-Turn-Video-v0.1.58-FirstFrame-Beta-MGU-USB.zip) · [Release notes](https://github.com/TCSF-MGU/app/releases/tag/catalog)

## 保留的 0.1.57 设置功能 / Retained 0.1.57 settings

| 设置 / Settings | 更新 / Changes |
| --- | --- |
| **浮窗位置设定 / Overlay Position** | 调整布局模式、大小、X / Y 坐标和圆角，一键恢复居中。 / Adjust layout mode, size, X/Y position and corners, or recenter the overlay. |
| **画面剪切 / Image Crop** | 左右摄像头独立调整，E30 示意图即时预览。 / Crop each camera independently and preview changes with the E30 illustration. |
| **画面帧率 / Frame Rate** | 可选 15、20 或 30 FPS。 / Choose 15, 20 or 30 FPS. |

首页保留 EN / 中文切换；支持的车机可直接触控，不支持时可用原车底栏及 iDrive 旋钮。双闪时暂停侧摄，原厂泊车影像优先。停车时保存设置，下次打灯生效。

The home page keeps the EN / 中文 switch. Compatible systems support direct touch; use the native button bar and iDrive controller otherwise. Hazard lights pause the side camera, and factory parking views take priority. Save changes while parked; they take effect on the next turn signal.

[0.1.57 历史更新说明 / Previous release notes](docs/turn-video-0.1.57/TCsF-0.1.57-Release-Notes.md) · [0.1.57 USB 备份 / Previous USB package](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-Turn-Video-v0.1.57-Beta-MGU-USB.zip)

### 英文界面演示 / English interface previews (0.1.57 layout retained)

![Home and Settings](docs/turn-video-0.1.57/TCsF-0.1.57-English-Home-and-Settings.png)

![Overlay Position, Image Crop and Frame Rate](docs/turn-video-0.1.57/TCsF-0.1.57-English-Position-Crop-FPS.png)

## How it works

![The app detects a turn, checks camera availability and prepares the display layer. Camera 3/4 sends the selected ICAM feed through shared memory to the official renderer for display on the center screen.](docs/turn-video-architecture.svg)

The app waits for both the receiver and the display layer to be ready before requesting a camera view. The Store manages installation and updates. Video stays on the vehicle.

[View full-size diagram](docs/turn-video-architecture.svg) · [Receiver 0.2.4 corresponding source](https://github.com/TCSF-MGU/app/releases/download/catalog/bimmerhub-cam34-0.2.4-corresponding-source.tar.gz) · [0.1.51 source and build archive](SOURCE.md)

## Install or update

[Download the 0.1.58 USB package](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-Turn-Video-v0.1.58-FirstFrame-Beta-MGU-USB.zip) · [Release notes](https://github.com/TCSF-MGU/app/releases/tag/catalog)

1. Remove older USB media. Refresh the built-in MGU Store and the `TCSF-MGU/app` Releases source.
2. Use the official Store's shared Renderer (`mgu-render` 0.6.26 or later). If a compatible version is already installed, keep it. For offline installation, install Renderer and `mgu-deploy` 0.7.0 or later beforehand.
3. Install or update **Turn Video 0.1.58** from the refreshed source. If 0.1.57 is already installed with **Helper 0.1.54** and **camera receiver 0.2.4**, only the App needs updating. Keep existing dependencies and settings. Do not uninstall the shared renderer. If the Store shows a pending restart, restart the head unit while parked.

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
| **H4** | The running Helper returned an unsupported or unrecognized version response. | The screen says **Update Helper 0.1.54+ [H4]**. The 0.1.58 Store package requires Helper **0.1.54 or newer**. Check the installed version and pending restart. |
| **R1** | The renderer reported unsupported logical display dimensions. | Record the reported width and height if available. Panel size in inches is not enough. |
| **R2** | The Helper could not connect to Renderer, lost the connection, or could not obtain a video layer. | Check the official Store’s shared Renderer, version **0.6.26 or newer**. Do not force removal. |
| **R3** | Layer placement, frame submission or display failed. A first-frame timeout can also appear here. | Note whether a picture ever appeared. Compare the same side in Fixed layout. |
| **V1** | Camera 3/4 was unavailable or video frames were missing, invalid or stalled. | Check the installed receiver version (**0.2.4** for this release). Compare left and right. |
| **C1** | The factory camera state was unavailable or unsuitable, or the requested view failed. | Check factory Surround View, then close the parking screen normally. This can occur before any camera request. |
| **C2** | The app could not confirm that the camera session ended. | **Cancel the signal and stop testing.** Do not repeatedly trigger the camera or force a release. |
| **E1** | The error did not match a more specific category. | Record the preceding status, side, software version and time to failure. |

**No code?** If the status stays at **Waiting for turn signal**, the app may not be receiving direction events. **Signal unavailable**, **Paused for hazard lights** and **Factory parking view** are separate status messages. A cancelled turn may return directly to the waiting state.

If you need help adapting the code, give your coding agent the exact status, vehicle model and year, iDrive software version, installed component versions and results for each side. Ask it to review a [separate source copy for 0.1.51](SOURCE.md) and test changes offline. Omit your VIN and personal information.
