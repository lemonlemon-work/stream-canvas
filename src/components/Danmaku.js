const danmakuTemplate = document.createElement('template');
danmakuTemplate.innerHTML = `
<style>
  :host {
    display: inline-block;
    position: absolute;
    white-space: nowrap;
    pointer-events: none;
    line-height: 1;
    will-change: transform;
    text-shadow: 
      1px 1px 0 rgba(0,0,0,0.8),
      -1px 1px 0 rgba(0,0,0,0.8),
      1px -1px 0 rgba(0,0,0,0.8),
      -1px -1px 0 rgba(0,0,0,0.8);
  }

  .danmaku-content {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
  }

  .avatar {
    width: var(--dm-avatar-size, 24px);
    height: var(--dm-avatar-size, 24px);
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--dm-avatar-border, rgba(255,255,255,0.5));
  }

  .username {
    font-size: var(--dm-username-size, 14px);
    color: var(--dm-username-color, #ffd700);
    font-weight: 600;
  }

  .separator {
    color: var(--dm-separator-color, rgba(255,255,255,0.6));
  }

  .text {
    font-size: var(--dm-text-size, 16px);
    color: var(--dm-text-color, #fff);
  }

  :host([type="top"]) {
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    animation: fadeInOut 4s ease-in-out forwards;
  }

  :host([type="bottom"]) {
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    animation: fadeInOut 4s ease-in-out forwards;
  }

  :host([type="scroll"]) {
    right: 0;
    animation: scrollRight var(--dm-duration, 8s) linear forwards;
  }

  @keyframes scrollRight {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(calc(-100vw - 100%));
    }
  }

  @keyframes fadeInOut {
    0% { opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { opacity: 0; }
  }
</style>
<div class="danmaku-content">
  <img class="avatar" src="" alt="" style="display: none;">
  <span class="username" style="display: none;"></span>
  <span class="separator" style="display: none;">:</span>
  <span class="text"></span>
</div>
`;

export class Danmaku extends HTMLElement {
  static get observedAttributes() {
    return ['text', 'username', 'avatar', 'type', 'color', 'duration'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(danmakuTemplate.content.cloneNode(true));
  }

  connectedCallback() {
    this.#render();
    this.#setupAnimation();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.#render();
    }
  }

  #render() {
    const avatarEl = this.shadowRoot.querySelector('.avatar');
    const usernameEl = this.shadowRoot.querySelector('.username');
    const separatorEl = this.shadowRoot.querySelector('.separator');
    const textEl = this.shadowRoot.querySelector('.text');

    const avatar = this.getAttribute('avatar');
    const username = this.getAttribute('username');
    const text = this.getAttribute('text') || '';
    const color = this.getAttribute('color');

    if (avatar) {
      avatarEl.src = avatar;
      avatarEl.style.display = '';
    }

    if (username) {
      usernameEl.textContent = username;
      usernameEl.style.display = '';
      separatorEl.style.display = '';
    }

    textEl.textContent = text;

    if (color) {
      textEl.style.color = color;
    }
  }

  #setupAnimation() {
    const duration = this.getAttribute('duration');
    if (duration) {
      this.style.setProperty('--dm-duration', duration + 's');
    }

    this.addEventListener('animationend', () => {
      this.dispatchEvent(new CustomEvent('danmaku-end', {
        bubbles: true,
        composed: true
      }));
    });
  }

  get text() {
    return this.getAttribute('text');
  }

  set text(value) {
    this.setAttribute('text', value);
  }

  get username() {
    return this.getAttribute('username');
  }

  set username(value) {
    this.setAttribute('username', value);
  }

  get avatar() {
    return this.getAttribute('avatar');
  }

  set avatar(value) {
    this.setAttribute('avatar', value);
  }

  get type() {
    return this.getAttribute('type') || 'scroll';
  }

  set type(value) {
    this.setAttribute('type', value);
  }
}

customElements.define('sc-danmaku', Danmaku);


const containerTemplate = document.createElement('template');
containerTemplate.innerHTML = `
<style>
  :host {
    display: block;
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    pointer-events: none;
  }

  .channel {
    position: absolute;
    left: 0;
    right: 0;
    pointer-events: none;
  }
</style>
<slot></slot>
`;

export class DanmakuContainer extends HTMLElement {
  static get observedAttributes() {
    return ['density', 'speed', 'enabled'];
  }

  #channels = [];
  #channelHeights = [];
  #activeDanmakus = new Set();
  #queue = [];
  #isProcessing = false;
  #observer = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(containerTemplate.content.cloneNode(true));
  }

  connectedCallback() {
    this.#calculateChannels();
    this.#setupObserver();
  }

  disconnectedCallback() {
    if (this.#observer) {
      this.#observer.disconnect();
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue && name === 'density') {
      this.#calculateChannels();
    }
  }

  #calculateChannels() {
    const density = parseInt(this.getAttribute('density')) || 8;
    const containerHeight = this.offsetHeight || 400;
    const channelHeight = 36;
    
    this.#channels = [];
    this.#channelHeights = [];
    
    const maxChannels = Math.min(density, Math.floor(containerHeight / channelHeight));
    
    for (let i = 0; i < maxChannels; i++) {
      this.#channels.push([]);
      this.#channelHeights.push(i * channelHeight);
    }
  }

  #setupObserver() {
    this.#observer = new ResizeObserver(() => {
      this.#calculateChannels();
    });
    this.#observer.observe(this);
  }

  #findAvailableChannel(danmakuWidth) {
    const speed = parseFloat(this.getAttribute('speed')) || 1;
    
    for (let i = 0; i < this.#channels.length; i++) {
      const channel = this.#channels[i];
      const lastDanmaku = channel[channel.length - 1];
      
      if (!lastDanmaku) {
        return i;
      }
      
      const lastProgress = lastDanmaku.dataset.progress || 0;
      const timePassed = (Date.now() - (lastDanmaku.dataset.startTime || 0)) / 1000;
      const estimatedProgress = Math.min(1, lastProgress + (timePassed * speed * 0.1));
      
      if (estimatedProgress > 0.3) {
        return i;
      }
    }
    
    return Math.floor(Math.random() * this.#channels.length);
  }

  addDanmaku(options) {
    const enabled = this.getAttribute('enabled') !== 'false';
    if (!enabled) return;

    if (typeof options === 'string') {
      options = { text: options };
    }

    const danmaku = document.createElement('sc-danmaku');
    danmaku.setAttribute('text', options.text || '');
    
    if (options.username) danmaku.setAttribute('username', options.username);
    if (options.avatar) danmaku.setAttribute('avatar', options.avatar);
    if (options.type) danmaku.setAttribute('type', options.type);
    if (options.color) danmaku.setAttribute('color', options.color);
    if (options.duration) danmaku.setAttribute('duration', options.duration);

    this.#queue.push(danmaku);
    this.#processQueue();
  }

  async #processQueue() {
    if (this.#isProcessing || this.#queue.length === 0) return;
    this.#isProcessing = true;

    while (this.#queue.length > 0) {
      const danmaku = this.#queue.shift();
      this.appendChild(danmaku);
      
      const type = danmaku.type;
      
      if (type === 'top' || type === 'bottom') {
        danmaku.style.top = type === 'top' ? '20px' : 'auto';
        danmaku.style.bottom = type === 'bottom' ? '20px' : 'auto';
        danmaku.style.left = '50%';
        danmaku.style.transform = 'translateX(-50%)';
      } else {
        const channelIndex = this.#findAvailableChannel(danmaku.offsetWidth);
        danmaku.style.top = this.#channelHeights[channelIndex] + 'px';
        danmaku.dataset.startTime = Date.now();
        danmaku.dataset.progress = '0';
        
        if (this.#channels[channelIndex]) {
          this.#channels[channelIndex].push(danmaku);
        }
      }

      this.#activeDanmakus.add(danmaku);

      danmaku.addEventListener('danmaku-end', () => {
        this.#activeDanmakus.delete(danmaku);
        danmaku.remove();
      });

      await new Promise(resolve => setTimeout(resolve, 100));
    }

    this.#isProcessing = false;
  }

  clear() {
    this.#queue = [];
    this.querySelectorAll('sc-danmaku').forEach(el => el.remove());
    this.#activeDanmakus.clear();
    this.#channels.forEach(channel => channel.length = 0);
  }

  get count() {
    return this.#activeDanmakus.size;
  }
}

customElements.define('sc-danmaku-container', DanmakuContainer);
