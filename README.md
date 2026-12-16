# TC-Downloads
TCsF 车机应用公开下载。仅通过 Releases 提供安装包和使用说明。

## 转向视频与后台升级

请在 [发布页](https://github.com/TCSF-MGU/app/releases/tag/catalog) 确认可用版本。主程序与 **TC CID Background Helper** 是两个独立组件。停车后请在 MGU Store 查看各自的已安装版本和来源。使用原安装来源更新，遇到来源冲突请保留报错截图，不要强制覆盖。

- 主程序 0.1.49 要求 Helper 至少为 0.1.49。若主程序已经更新而 Helper 仍旧，请单独更新 Helper。
- 0.1.50 测试构建要求 Helper 至少为 0.1.50。请先更新 Helper，再更新主程序。商店提示等待重启时，请停车后重启主机并复核安装状态。
- H4 表示后台未通过版本检查。请核对 Helper 版本和待重启状态。如果两者都正常，请记录完整错误码、主机软件版本和安装来源。出现 C2 时请停止测试。
- 仅供配有原厂 360° 的 ID7 车辆停车测试。保留原厂泊车功能。USB 包不包含 mgu-deploy，需预先安装 0.7.0 或更高版本。

## 构建 0.1.50 测试包

使用 Node.js 20+ 和 bsdtar。在包含原始 0.1.49 发布文件 `catalog.json`、`TCsF-Turn-Video-v0.1.49-Beta-MGU-USB.zip` 的目录运行 `node tools/build-helper.cjs`。如默认 tar 并非 bsdtar，请设置 BSDTAR 环境变量指向 bsdtar。

[构建脚本](tools/build-helper.cjs) 校验输入哈希，生成配套的 App、Helper、USB 包及候选更新清单，并离线测试新旧组件握手。输出目录为 stage- 开头的独立目录。脚本不会自动发布。发布前请完成实车验证，并核对当前线上清单，避免覆盖其他组件的更新。
