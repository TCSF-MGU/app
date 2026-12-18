'use strict';
const en = {
    'TCsF 转向视频 Beta': 'TCsF Turn Video Beta',
    '测试版 · v': 'Beta · v',
    当前状态: 'STATUS',
    等待转向灯: 'Waiting for turn signal',
    信号不可用: 'Signal unavailable',
    正在启动: 'Starting',
    侧摄暂不可用: 'Side camera unavailable',
    显示模式: 'Display mode',
    固定布局: 'Fixed layout',
    全屏浮窗: 'Full-screen overlay',
    '− 固定布局 / + 全屏浮窗，再按保存': '− Fixed / + Full-screen, then Save',
    '固定布局不应用尺寸、坐标和圆角':
      'Size, position and radius apply only in full-screen mode',
    双闪已暂停: 'Paused for hazard lights',
    左侧已显示: 'Left camera active',
    右侧已显示: 'Right camera active',
    正在连接: 'Connecting',
    泊车中: 'Factory parking view',
    设置未保存: 'Settings not saved',
    已关闭: 'Disabled',
    '正在调：': 'Adjusting: ',
    尺寸: 'Size',
    'X 坐标（左右）': 'X position (left/right)',
    'Y 坐标（上下）': 'Y position (up/down)',
    圆角: 'Corners',
    恢复居中: 'Recenter',
    'X 坐标 ': 'X pos. ',
    'Y 坐标 ': 'Y pos. ',
    '圆角 ': 'Corners ',
    '车辆未确认静止，设置已锁定': 'Stop the vehicle to adjust the window',
    '按 − 或 + 恢复居中，再按保存': 'Press - or + to recenter, then Save',
    '− 减小 / + 加大，每次 8 px · 0 为直角':
      '- Less / + More · 8 px per step · 0 = square',
    '− 缩小 / + 放大，每次 5% · 范围 50% 至 100%':
      '- Smaller / + Larger · 5% per step · 50-100%',
    '100% 已铺满整屏，缩小后可移动':
      '100% fills the screen. Reduce size to move.',
    '− 向左 / + 向右，每次 10 px': '- Left / + Right · 10 px per step',
    '− 向上 / + 向下，每次 10 px': '- Up / + Down · 10 px per step',
    '整屏预览 · 示例画面': 'FULL SCREEN PREVIEW · SAMPLE',
    '已保存，下次打灯生效': 'Saved. Applies on the next signal.',
    '保存失败，请重试': 'Could not save. Try again.',
    '语言未保存，请重试': 'Could not save language. Try again.',
    '转向侧摄：开': 'Side cam: On',
    '转向侧摄：关': 'Side cam: Off',
    切换调节项: 'Adjust',
    保存: 'Save',
  },
  copyEn = {
    required: 'Requires factory 360° surround view and ignition on.',
    notice:
      'Made and shared free by TCsF. If you paid, request a refund from the seller.',
    social: 'Find TCsF on Douyin / Xiaohongshu for more free resources.',
  },
  tr = (e, a) =>
    'en' === a && Object.prototype.hasOwnProperty.call(en, e) ? en[e] : e;
module.exports = { tr, copyEn };
