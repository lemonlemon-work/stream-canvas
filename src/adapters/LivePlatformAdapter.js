import WebSocketAdapter from './WebSocketAdapter.js';

export class LivePlatformAdapter {
  constructor(platform, config = {}) {
    this.platform = platform;
    this.config = config;
    this.wsAdapter = null;
    this.streamCanvas = config.streamCanvas || window.StreamCanvas;
    this._messageQueue = [];
    this._isInitialized = false;
  }

  async init() {
    if (this._isInitialized) return;

    const { wsUrl, authToken, roomId } = this.config;

    switch (this.platform) {
      case 'bilibili':
        this.wsAdapter = new BilibiliAdapter(wsUrl, { roomId, authToken });
        break;
      case 'douyin':
        this.wsAdapter = new DouyinAdapter(wsUrl, { roomId, authToken });
        break;
      case 'huya':
        this.wsAdapter = new HuyaAdapter(wsUrl, { roomId, authToken });
        break;
      case 'custom':
        this.wsAdapter = new WebSocketAdapter(wsUrl, this.config);
        break;
      default:
        console.warn('Unknown platform, using custom adapter');
        this.wsAdapter = new WebSocketAdapter(wsUrl, this.config);
    }

    this._setupHandlers();
    this._isInitialized = true;
  }

  _setupHandlers() {
    if (!this.wsAdapter) return;

    this.wsAdapter
      .on('chat', this._handleChat.bind(this))
      .on('danmaku', this._handleDanmaku.bind(this))
      .on('gift', this._handleGift.bind(this))
      .on('enter', this._handleEnter.bind(this))
      .on('like', this._handleLike.bind(this))
      .on('stats', this._handleStats.bind(this))
      .on('system', this._handleSystem.bind(this))
      .on('connected', () => {
        console.log('Live platform connected');
        this._flushMessageQueue();
      })
      .on('disconnected', () => {
        console.log('Live platform disconnected');
      })
      .on('error', (error) => {
        console.error('Live platform error:', error);
      });
  }

  _handleChat(data) {
    if (!this.streamCanvas) return;

    const { username, text, avatar, badges = [], timestamp } = data;
    
    this.streamCanvas.chat.addMessage({
      username,
      text,
      avatar,
      badges: badges.join(','),
      timestamp: timestamp || Date.now().toString()
    });
  }

  _handleDanmaku(data) {
    if (!this.streamCanvas) return;

    const { text, username, avatar, color, type = 'scroll', duration } = data;

    this.streamCanvas.danmaku.add({
      text,
      username,
      avatar,
      color,
      type,
      duration
    });
  }

  _handleGift(data) {
    if (!this.streamCanvas) return;

    const { type, username, count = 1, animation = 'fly', text } = data;

    this.streamCanvas.gift.send({
      type: this._mapGiftType(type),
      username,
      count,
      animation,
      text: text || `送出了 ${type}`,
      x: 100 + Math.random() * 200,
      y: 100 + Math.random() * 150
    });
  }

  _handleEnter(data) {
    if (!this.streamCanvas) return;

    const { username } = data;
    
    this.streamCanvas.stats.addViewer(1);
    this.streamCanvas.chat.addSystemMessage(`欢迎 ${username} 进入直播间！`);
  }

  _handleLike(data) {
    if (!this.streamCanvas) return;

    const { count = 1 } = data;
    this.streamCanvas.stats.addLike(count);
  }

  _handleStats(data) {
    if (!this.streamCanvas) return;

    const { viewers, likes, online } = data;

    if (viewers !== undefined) {
      this.streamCanvas.stats.setViewers(viewers);
    }
    if (likes !== undefined) {
      this.streamCanvas.stats.setLikes(likes);
    }
  }

  _handleSystem(data) {
    if (!this.streamCanvas) return;

    const { text } = data;
    if (text) {
      this.streamCanvas.chat.addSystemMessage(text);
    }
  }

  _mapGiftType(type) {
    const giftMap = {
      '爱心': 'heart',
      '星星': 'star',
      '火箭': 'rocket',
      '钻石': 'diamond',
      '皇冠': 'crown',
      '鲜花': 'flower',
      '礼物': 'gift',
      '火焰': 'fire',
      '闪电': 'lightning',
      '彩虹': 'rainbow',
      '金币': 'money',
      '奖杯': 'trophy'
    };

    return giftMap[type] || 'heart';
  }

  _flushMessageQueue() {
    while (this._messageQueue.length > 0) {
      const message = this._messageQueue.shift();
      this.send(message);
    }
  }

  send(data) {
    if (!this.wsAdapter) {
      this._messageQueue.push(data);
      return false;
    }
    return this.wsAdapter.send(data);
  }

  on(event, handler) {
    if (this.wsAdapter) {
      this.wsAdapter.on(event, handler);
    }
    return this;
  }

  disconnect() {
    if (this.wsAdapter) {
      this.wsAdapter.disconnect();
    }
    this._isInitialized = false;
  }

  getStatus() {
    return this.wsAdapter ? this.wsAdapter.getStatus() : { connected: false };
  }
}

class BilibiliAdapter extends WebSocketAdapter {
  constructor(url, options) {
    super(url, options);
    this.roomId = options.roomId;
    this.authToken = options.authToken;
  }

  _onOpen() {
    super._onOpen();
    this._sendAuth();
  }

  _sendAuth() {
    const authPacket = {
      roomid: this.roomId,
      uid: 0,
      protover: 2,
      platform: 'web',
      type: 2
    };

    if (this.authToken) {
      authPacket.key = this.authToken;
    }

    this.send(authPacket);
  }

  _onMessage(event) {
    try {
      const data = JSON.parse(event.data);
      
      switch (data.cmd) {
        case 'DANMU_MSG':
          this._parseDanmaku(data.info);
          break;
        case 'SEND_GIFT':
          this._parseGift(data.data);
          break;
        case 'INTERACT_WORD':
          this._parseEnter(data.data);
          break;
        case 'ROOM_REAL_TIME_MESSAGE_UPDATE':
          this._parseStats(data.data);
          break;
        case 'SUPER_CHAT_MESSAGE':
          this._parseSuperChat(data.data);
          break;
        default:
          this.emit('message', data);
      }
    } catch (error) {
      console.error('Bilibili parse error:', error);
    }
  }

  _parseDanmaku(info) {
    const [rawInfo, text, userInfo] = info;
    const [color, type, , , , , , , , , , , , ] = rawInfo;
    const [uid, username, , badge, , ] = userInfo;

    this.emit('danmaku', {
      text,
      username,
      color: color ? `#${color.toString(16).padStart(6, '0')}` : '#ffffff',
      type: type === 1 ? 'scroll' : (type === 5 ? 'top' : 'scroll'),
      avatar: `https://i0.hdslb.com/bfs/face/member/noface.jpg`
    });

    this.emit('chat', {
      text,
      username,
      badges: badge ? [badge[1]] : [],
      timestamp: Date.now().toString()
    });
  }

  _parseGift(data) {
    const { giftName, num, uname, face } = data;

    this.emit('gift', {
      type: giftName,
      username: uname,
      count: num,
      animation: num > 10 ? 'explode' : 'fly',
      avatar: face
    });
  }

  _parseEnter(data) {
    const { uname, face } = data;

    this.emit('enter', {
      username: uname,
      avatar: face
    });
  }

  _parseStats(data) {
    const { fans, gold_leaf, silver_leaf } = data;

    this.emit('stats', {
      viewers: fans || 0,
      likes: gold_leaf + silver_leaf
    });
  }

  _parseSuperChat(data) {
    const { message, user_info, price } = data;

    this.emit('chat', {
      text: `【¥${price}】${message}`,
      username: user_info.uname,
      badges: ['SC'],
      highlighted: true,
      timestamp: Date.now().toString()
    });
  }
}

class DouyinAdapter extends WebSocketAdapter {
  constructor(url, options) {
    super(url, options);
    this.roomId = options.roomId;
  }

  _onMessage(event) {
    try {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'chat':
          this.emit('chat', data.payload);
          this.emit('danmaku', {
            text: data.payload.text,
            username: data.payload.username,
            color: data.payload.color
          });
          break;
        case 'gift':
          this.emit('gift', data.payload);
          break;
        case 'user':
          if (data.payload.action === 'enter') {
            this.emit('enter', data.payload);
          }
          break;
        case 'room':
          this.emit('stats', data.payload);
          break;
        default:
          this.emit('message', data);
      }
    } catch (error) {
      console.error('Douyin parse error:', error);
    }
  }
}

class HuyaAdapter extends WebSocketAdapter {
  constructor(url, options) {
    super(url, options);
    this.roomId = options.roomId;
  }

  _onMessage(event) {
    try {
      const data = JSON.parse(event.data);
      
      if (data.type === 'message') {
        switch (data.msgType) {
          case 'chat':
            this.emit('chat', data.content);
            this.emit('danmaku', {
              text: data.content.text,
              username: data.content.nick
            });
            break;
          case 'gift':
            this.emit('gift', {
              type: data.content.giftName,
              username: data.content.nick,
              count: data.content.count
            });
            break;
          case 'enter':
            this.emit('enter', {
              username: data.content.nick
            });
            break;
          default:
            this.emit('message', data);
        }
      }
    } catch (error) {
      console.error('Huya parse error:', error);
    }
  }
}

export default LivePlatformAdapter;
