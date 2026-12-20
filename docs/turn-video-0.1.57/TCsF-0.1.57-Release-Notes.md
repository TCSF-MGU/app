# TCsF 转向视频 Beta 0.1.57 / TCsF Turn Video Beta 0.1.57

**发布状态 / Availability:** 0.1.57 已在一辆车上通过 USB 测试。本页先公开更新说明和演示图；应用商店暂未切换到 0.1.57。正在核对摄像头接收器 0.2.4 的对应源码，现有商店版仍可使用。  
0.1.57 passed a USB test on one vehicle. This page publishes the changes and previews; the Store catalog has not switched to 0.1.57. The matching source for camera receiver 0.2.4 is still being verified.

## 更新内容
- 首页仅保留侧摄开关、状态、设置入口及 EN / 中文切换。双闪时显示「双闪已暂停」，正常暂停不显示故障码。
- 设置直接分为三类：**浮窗位置设定**（布局模式、尺寸、X / Y 坐标、圆角和恢复居中）、**画面剪切**（独立调整左、右摄像头）、**画面帧率**（15 / 20 / 30 FPS）。
- 调节按钮直接标明方向，例如「左移 / 右移」，设置页即时更新 E30 示意图。仅停车时可修改和保存，设置在下次打灯时生效。
- 支持触屏的配置可直接点选，不支持时仍可使用原车底栏及 iDrive 旋钮。关灯自动收起，原厂泊车界面优先。
- 已完成桌面测试，且一辆实车通过 USB 测试。目前未验证所有车型和线上覆盖升级。

## What's new
- The home page keeps the side-camera switch, current status, Settings and the EN / 中文 language control. Hazard lights pause the side view without showing a fault code.
- Three settings categories: **Overlay Position** for layout mode, size, X/Y position, corner radius and recentering; **Image Crop** for independent left and right camera adjustments; **Frame Rate** for 15, 20 or 30 FPS.
- Adjustment buttons show the actual direction, and the E30 illustration updates immediately. Change and save settings while parked; changes apply on the next turn signal.
- Direct touch is available on compatible configurations, with the native button bar and iDrive controller as fallback. The view closes when the signal turns off and yields to the factory parking view.
- Desktop checks and a USB test on one vehicle passed. Compatibility across vehicles and in-place Store upgrades have not been verified.

**兼容性 / Compatibility:** BMW iDrive 7 (MGU)，原厂 360° 影像、点火运行。/ BMW iDrive 7 (MGU) with factory 360° surround view and ignition on. The E30 graphics are settings illustrations, not live footage.

## 英文界面演示 / English interface preview

![Home and Settings](TCsF-0.1.57-English-Home-and-Settings.png)

![Overlay Position, Image Crop and Frame Rate](TCsF-0.1.57-English-Position-Crop-FPS.png)
