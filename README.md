# TCsF 转向视频

[0.1.51 源码与构建说明 / Source and build](SOURCE.md) · [App](apps/turn-video) · [Helper](native/cid-helper) · [易读副本 / Formatted JS](review)

[发布页面与历史版本](https://github.com/TCSF-MGU/app/releases/tag/catalog)

## 0.1.51 Beta · 共用官方渲染器 / Shared official renderer

[下载 0.1.51 USB 安装包 / Download USB package](https://github.com/TCSF-MGU/app/releases/download/catalog/TCsF-Turn-Video-v0.1.51-Beta-MGU-USB.zip)

仅供配有原厂 360° 的 ID7 车辆停车测试。已完成离线测试，尚未实车验证。

1. 拔掉旧安装盘，刷新内置 MGU Store 和 TCSF-MGU/app 的 Releases 源。使用原安装来源更新 Helper 和 App 至 **0.1.51**。若商店提示等待重启，请停车重启。
2. 新清单和 USB 包均不再提供 Renderer。已安装 mgu-render 0.6.26 或更高版本可直接共用，其他应用需要新版时请通过内置官方源升级。离线安装前需已具备渲染器和 mgu-deploy 0.7.0 或以上。
3. 如果 Renderer 仍显示旧来源且无法升级，请勿强制卸载。请将 Store、Updater、Renderer 版本和来源截图反馈给 TCSF-MGU。旧版 USB 包包含旧渲染器，仅留作备份，请勿用来更新渲染器。
4. 卸载时先移除转向视频，再移除不再被依赖的 TC CID Background Helper。保留共享渲染器。H4 请核对 Helper 版本与重启状态。出现 C2 请停止测试。

For parked testing only on ID7 with factory surround view. Offline tests only. Remove older USB media and refresh both the built-in Store and TCSF-MGU/app Releases. Upgrade Helper and App to **0.1.51**. This catalog and USB package no longer bundle Renderer. Use the built-in official source for Renderer 0.6.26+ and future upgrades. Offline installation requires Renderer and mgu-deploy 0.7.0+ already installed. Remove the app before removing an unused Helper. Keep the shared renderer installed. Please report migration issues to TCSF-MGU, including the installed versions and sources. Do not force removal or use older USB backups to update Renderer. Stop testing on C2.
