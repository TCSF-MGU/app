# 0.1.51 源码与构建 / Source and build

| 组件 Component | 文件 Files |
|---|---|
| 转向视频 App | [入口](apps/turn-video/javascript/app.js) · [转向信号](apps/turn-video/javascript/turn-link.js) · [摄像头](apps/turn-video/javascript/sideview-camera.js) · [界面与资源](apps/turn-video) |
| CID Helper | [进程](native/cid-helper/files/daemon.js) · [组件清单](native/cid-helper/component.json) · [服务定义](native/cid-helper/units) |
| 便于阅读的副本 / Formatted copies | [App](review/apps/turn-video/javascript) · [Helper](review/native/cid-helper/files) |
| Camera 3/4 0.2.1 | [对应 C/C++ 源码及编译说明 / Corresponding source and build instructions](https://github.com/TCSF-MGU/app/releases/download/catalog/bimmerhub-cam34-0.2.1-source.tar.gz) |
| Renderer | [MGU Store 官方依赖 / External dependency](https://github.com/robertnisipeanu/mgu-store) |

## 构建与核对 / Build and verify

在仓库根目录使用 Node.js 20 或更高版本和 bsdtar，无需 npm install。使用 GNU tar 的系统请把 BSDTAR 环境变量设为 bsdtar 的路径。

Run from the repository root with Node.js 20+ and bsdtar. Set BSDTAR to the bsdtar executable if tar is GNU tar. No npm packages are required.

~~~sh
node tools/build.cjs
~~~

脚本从 apps/turn-video 和 native/cid-helper 生成两个 tgz，在 build- 开头的新目录中解包比对文件，并模拟三种布局的握手。不会联网、发布或控制车辆。接收器单独构建，请参阅其源码包中的 README。打包时间等元数据会影响压缩包哈希。可将发布包解压后逐个文件比对。

The script builds the two tgz files into a new build- directory, compares the unpacked files and checks three simulated layout handshakes. It does not publish, connect to a vehicle or build the separate receiver. Compare extracted files, as archive metadata such as timestamps may differ.

## 来源与许可 / Provenance and licensing

此快照取自已发布的 0.1.51 App 与 Helper。部分 JS 已压缩，无法恢复原始变量名和注释。review 目录由 Prettier 3.5.3 排版，仅供审阅。构建时使用原始发布文件。未包含 BMW SDK、车辆配置或开发仓库历史。

This snapshot contains the JavaScript and resources shipped in 0.1.51. Some files were already minified. The review directory contains reading copies formatted with Prettier 3.5.3, not the original pre-minification sources. The build uses the shipped files. No BMW SDK is bundled.

本项目基于 Side View 开发，感谢上游项目贡献者。各组件保留原许可。本次公开未为整个仓库另行授予统一许可证。

TCsF Turn Video is based on Side View. Thanks to the upstream contributors. Existing component licenses apply. No new blanket license is granted by this publication.

- [App notices](apps/turn-video/THIRD-PARTY-NOTICES.txt)
- [Helper notices](native/cid-helper/files/NOTICE) · [Renderer client license](native/cid-helper/files/LICENSE.mgu-renderd)
- Camera 3/4 receiver: GPL-3.0-or-later. See COPYING and the vendor notices inside its source archive.
- Receiver source SHA-256: 396b56725622445aeb3731de91192624aca484ce7cae1ff70192c0577326559a
