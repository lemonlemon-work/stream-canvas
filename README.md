# StreamCanvas - 直播间UI框架

一个基于 Web Components 的直播间UI搭建框架，支持 CSS 样式定制和程序化接口。

## 目录结构

```
stream-canvas/
├── example.html          # 示例页面（用户只需修改此文件）
├── package.json
├── vite.config.js
├── README.md
│
└── framework/            # 框架核心代码（无需修改）
    ├── index.js          # 框架入口
    └── components/
        ├── ScreenCapture.js    # <sc-capture> 画面采集组件
        ├── ChatBox.js          # <sc-chat> 聊天框组件
        ├── Marquee.js          # <sc-marquee> 滚动公告组件
        └── Title.js            # <sc-title> 标题组件
```

## 快速开始

```bash
npm install
npm run dev
```

然后访问：http://localhost:3000/example.html

---

## 组件列表

| 标签 | 功能 | 文件 |
|------|------|------|
| `<sc-capture>` | 画面采集（摄像头/屏幕/窗口） | ScreenCapture.js |
| `<sc-chat>` | 聊天消息框 | ChatBox.js |
| `<sc-marquee>` | 滚动公告栏 | Marquee.js |
| `<sc-title>` | 标题组件 | Title.js |

---

## 组件详细说明

### 1. `<sc-capture>` 画面采集

用于采集摄像头画面或屏幕/窗口画面。

#### HTML 属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `source` | string | `screen` | 采集源：`camera`(摄像头) / `screen`(屏幕) / `window`(窗口) |
| `audio` | boolean | `true` | 是否采集音频 |
| `controls` | boolean | `false` | 是否显示控制按钮 |
| `fit` | string | `cover` | 填充方式：`cover` / `contain` |
| `placeholder` | string | - | 等待采集时显示的文字 |

#### CSS 变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `--sc-bg` | `#1a1a2e` | 背景色 |
| `--sc-radius` | `0` | 圆角 |
| `--sc-border` | `none` | 边框 |
| `--sc-fit` | `cover` | 填充方式 |
| `--sc-placeholder-color` | `rgba(255,255,255,0.5)` | 占位文字颜色 |
| `--sc-placeholder-size` | `14px` | 占位文字大小 |
| `--sc-icon-size` | `48px` | 占位图标大小 |
| `--sc-btn-bg` | `rgba(0,0,0,0.6)` | 按钮背景 |
| `--sc-btn-color` | `#fff` | 按钮文字颜色 |

#### JavaScript API

```javascript
const capture = document.querySelector('sc-capture');

// 开始采集
await capture.start();

// 停止采集
capture.stop();

// 检查是否正在采集
console.log(capture.isCapturing);

// 获取 MediaStream
const stream = capture.stream;

// 监听事件
capture.addEventListener('start', (e) => {
  console.log('开始采集', e.detail.stream);
});

capture.addEventListener('stop', () => {
  console.log('停止采集');
});

capture.addEventListener('error', (e) => {
  console.error('采集错误', e.detail.error);
});
```

#### 使用示例

```html
<!-- 摄像头采集 -->
<sc-capture 
  id="camera" 
  source="camera" 
  audio="false" 
  controls="true"
  style="--sc-bg: #2d1b3d; --sc-radius: 12px;"
></sc-capture>

<!-- 屏幕采集 -->
<sc-capture 
  id="screen" 
  source="screen" 
  audio="true" 
  controls="true"
  placeholder="点击选择屏幕"
></sc-capture>
```

---

### 2. `<sc-chat>` 聊天框

用于显示聊天消息，支持系统消息和高亮消息。

#### HTML 属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `max-messages` | number | `100` | 最大消息数量 |
| `auto-scroll` | boolean | `true` | 是否自动滚动到底部 |
| `header` | boolean | `false` | 是否显示头部 |
| `avatar` | boolean | `true` | 是否显示头像 |

#### CSS 变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `--cb-bg` | `rgba(0,0,0,0.6)` | 背景色 |
| `--cb-radius` | `0` | 圆角 |
| `--cb-border` | `1px solid rgba(255,255,255,0.1)` | 边框 |
| `--cb-padding` | `12px` | 内边距 |
| `--cb-gap` | `8px` | 消息间距 |
| `--cb-msg-bg` | `rgba(255,255,255,0.05)` | 消息背景 |
| `--cb-msg-radius` | `6px` | 消息圆角 |
| `--cb-msg-padding` | `6px 10px` | 消息内边距 |
| `--cb-avatar-size` | `32px` | 头像大小 |
| `--cb-avatar-radius` | `50%` | 头像圆角 |
| `--cb-avatar-bg` | `#4a6cf7` | 默认头像背景 |
| `--cb-username-size` | `13px` | 用户名大小 |
| `--cb-username-color` | `#7dd3fc` | 用户名颜色 |
| `--cb-username-weight` | `600` | 用户名粗细 |
| `--cb-text-size` | `14px` | 文字大小 |
| `--cb-text-color` | `#fff` | 文字颜色 |
| `--cb-line-height` | `1.4` | 行高 |
| `--cb-system-bg` | `rgba(255,215,0,0.15)` | 系统消息背景 |
| `--cb-system-border` | `1px solid rgba(255,215,0,0.3)` | 系统消息边框 |
| `--cb-system-color` | `#ffd700` | 系统消息颜色 |
| `--cb-highlight-bg` | `rgba(74,108,247,0.2)` | 高亮消息背景 |
| `--cb-highlight-border` | `1px solid rgba(74,108,247,0.4)` | 高亮消息边框 |
| `--cb-scrollbar-width` | `4px` | 滚动条宽度 |
| `--cb-scrollbar-thumb` | `rgba(255,255,255,0.2)` | 滚动条颜色 |

#### JavaScript API

```javascript
const chat = document.querySelector('sc-chat');

// 添加普通消息
chat.add({
  username: '观众小明',
  text: '主播好！',
  avatar: 'https://example.com/avatar.jpg'
});

// 添加高亮消息
chat.add({
  username: 'VIP用户',
  text: '这是一条高亮消息',
  highlighted: true
});

// 添加系统消息
chat.addSystem('欢迎来到直播间！');

// 清空消息
chat.clear();

// 滚动到底部
chat.scrollToBottom();

// 获取消息数量
console.log(chat.count);

// 表情支持
chat.add({ text: '支持表情 [heart] [fire] [rocket]' });
// 可用表情: heart, star, smile, laugh, cry, fire, rocket, diamond, thumbsup, clap
```

#### 自定义示例

```html
<sc-chat 
  id="main-chat"
  max-messages="200"
  auto-scroll="true"
  style="
    --cb-bg: rgba(15, 23, 42, 0.9);
    --cb-radius: 12px;
    --cb-username-color: #93c5fd;
    --cb-text-color: #e2e8f0;
    --cb-system-color: #ffd700;
    --cb-highlight-bg: rgba(74, 108, 247, 0.15);
  "
></sc-chat>
```

---

### 3. `<sc-marquee>` 滚动公告

用于显示滚动公告或跑马灯文字。

#### HTML 属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | string | - | 左侧标题栏文字 |
| `items` | string | - | 公告内容（JSON数组或 `|` 分隔的字符串） |
| `speed` | string | `normal` | 滚动速度：`slow` / `normal` / `fast` |
| `paused` | boolean | `false` | 是否暂停滚动 |
| `direction` | string | `left` | 滚动方向：`left` / `right` |

#### CSS 变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `--mq-bg` | `rgba(0,0,0,0.5)` | 背景色 |
| `--mq-radius` | `0` | 圆角 |
| `--mq-border` | `none` | 边框 |
| `--mq-title-bg` | `linear-gradient(135deg, #4a6cf7, #667eea)` | 标题栏背景 |
| `--mq-title-color` | `#fff` | 标题文字颜色 |
| `--mq-title-size` | `16px` | 标题文字大小 |
| `--mq-title-padding` | `0 20px` | 标题栏内边距 |
| `--mq-text-size` | `16px` | 公告文字大小 |
| `--mq-text-color` | `#fff` | 公告文字颜色 |
| `--mq-text-weight` | `500` | 公告文字粗细 |
| `--mq-item-padding` | `0 40px` | 公告项间距 |
| `--mq-icon-size` | `20px` | 图标大小 |
| `--mq-duration` | `20s` | 滚动周期 |
| `--mq-fade-width` | `60px` | 渐变遮罩宽度 |

#### JavaScript API

```javascript
const marquee = document.querySelector('sc-marquee');

// 设置公告列表
marquee.setItems([
  { icon: '🎉', text: '欢迎新粉丝！' },
  { icon: '💝', text: '感谢大家支持！' }
]);

// 添加公告
marquee.addItem({ icon: '📺', text: '每晚8点开播！' });

// 清空公告
marquee.clear();

// 暂停/继续
marquee.pause();
marquee.play();

// 获取公告列表
console.log(marquee.items);
```

#### 使用示例

```html
<!-- 使用 JSON 数组 -->
<sc-marquee
  title="📢 公告"
  speed="normal"
  items='[
    {"icon": "🎉", "text": "欢迎新粉丝加入粉丝团！"},
    {"icon": "🎁", "text": "关注主播不迷路！"}
  ]'
  style="
    --mq-bg: rgba(30, 41, 59, 0.95);
    --mq-title-bg: linear-gradient(135deg, #f59e0b, #d97706);
    --mq-radius: 12px;
  "
></sc-marquee>

<!-- 使用简单字符串 -->
<sc-marquee
  items="消息一 | 消息二 | 消息三"
  speed="slow"
></sc-marquee>
```

---

### 4. `<sc-title>` 标题组件

用于显示标题，支持副标题、图标和徽章。

#### HTML 属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `text` | string | - | 主标题文字 |
| `sub` | string | - | 副标题文字 |
| `icon` | string | - | 图标（emoji） |
| `badge` | string | - | 徽章文字 |
| `align` | string | `center` | 对齐方式：`left` / `center` / `right` |

#### CSS 变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `--t-bg` | `linear-gradient(135deg, rgba(74,108,247,0.8), rgba(102,126,234,0.8))` | 背景 |
| `--t-radius` | `0` | 圆角 |
| `--t-border` | `none` | 边框 |
| `--t-padding` | `12px 24px` | 内边距 |
| `--t-size` | `20px` | 主标题大小 |
| `--t-weight` | `700` | 主标题粗细 |
| `--t-color` | `#fff` | 主标题颜色 |
| `--t-shadow` | `0 2px 4px rgba(0,0,0,0.3)` | 文字阴影 |
| `--t-spacing` | `1px` | 字间距 |
| `--t-sub-size` | `12px` | 副标题大小 |
| `--t-sub-color` | `rgba(255,255,255,0.7)` | 副标题颜色 |
| `--t-icon-size` | `28px` | 图标大小 |
| `--t-icon-animation` | `none` | 图标动画（pulse/spin/bounce） |
| `--t-badge-bg` | `rgba(255,255,255,0.2)` | 徽章背景 |
| `--t-badge-color` | `#fff` | 徽章颜色 |
| `--t-badge-size` | `11px` | 徽章大小 |
| `--t-badge-padding` | `4px 10px` | 徽章内边距 |

#### 使用示例

```html
<sc-title
  text="游戏直播间"
  sub="欢迎来到我的直播间！"
  icon="🎮"
  badge="LIVE"
  align="center"
  style="
    --t-bg: linear-gradient(135deg, #4a6cf7, #667eea);
    --t-radius: 12px;
    --t-size: 22px;
    --t-icon-animation: pulse 2s infinite;
  "
></sc-title>
```

---

## 完整示例

查看 `example.html` 了解完整的使用示例，包括：

- 左上角：摄像头采集
- 摄像头下方：聊天框
- 右上角：标题组件
- 标题右侧：滚动公告
- 右下方：主画面采集

---

## 布局参考

```
+----------------+------------------------+
|                | 标题      | 滚动公告   |
|   摄像头       +------------------------+
|  (240px高)    |                        |
+----------------+                        |
|                |      主画面采集        |
|    聊天框      |    (主要显示区域)      |
|   (自适应)     |                        |
|                |                        |
+----------------+------------------------+

Grid 布局配置:
grid-template-columns: 320px 1fr;
grid-template-rows: 80px 1fr;
```

---

## 许可证

MIT
