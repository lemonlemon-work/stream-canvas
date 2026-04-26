import './components/ScreenCapture.js';
import './components/Danmaku.js';
import './components/AvatarFrame.js';
import './components/Gift.js';
import './components/ChatMessage.js';

export { ScreenCapture } from './components/ScreenCapture.js';
export { Danmaku, DanmakuContainer } from './components/Danmaku.js';
export { AvatarFrame } from './components/AvatarFrame.js';
export { Gift, GiftManager } from './components/Gift.js';
export { ChatMessage, ChatContainer } from './components/ChatMessage.js';

const app = document.getElementById('app');

app.innerHTML = `
<style>
  .demo-container {
    display: grid;
    grid-template-columns: 1fr 350px;
    grid-template-rows: 1fr auto;
    gap: 16px;
    padding: 16px;
    height: calc(100vh - 32px);
  }

  .main-stage {
    grid-column: 1;
    grid-row: 1;
    position: relative;
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    border-radius: 16px;
    overflow: hidden;
    min-height: 400px;
  }

  .controls-panel {
    grid-column: 2;
    grid-row: 1 / 3;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16px;
    padding: 20px;
    overflow-y: auto;
  }

  .controls-panel::-webkit-scrollbar {
    width: 6px;
  }

  .controls-panel::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 3px;
  }

  .controls-panel::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 3px;
  }

  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: #7dd3fc;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .control-group {
    margin-bottom: 20px;
  }

  .control-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
  }

  .btn {
    padding: 8px 16px;
    border: none;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-primary {
    background: linear-gradient(135deg, #4a6cf7, #667eea);
    color: #fff;
  }

  .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(74, 108, 247, 0.4);
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .btn-secondary:hover {
    background: rgba(255, 255, 255, 0.15);
  }

  .btn-danger {
    background: linear-gradient(135deg, #f43f5e, #e11d48);
    color: #fff;
  }

  .btn-danger:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(244, 63, 94, 0.4);
  }

  .input-group {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
  }

  .input-field {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    font-size: 13px;
    outline: none;
  }

  .input-field::placeholder {
    color: rgba(255, 255, 255, 0.4);
  }

  .input-field:focus {
    border-color: rgba(74, 108, 247, 0.5);
    background: rgba(255, 255, 255, 0.08);
  }

  .avatar-demo {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 12px;
  }

  .chat-demo {
    grid-column: 1;
    grid-row: 2;
    height: 200px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 16px;
    overflow: hidden;
  }

  .info-panel {
    position: absolute;
    top: 16px;
    left: 16px;
    right: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 10;
    pointer-events: none;
  }

  .info-panel > * {
    pointer-events: auto;
  }

  .streamer-info {
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(0, 0, 0, 0.5);
    padding: 8px 12px;
    border-radius: 24px;
    backdrop-filter: blur(4px);
  }

  .streamer-name {
    font-weight: 600;
    font-size: 14px;
  }

  .viewer-count {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.7);
  }

  .live-badge {
    background: #f43f5e;
    color: #fff;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    animation: livePulse 2s infinite;
  }

  @keyframes livePulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }

  .select-field {
    padding: 8px 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    font-size: 13px;
    outline: none;
    cursor: pointer;
  }

  .select-field option {
    background: #1a1a2e;
    color: #fff;
  }

  .label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 6px;
    display: block;
  }

  .color-picker {
    width: 40px;
    height: 36px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    background: transparent;
  }
</style>

<div class="demo-container">
  <div class="main-stage">
    <div class="info-panel">
      <div class="streamer-info">
        <sc-avatar-frame src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=anime%20girl%20streamer%20avatar%20cute%20purple%20hair&image_size=square" frame="golden" level="28" size="36px"></sc-avatar-frame>
        <div>
          <div class="streamer-name">小主播</div>
          <div class="viewer-count">
            <span class="live-badge">LIVE</span>
            <span>👁️ 1,234 观众</span>
          </div>
        </div>
      </div>
    </div>
    
    <sc-screen-capture style="width: 100%; height: 100%;">
      <sc-danmaku-container density="8" style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; z-index: 5;"></sc-danmaku-container>
    </sc-screen-capture>
  </div>

  <div class="controls-panel">
    <div class="control-group">
      <div class="section-title">📺 屏幕采集</div>
      <div class="control-row">
        <select class="select-field" id="capture-type">
          <option value="">自动选择</option>
          <option value="screen">仅屏幕</option>
          <option value="window">仅窗口</option>
        </select>
      </div>
      <div class="control-row">
        <label class="label" style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
          <input type="checkbox" id="audio-enabled" checked> 采集音频
        </label>
      </div>
    </div>

    <div class="control-group">
      <div class="section-title">💬 弹幕控制</div>
      <div class="input-group">
        <input class="input-field" id="danmaku-text" placeholder="输入弹幕内容..." value="Hello World! 这是一条弹幕">
        <select class="select-field" id="danmaku-type" style="width: 100px;">
          <option value="scroll">滚动</option>
          <option value="top">顶部</option>
          <option value="bottom">底部</option>
        </select>
      </div>
      <div class="input-group">
        <input class="input-field" id="danmaku-username" placeholder="用户名（可选）" value="观众小明">
        <input type="color" class="color-picker" id="danmaku-color" value="#ffffff">
      </div>
      <div class="control-row">
        <button class="btn btn-primary" id="send-danmaku">发送弹幕</button>
        <button class="btn btn-secondary" id="auto-danmaku">自动弹幕</button>
        <button class="btn btn-danger" id="clear-danmaku">清空</button>
      </div>
    </div>

    <div class="control-group">
      <div class="section-title">🎁 礼物特效</div>
      <div class="control-row">
        <select class="select-field" id="gift-type">
          <option value="heart">❤️ 爱心</option>
          <option value="star">⭐ 星星</option>
          <option value="rocket">🚀 火箭</option>
          <option value="diamond">💎 钻石</option>
          <option value="crown">👑 皇冠</option>
          <option value="flower">🌸 鲜花</option>
          <option value="fire">🔥 火焰</option>
          <option value="lightning">⚡ 闪电</option>
          <option value="rainbow">🌈 彩虹</option>
          <option value="money">💰 金币</option>
          <option value="trophy">🏆 奖杯</option>
        </select>
        <select class="select-field" id="gift-animation" style="width: 100px;">
          <option value="fly">飞入</option>
          <option value="bounce">弹跳</option>
          <option value="explode">爆炸</option>
          <option value="rain">掉落</option>
        </select>
        <input class="input-field" id="gift-count" type="number" min="1" max="999" value="1" style="width: 60px;">
      </div>
      <div class="input-group">
        <input class="input-field" id="gift-username" placeholder="送礼人" value="土豪大哥">
      </div>
      <div class="control-row">
        <button class="btn btn-primary" id="send-gift">发送礼物</button>
        <button class="btn btn-secondary" id="auto-gift">自动送礼</button>
      </div>
    </div>

    <div class="control-group">
      <div class="section-title">🖼️ 头像框样式</div>
      <div class="avatar-demo">
        <div style="text-align: center;">
          <sc-avatar-frame src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20anime%20girl%20pink%20hair%20avatar&image_size=square" frame="golden" level="50" size="64px"></sc-avatar-frame>
          <div style="font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 4px;">金色</div>
        </div>
        <div style="text-align: center;">
          <sc-avatar-frame src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handsome%20anime%20boy%20blue%20hair%20avatar&image_size=square" frame="rainbow" level="35" size="64px"></sc-avatar-frame>
          <div style="font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 4px;">彩虹</div>
        </div>
        <div style="text-align: center;">
          <sc-avatar-frame src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cool%20anime%20character%20dark%20theme%20avatar&image_size=square" frame="flame" level="20" size="64px"></sc-avatar-frame>
          <div style="font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 4px;">火焰</div>
        </div>
        <div style="text-align: center;">
          <sc-avatar-frame src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20anime%20character%20white%20hair%20avatar&image_size=square" frame="ice" level="15" size="64px" online="false"></sc-avatar-frame>
          <div style="font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 4px;">冰霜</div>
        </div>
      </div>
    </div>
  </div>

  <div class="chat-demo">
    <sc-chat-container title="公屏聊天" max-messages="50" style="width: 100%; height: 100%;"></sc-chat-container>
  </div>
</div>

<sc-gift-manager></sc-gift-manager>
`;

const danmakuContainer = document.querySelector('sc-danmaku-container');
const chatContainer = document.querySelector('sc-chat-container');
const giftManager = document.querySelector('sc-gift-manager');

const danmakuMessages = [
  '主播好棒！',
  '666666',
  '来了来了',
  '太精彩了！',
  '支持支持',
  '第一次看，真不错',
  '哈哈哈哈哈',
  '太强了吧',
  '学到了学到了',
  '主播加油！',
  '爱了爱了',
  '前排围观',
  '主播今天状态真好',
  '这个操作绝了',
  '请务必教教我'
];

const usernames = [
  '小明同学',
  '游戏达人',
  '吃瓜群众',
  '老粉丝',
  '萌新报道',
  '潜水大王',
  '夜猫子',
  '技术控',
  '休闲玩家',
  '硬核观众'
];

const giftTypes = ['heart', 'star', 'rocket', 'diamond', 'flower', 'fire'];
const animations = ['fly', 'bounce', 'explode'];

let autoDanmakuInterval = null;
let autoGiftInterval = null;

document.getElementById('send-danmaku').addEventListener('click', () => {
  const text = document.getElementById('danmaku-text').value;
  const type = document.getElementById('danmaku-type').value;
  const username = document.getElementById('danmaku-username').value;
  const color = document.getElementById('danmaku-color').value;

  if (!text.trim()) return;

  danmakuContainer.addDanmaku({
    text,
    type,
    username: username || undefined,
    color
  });
});

document.getElementById('auto-danmaku').addEventListener('click', (e) => {
  const btn = e.target;
  
  if (autoDanmakuInterval) {
    clearInterval(autoDanmakuInterval);
    autoDanmakuInterval = null;
    btn.textContent = '自动弹幕';
    btn.classList.remove('btn-danger');
    btn.classList.add('btn-secondary');
  } else {
    autoDanmakuInterval = setInterval(() => {
      const text = danmakuMessages[Math.floor(Math.random() * danmakuMessages.length)];
      const username = usernames[Math.floor(Math.random() * usernames.length)];
      const type = Math.random() > 0.8 ? (Math.random() > 0.5 ? 'top' : 'bottom') : 'scroll';
      
      const colors = ['#ffffff', '#ff6b6b', '#4ecdc4', '#ffd700', '#96ceb4', '#dda0dd'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      danmakuContainer.addDanmaku({
        text,
        username,
        type,
        color,
        duration: 6 + Math.random() * 4
      });
    }, 800);
    
    btn.textContent = '停止自动';
    btn.classList.remove('btn-secondary');
    btn.classList.add('btn-danger');
  }
});

document.getElementById('clear-danmaku').addEventListener('click', () => {
  danmakuContainer.clear();
});

document.getElementById('send-gift').addEventListener('click', () => {
  const type = document.getElementById('gift-type').value;
  const animation = document.getElementById('gift-animation').value;
  const count = document.getElementById('gift-count').value;
  const username = document.getElementById('gift-username').value;

  giftManager.sendGift({
    type,
    animation,
    count: parseInt(count),
    username,
    text: `送出了 ${type === 'rocket' ? '超级火箭' : type === 'diamond' ? '钻石' : type === 'crown' ? '皇冠' : '礼物'}`,
    x: 100 + Math.random() * 200,
    y: 100 + Math.random() * 150
  });
});

document.getElementById('auto-gift').addEventListener('click', (e) => {
  const btn = e.target;
  
  if (autoGiftInterval) {
    clearInterval(autoGiftInterval);
    autoGiftInterval = null;
    btn.textContent = '自动送礼';
    btn.classList.remove('btn-danger');
    btn.classList.add('btn-secondary');
  } else {
    autoGiftInterval = setInterval(() => {
      const type = giftTypes[Math.floor(Math.random() * giftTypes.length)];
      const animation = animations[Math.floor(Math.random() * animations.length)];
      const username = usernames[Math.floor(Math.random() * usernames.length)];
      const count = Math.floor(Math.random() * 5) + 1;

      giftManager.sendGift({
        type,
        animation,
        count,
        username,
        text: '送出了礼物',
        x: 80 + Math.random() * 300,
        y: 80 + Math.random() * 200
      });
    }, 3000);
    
    btn.textContent = '停止送礼';
    btn.classList.remove('btn-secondary');
    btn.classList.add('btn-danger');
  }
});

chatContainer.addMessage({
  type: 'system',
  text: '欢迎来到直播间！请文明发言，理性讨论。'
});

setTimeout(() => {
  chatContainer.addMessage({
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20anime%20girl%20pink%20hair%20avatar&image_size=square',
    username: '房管小美',
    text: '大家好！今天的直播主题是新游戏体验 [emoji:heart]',
    badges: 'moderator'
  });
}, 500);

setTimeout(() => {
  chatContainer.addMessage({
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handsome%20anime%20boy%20blue%20hair%20avatar&image_size=square',
    username: 'VIP用户',
    text: '主播今天状态不错啊！[emoji:thumbsup]',
    badges: 'vip',
    highlighted: true
  });
}, 1500);

document.querySelector('sc-chat-container').addEventListener('send-message', (e) => {
  chatContainer.addMessage({
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cool%20anime%20character%20dark%20theme%20avatar&image_size=square',
    username: '我',
    text: e.detail.text,
    highlighted: true
  });
});
