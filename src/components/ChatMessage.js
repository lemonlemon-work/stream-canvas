const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    padding: 8px 12px;
    border-radius: var(--cm-border-radius, 8px);
    background: var(--cm-bg, rgba(0, 0, 0, 0.4));
    margin-bottom: var(--cm-gap, 4px);
    animation: messageIn var(--cm-animation-duration, 0.3s) ease-out;
    backdrop-filter: blur(4px);
  }

  :host([type="system"]) {
    background: var(--cm-system-bg, rgba(255, 215, 0, 0.2));
    text-align: center;
  }

  :host([type="system"]) .username,
  :host([type="system"]) .avatar {
    display: none;
  }

  :host([type="system"]) .text {
    color: var(--cm-system-text-color, #ffd700);
    font-weight: 600;
  }

  :host([type="gift"]) {
    background: var(--cm-gift-bg, linear-gradient(135deg, rgba(255, 107, 107, 0.3), rgba(238, 90, 36, 0.3)));
    border: 1px solid rgba(255, 107, 107, 0.5);
  }

  :host([highlighted]) {
    background: var(--cm-highlight-bg, rgba(74, 108, 247, 0.3));
    border: 1px solid rgba(74, 108, 247, 0.5);
  }

  .message-wrapper {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .avatar {
    width: var(--cm-avatar-size, 32px);
    height: var(--cm-avatar-size, 32px);
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }

  .content {
    flex: 1;
    min-width: 0;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 2px;
  }

  .username {
    font-size: var(--cm-username-size, 13px);
    color: var(--cm-username-color, #7dd3fc);
    font-weight: 600;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: var(--cm-badge-size, 10px);
    font-weight: 600;
    text-transform: uppercase;
  }

  .badge.vip {
    background: linear-gradient(135deg, #ffd700, #ff8c00);
    color: #fff;
  }

  .badge.admin {
    background: linear-gradient(135deg, #ef4444, #dc2626);
    color: #fff;
  }

  .badge.moderator {
    background: linear-gradient(135deg, #22c55e, #16a34a);
    color: #fff;
  }

  .badge.fan {
    background: linear-gradient(135deg, #ec4899, #db2777);
    color: #fff;
  }

  .timestamp {
    font-size: var(--cm-timestamp-size, 11px);
    color: var(--cm-timestamp-color, rgba(255, 255, 255, 0.4));
    margin-left: auto;
  }

  .text {
    font-size: var(--cm-text-size, 14px);
    color: var(--cm-text-color, #fff);
    line-height: 1.5;
    word-break: break-word;
  }

  .emoji {
    width: var(--cm-emoji-size, 20px);
    height: var(--cm-emoji-size, 20px);
    vertical-align: middle;
    object-fit: contain;
  }

  .gift-icon {
    margin-left: 6px;
    font-size: 18px;
  }

  @keyframes messageIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>

<div class="message-wrapper">
  <img class="avatar" src="" alt="" style="display: none;">
  <div class="content">
    <div class="header">
      <span class="username" style="display: none;"></span>
      <span class="badge-container"></span>
      <span class="timestamp" style="display: none;"></span>
    </div>
    <div class="text"></div>
  </div>
</div>
`;

export class ChatMessage extends HTMLElement {
  static get observedAttributes() {
    return ['avatar', 'username', 'text', 'type', 'timestamp', 'badges', 'highlighted'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this.#render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.#render();
    }
  }

  #render() {
    const avatarEl = this.shadowRoot.querySelector('.avatar');
    const usernameEl = this.shadowRoot.querySelector('.username');
    const textEl = this.shadowRoot.querySelector('.text');
    const timestampEl = this.shadowRoot.querySelector('.timestamp');
    const badgeContainer = this.shadowRoot.querySelector('.badge-container');

    const avatar = this.getAttribute('avatar');
    const username = this.getAttribute('username');
    const text = this.getAttribute('text') || '';
    const timestamp = this.getAttribute('timestamp');
    const badges = this.getAttribute('badges');

    if (avatar) {
      avatarEl.src = avatar;
      avatarEl.style.display = '';
    }

    if (username) {
      usernameEl.textContent = username;
      usernameEl.style.display = '';
    }

    textEl.innerHTML = this.#parseText(text);

    if (timestamp) {
      timestampEl.textContent = this.#formatTimestamp(timestamp);
      timestampEl.style.display = '';
    }

    badgeContainer.innerHTML = '';
    if (badges) {
      const badgeList = badges.split(',').map(b => b.trim());
      badgeList.forEach(badge => {
        const badgeEl = document.createElement('span');
        badgeEl.className = `badge ${badge.toLowerCase()}`;
        badgeEl.textContent = badge.toUpperCase();
        badgeContainer.appendChild(badgeEl);
      });
    }
  }

  #parseText(text) {
    return text
      .replace(/\[emoji:(\w+)\]/g, (match, name) => {
        const emojis = {
          heart: '❤️',
          star: '⭐',
          smile: '😊',
          laugh: '😂',
          cry: '😭',
          angry: '😠',
          cool: '😎',
          shock: '😱',
          thumbsup: '👍',
          thumbsdown: '👎',
          clap: '👏',
          fire: '🔥',
          rocket: '🚀',
          diamond: '💎'
        };
        return emojis[name] || match;
      });
  }

  #formatTimestamp(ts) {
    const date = new Date(ts);
    if (isNaN(date.getTime())) {
      return ts;
    }
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  }

  get avatar() {
    return this.getAttribute('avatar');
  }

  set avatar(value) {
    this.setAttribute('avatar', value);
  }

  get username() {
    return this.getAttribute('username');
  }

  set username(value) {
    this.setAttribute('username', value);
  }

  get text() {
    return this.getAttribute('text');
  }

  set text(value) {
    this.setAttribute('text', value);
  }

  get type() {
    return this.getAttribute('type');
  }

  set type(value) {
    this.setAttribute('type', value);
  }
}

customElements.define('sc-chat-message', ChatMessage);


const chatContainerTemplate = document.createElement('template');
chatContainerTemplate.innerHTML = `
<style>
  :host {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: var(--cc-bg, rgba(0, 0, 0, 0.3));
    border-radius: var(--cc-border-radius, 12px);
    overflow: hidden;
  }

  .header {
    padding: 12px 16px;
    background: var(--cc-header-bg, rgba(0, 0, 0, 0.4));
    border-bottom: 1px solid var(--cc-border-color, rgba(255, 255, 255, 0.1));
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .title {
    font-size: var(--cc-title-size, 14px);
    font-weight: 600;
    color: var(--cc-title-color, #fff);
  }

  .count {
    font-size: var(--cc-count-size, 12px);
    color: var(--cc-count-color, rgba(255, 255, 255, 0.6));
  }

  .messages {
    flex: 1;
    padding: 8px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }

  .messages::-webkit-scrollbar {
    width: 6px;
  }

  .messages::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 3px;
  }

  .messages::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 3px;
  }

  .messages::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.3);
  }

  .auto-scroll-indicator {
    position: absolute;
    bottom: 70px;
    left: 50%;
    transform: translateX(-50%);
    padding: 6px 16px;
    background: var(--cc-indicator-bg, rgba(74, 108, 247, 0.9));
    border-radius: 20px;
    font-size: 12px;
    color: #fff;
    cursor: pointer;
    pointer-events: auto;
    opacity: 0;
    transition: opacity 0.3s;
    z-index: 10;
  }

  .auto-scroll-indicator.visible {
    opacity: 1;
  }

  .input-area {
    padding: 12px;
    background: var(--cc-input-bg, rgba(0, 0, 0, 0.4));
    border-top: 1px solid var(--cc-border-color, rgba(255, 255, 255, 0.1));
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .input-area.hidden {
    display: none;
  }

  .input {
    flex: 1;
    padding: 10px 14px;
    border: none;
    border-radius: 20px;
    background: var(--cc-input-field-bg, rgba(255, 255, 255, 0.1));
    color: var(--cc-input-text-color, #fff);
    font-size: var(--cc-input-size, 14px);
    outline: none;
  }

  .input::placeholder {
    color: rgba(255, 255, 255, 0.4);
  }

  .input:focus {
    background: var(--cc-input-focus-bg, rgba(255, 255, 255, 0.15));
  }

  .send-btn {
    padding: 10px 20px;
    border: none;
    border-radius: 20px;
    background: var(--cc-send-btn-bg, linear-gradient(135deg, #4a6cf7, #667eea));
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .send-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(74, 108, 247, 0.4);
  }

  .send-btn:active {
    transform: translateY(0);
  }
</style>

<div class="header">
  <span class="title">聊天</span>
  <span class="count">0 条消息</span>
</div>

<div class="messages"></div>
<div class="auto-scroll-indicator">点击查看新消息</div>

<div class="input-area">
  <input class="input" type="text" placeholder="说点什么...">
  <button class="send-btn">发送</button>
</div>
`;

export class ChatContainer extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'max-messages', 'show-input', 'auto-scroll'];
  }

  #messages = [];
  #messageCount = 0;
  #isAutoScroll = true;
  #autoScrollThreshold = 50;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(chatContainerTemplate.content.cloneNode(true));
  }

  connectedCallback() {
    this.#initElements();
    this.#bindEvents();
    this.#updateUI();
  }

  #initElements() {
    this.messagesEl = this.shadowRoot.querySelector('.messages');
    this.countEl = this.shadowRoot.querySelector('.count');
    this.inputAreaEl = this.shadowRoot.querySelector('.input-area');
    this.inputEl = this.shadowRoot.querySelector('.input');
    this.sendBtnEl = this.shadowRoot.querySelector('.send-btn');
    this.autoScrollIndicator = this.shadowRoot.querySelector('.auto-scroll-indicator');
  }

  #bindEvents() {
    this.messagesEl.addEventListener('scroll', () => {
      const { scrollHeight, scrollTop, clientHeight } = this.messagesEl;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      
      if (distanceFromBottom < this.#autoScrollThreshold) {
        this.#isAutoScroll = true;
        this.autoScrollIndicator.classList.remove('visible');
      } else {
        this.#isAutoScroll = false;
      }
    });

    this.autoScrollIndicator.addEventListener('click', () => {
      this.scrollToBottom();
    });

    this.sendBtnEl.addEventListener('click', () => this.#sendMessage());
    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.#sendMessage();
      }
    });
  }

  #sendMessage() {
    const text = this.inputEl.value.trim();
    if (!text) return;

    this.dispatchEvent(new CustomEvent('send-message', {
      bubbles: true,
      composed: true,
      detail: { text }
    }));

    this.inputEl.value = '';
  }

  #updateUI() {
    const title = this.getAttribute('title');
    const showInput = this.getAttribute('show-input') !== 'false';

    if (title) {
      this.shadowRoot.querySelector('.title').textContent = title;
    }

    if (!showInput) {
      this.inputAreaEl.classList.add('hidden');
    } else {
      this.inputAreaEl.classList.remove('hidden');
    }
  }

  addMessage(options) {
    const maxMessages = parseInt(this.getAttribute('max-messages')) || 100;
    
    const message = document.createElement('sc-chat-message');
    
    if (typeof options === 'string') {
      message.setAttribute('text', options);
    } else {
      if (options.avatar) message.setAttribute('avatar', options.avatar);
      if (options.username) message.setAttribute('username', options.username);
      if (options.text) message.setAttribute('text', options.text);
      if (options.type) message.setAttribute('type', options.type);
      if (options.badges) message.setAttribute('badges', options.badges);
      if (options.highlighted) message.setAttribute('highlighted', '');
      message.setAttribute('timestamp', options.timestamp || Date.now().toString());
    }

    this.messagesEl.appendChild(message);
    this.#messages.push(message);
    this.#messageCount++;

    this.countEl.textContent = `${this.#messageCount} 条消息`;

    while (this.#messages.length > maxMessages) {
      const oldMessage = this.#messages.shift();
      oldMessage.remove();
    }

    if (this.#isAutoScroll) {
      this.scrollToBottom();
    } else {
      this.autoScrollIndicator.classList.add('visible');
    }

    return message;
  }

  scrollToBottom() {
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    this.#isAutoScroll = true;
    this.autoScrollIndicator.classList.remove('visible');
  }

  clear() {
    this.messagesEl.innerHTML = '';
    this.#messages = [];
    this.#messageCount = 0;
    this.countEl.textContent = '0 条消息';
  }

  get messageCount() {
    return this.#messageCount;
  }
}

customElements.define('sc-chat-container', ChatContainer);
