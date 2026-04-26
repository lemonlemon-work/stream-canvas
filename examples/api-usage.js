/* ========================================
   StreamCanvas API 使用示例
   ======================================== */

import StreamCanvas from '../src/main.js';
import LivePlatformAdapter from '../src/adapters/LivePlatformAdapter.js';

document.addEventListener('DOMContentLoaded', async () => {
  
  StreamCanvas.init({
    streamer: {
      name: '主播名称',
      title: '直播间标题',
      frame: 'golden',
      level: 28
    },
    danmaku: {
      enabled: true,
      density: 10
    },
    chat: {
      maxMessages: 100
    },
    capture: {
      audio: true,
      videoType: 'screen',
      showControls: false
    }
  });

  console.log('=== StreamCanvas API 示例 ===\n');

  // ========================================
  // 1. 弹幕 API
  // ========================================
  console.log('--- 弹幕 API ---');

  StreamCanvas.danmaku.add({
    text: '这是一条弹幕消息',
    username: '观众小明',
    avatar: 'https://example.com/avatar.jpg',
    color: '#ff6b6b',
    type: 'scroll'
  });

  StreamCanvas.danmaku.add({
    text: '顶部弹幕（固顶）',
    type: 'top',
    color: '#ffd700'
  });

  StreamCanvas.danmaku.add({
    text: '底部弹幕（固定）',
    type: 'bottom',
    color: '#4ecdc4'
  });

  console.log('当前弹幕数量:', StreamCanvas.danmaku.getCount());

  // StreamCanvas.danmaku.clear();     // 清空弹幕
  // StreamCanvas.danmaku.enable();     // 启用弹幕
  // StreamCanvas.danmaku.disable();    // 禁用弹幕

  // ========================================
  // 2. 聊天 API
  // ========================================
  console.log('\n--- 聊天 API ---');

  StreamCanvas.chat.addMessage({
    username: 'VIP用户',
    text: '主播好棒！加油！[emoji:heart]',
    avatar: 'https://example.com/vip.jpg',
    badges: 'vip',
    highlighted: true
  });

  StreamCanvas.chat.addMessage({
    username: '房管小美',
    text: '请大家遵守直播间规则哦~',
    badges: 'moderator'
  });

  StreamCanvas.chat.addSystemMessage('🎉 恭喜直播间粉丝突破10万！');

  console.log('消息数量:', StreamCanvas.chat.getMessageCount());

  // StreamCanvas.chat.clear();              // 清空聊天
  // StreamCanvas.chat.scrollToBottom();     // 滚动到底部

  // ========================================
  // 3. 礼物 API
  // ========================================
  console.log('\n--- 礼物 API ---');

  StreamCanvas.gift.send({
    type: 'heart',
    username: '土豪大哥',
    count: 10,
    animation: 'fly',
    text: '送出了超级爱心 x10',
    x: 150,
    y: 200
  });

  StreamCanvas.gift.send({
    type: 'rocket',
    username: '神秘嘉宾',
    count: 1,
    animation: 'explode',
    x: 300,
    y: 150
  });

  // 礼物类型可选:
  // heart, star, rocket, diamond, crown,
  // flower, fire, lightning, rainbow, money, trophy

  // 动画类型可选:
  // fly(飞入), bounce(弹跳), explode(爆炸), rain(掉落)

  // ========================================
  // 4. 统计数据 API
  // ========================================
  console.log('\n--- 统计 API ---');

  StreamCanvas.stats.setViewers(5678);
  StreamCanvas.stats.setLikes(123456);

  console.log('观众数:', StreamCanvas.stats.getViewers());
  console.log('点赞数:', StreamCanvas.stats.getLikes());

  StreamCanvas.stats.addViewer(1);
  StreamCanvas.stats.addLike(10);

  // ========================================
  // 5. 主播信息 API
  // ========================================
  console.log('\n--- 主播信息 API ---');

  StreamCanvas.streamer.setInfo({
    name: '新主播名称',
    title: '新的直播间标题',
    level: 30,
    frame: 'flame'
  });

  // 头像框类型可选: golden(金色), rainbow(彩虹), flame(火焰), ice(冰霜)

  // ========================================
  // 6. 屏幕采集 API
  // ========================================
  console.log('\n--- 屏幕采集 API ---');

  console.log('是否正在采集:', StreamCanvas.screen.isCapturing());

  // 开始采集（需要用户授权）
  // await StreamCanvas.screen.start();

  // 停止采集
  // StreamCanvas.screen.stop();

  // 获取 MediaStream
  // const stream = StreamCanvas.screen.getStream();

  // ========================================
  // 7. 事件监听
  // ========================================
  console.log('\n--- 事件监听 ---');

  StreamCanvas.on('capture-start', () => {
    console.log('屏幕采集已开始');
  });

  StreamCanvas.on('capture-stop', () => {
    console.log('屏幕采集已停止');
  });

  StreamCanvas.on('capture-error', (error) => {
    console.error('采集错误:', error);
  });

  // ========================================
  // 8. 配置管理
  // ========================================
  console.log('\n--- 配置管理 ---');

  const currentConfig = StreamCanvas.getConfig();
  console.log('当前配置:', currentConfig);

  StreamCanvas.updateConfig({
    streamer: {
      frame: 'ice'
    },
    danmaku: {
      density: 8
    }
  });

  // ========================================
  // 9. 直播平台适配器示例
  // ========================================
  console.log('\n--- 直播平台适配器 ---');

  // B站示例
  /*
  const bilibiliAdapter = new LivePlatformAdapter('bilibili', {
    wsUrl: 'wss://broadcastlv.chat.bilibili.com/sub',
    roomId: '123456',
    streamCanvas: StreamCanvas
  });

  await bilibiliAdapter.init();

  bilibiliAdapter
    .on('chat', (data) => console.log('聊天:', data))
    .on('danmaku', (data) => console.log('弹幕:', data))
    .on('gift', (data) => console.log('礼物:', data))
    .on('enter', (data) => console.log('进入:', data))
    .on('stats', (data) => console.log('统计:', data));
  */

  // 抖音示例
  /*
  const douyinAdapter = new LivePlatformAdapter('douyin', {
    wsUrl: 'wss://live.douyin.com/ws',
    roomId: '房间ID',
    streamCanvas: StreamCanvas
  });

  await douyinAdapter.init();
  */

  // 自定义WebSocket示例
  /*
  const customAdapter = new LivePlatformAdapter('custom', {
    wsUrl: 'ws://localhost:8080/live',
    streamCanvas: StreamCanvas
  });

  await customAdapter.init();

  customAdapter.on('message', (data) => {
    console.log('收到消息:', data);
  });
  */

  console.log('\n=== API 示例完成 ===');
  console.log('请在浏览器控制台查看输出');
});

export { StreamCanvas, LivePlatformAdapter };
