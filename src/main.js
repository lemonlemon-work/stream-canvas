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

const StreamCanvas = {
  _initialized: false,
  _config: {
    streamer: {
      name: '主播名称',
      title: '房间标题',
      avatar: '',
      level: 28,
      frame: 'golden'
    },
    danmaku: {
      enabled: true,
      density: 10,
      speed: 1,
      defaultColor: '#ffffff'
    },
    chat: {
      enabled: true,
      maxMessages: 50,
      showSystem: true
    },
    gift: {
      enabled: true,
      autoPlay: true
    },
    capture: {
      audio: true,
      videoType: 'screen',
      showControls: false
    }
  },

  _elements: {
    screenCapture: null,
    danmakuContainer: null,
    chatContainer: null,
    giftManager: null,
    streamerAvatar: null,
    streamerName: null,
    streamerTitle: null,
    viewerCount: null,
    likeCount: null
  },

  _stats: {
    viewers: 0,
    likes: 0
  },

  init(config = {}) {
    if (this._initialized) {
      console.warn('StreamCanvas already initialized');
      return this;
    }

    this._config = { ...this._config, ...config };
    
    this._elements = {
      screenCapture: document.getElementById('screen-capture'),
      danmakuContainer: document.getElementById('danmaku-layer'),
      chatContainer: document.getElementById('chat-layer'),
      giftManager: document.getElementById('gift-layer'),
      streamerAvatar: document.getElementById('streamer-avatar'),
      streamerName: document.getElementById('streamer-name'),
      streamerTitle: document.getElementById('streamer-title'),
      viewerCount: document.getElementById('viewer-count'),
      likeCount: document.getElementById('like-count')
    };

    this._applyConfig();
    this._initialized = true;
    console.log('StreamCanvas initialized');

    return this;
  },

  _applyConfig() {
    const { streamer, danmaku, chat, capture } = this._config;

    if (this._elements.streamerAvatar) {
      if (streamer.avatar) {
        this._elements.streamerAvatar.setAttribute('src', streamer.avatar);
      }
      this._elements.streamerAvatar.setAttribute('frame', streamer.frame);
      this._elements.streamerAvatar.setAttribute('level', streamer.level);
    }

    if (this._elements.streamerName) {
      this._elements.streamerName.textContent = streamer.name;
    }
    if (this._elements.streamerTitle) {
      this._elements.streamerTitle.textContent = streamer.title;
    }

    if (this._elements.screenCapture) {
      this._elements.screenCapture.setAttribute('audio', capture.audio);
      this._elements.screenCapture.setAttribute('video', capture.videoType);
      this._elements.screenCapture.setAttribute('show-controls', capture.showControls);
    }

    if (this._elements.danmakuContainer) {
      this._elements.danmakuContainer.setAttribute('density', danmaku.density);
      this._elements.danmakuContainer.setAttribute('enabled', danmaku.enabled);
    }

    if (this._elements.chatContainer) {
      this._elements.chatContainer.setAttribute('max-messages', chat.maxMessages);
    }
  },

  updateConfig(config) {
    this._config = { ...this._config, ...config };
    this._applyConfig();
    return this;
  },

  screen: {
    async start() {
      const el = StreamCanvas._elements.screenCapture;
      if (el && typeof el.startCapture === 'function') {
        return await el.startCapture();
      }
      throw new Error('Screen capture element not found');
    },

    stop() {
      const el = StreamCanvas._elements.screenCapture;
      if (el && typeof el.stopCapture === 'function') {
        el.stopCapture();
      }
      return StreamCanvas;
    },

    isCapturing() {
      const el = StreamCanvas._elements.screenCapture;
      return el ? el.isCapturing : false;
    },

    getStream() {
      const el = StreamCanvas._elements.screenCapture;
      return el ? el.stream : null;
    }
  },

  danmaku: {
    add(options) {
      const el = StreamCanvas._elements.danmakuContainer;
      if (el && typeof el.addDanmaku === 'function') {
        el.addDanmaku(options);
      }
      return StreamCanvas;
    },

    clear() {
      const el = StreamCanvas._elements.danmakuContainer;
      if (el && typeof el.clear === 'function') {
        el.clear();
      }
      return StreamCanvas;
    },

    enable() {
      const el = StreamCanvas._elements.danmakuContainer;
      if (el) {
        el.setAttribute('enabled', 'true');
      }
      return StreamCanvas;
    },

    disable() {
      const el = StreamCanvas._elements.danmakuContainer;
      if (el) {
        el.setAttribute('enabled', 'false');
      }
      return StreamCanvas;
    },

    getCount() {
      const el = StreamCanvas._elements.danmakuContainer;
      return el ? el.count : 0;
    }
  },

  chat: {
    addMessage(options) {
      const el = StreamCanvas._elements.chatContainer;
      if (el && typeof el.addMessage === 'function') {
        el.addMessage(options);
      }
      return StreamCanvas;
    },

    addSystemMessage(text) {
      return this.addMessage({ type: 'system', text });
    },

    clear() {
      const el = StreamCanvas._elements.chatContainer;
      if (el && typeof el.clear === 'function') {
        el.clear();
      }
      return StreamCanvas;
    },

    scrollToBottom() {
      const el = StreamCanvas._elements.chatContainer;
      if (el && typeof el.scrollToBottom === 'function') {
        el.scrollToBottom();
      }
      return StreamCanvas;
    },

    getMessageCount() {
      const el = StreamCanvas._elements.chatContainer;
      return el ? el.messageCount : 0;
    }
  },

  gift: {
    send(options) {
      const el = StreamCanvas._elements.giftManager;
      if (el && typeof el.sendGift === 'function') {
        el.sendGift(options);
      }
      return StreamCanvas;
    },

    clear() {
      const el = StreamCanvas._elements.giftManager;
      if (el && typeof el.clear === 'function') {
        el.clear();
      }
      return StreamCanvas;
    }
  },

  stats: {
    setViewers(count) {
      StreamCanvas._stats.viewers = count;
      const el = StreamCanvas._elements.viewerCount;
      if (el) {
        el.innerHTML = `
          <span style="color: #f43f5e;">● LIVE</span>
          <span style="margin-left: 12px;">👁️ ${count.toLocaleString()} 观众</span>
        `;
      }
      return StreamCanvas;
    },

    setLikes(count) {
      StreamCanvas._stats.likes = count;
      const el = StreamCanvas._elements.likeCount;
      if (el) {
        el.textContent = `❤️ ${count.toLocaleString()} 点赞`;
      }
      return StreamCanvas;
    },

    addViewer(delta = 1) {
      return this.setViewers(StreamCanvas._stats.viewers + delta);
    },

    addLike(delta = 1) {
      return this.setLikes(StreamCanvas._stats.likes + delta);
    },

    getViewers() {
      return StreamCanvas._stats.viewers;
    },

    getLikes() {
      return StreamCanvas._stats.likes;
    }
  },

  streamer: {
    setInfo(info) {
      const { name, title, avatar, level, frame } = info;
      const el = StreamCanvas._elements.streamerAvatar;

      if (name && StreamCanvas._elements.streamerName) {
        StreamCanvas._elements.streamerName.textContent = name;
        StreamCanvas._config.streamer.name = name;
      }
      if (title && StreamCanvas._elements.streamerTitle) {
        StreamCanvas._elements.streamerTitle.textContent = title;
        StreamCanvas._config.streamer.title = title;
      }
      if (avatar && el) {
        el.setAttribute('src', avatar);
        StreamCanvas._config.streamer.avatar = avatar;
      }
      if (level !== undefined && el) {
        el.setAttribute('level', level);
        StreamCanvas._config.streamer.level = level;
      }
      if (frame && el) {
        el.setAttribute('frame', frame);
        StreamCanvas._config.streamer.frame = frame;
      }

      return StreamCanvas;
    }
  },

  on(event, callback) {
    const events = {
      'capture-start': 'screenCapture',
      'capture-stop': 'screenCapture',
      'capture-error': 'screenCapture',
      'send-message': 'chatContainer'
    };

    const elName = events[event];
    if (elName && StreamCanvas._elements[elName]) {
      StreamCanvas._elements[elName].addEventListener(event, (e) => {
        callback(e.detail || e);
      });
    }

    return StreamCanvas;
  },

  getConfig() {
    return { ...this._config };
  },

  getElement(name) {
    return this._elements[name];
  },

  destroy() {
    this.screen.stop();
    this.gift.clear();
    this.danmaku.clear();
    this.chat.clear();
    this._initialized = false;
    console.log('StreamCanvas destroyed');
  }
};

window.StreamCanvas = StreamCanvas;

document.addEventListener('DOMContentLoaded', () => {
  StreamCanvas.init({
    streamer: {
      name: '小主播',
      title: '欢迎来到直播间！',
      frame: 'golden',
      level: 28
    }
  });

  StreamCanvas.stats.setViewers(1234);
  StreamCanvas.stats.setLikes(5678);

  StreamCanvas.chat.addSystemMessage('欢迎来到直播间！');
});

export default StreamCanvas;
