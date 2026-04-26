const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    position: fixed;
    pointer-events: none;
    z-index: 1000;
  }

  .gift-wrapper {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .gift-icon {
    font-size: var(--gift-icon-size, 48px);
    filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
  }

  .gift-text {
    margin-top: 8px;
    font-size: var(--gift-text-size, 14px);
    color: var(--gift-text-color, #fff);
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
    text-align: center;
    white-space: nowrap;
  }

  .gift-username {
    font-weight: 700;
    color: var(--gift-username-color, #ffd700);
  }

  .gift-count {
    position: absolute;
    top: -10px;
    right: -20px;
    background: linear-gradient(135deg, #ff6b6b, #ee5a24);
    color: #fff;
    font-size: var(--gift-count-size, 16px);
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 20px;
    min-width: 32px;
    text-align: center;
    box-shadow: 0 2px 8px rgba(238, 90, 36, 0.5);
  }

  :host([animation="fly"]) {
    animation: flyIn var(--gift-duration, 2s) ease-out forwards;
  }

  :host([animation="bounce"]) {
    animation: bounceIn var(--gift-duration, 1.5s) ease-out forwards;
  }

  :host([animation="explode"]) {
    animation: explode var(--gift-duration, 2s) ease-out forwards;
  }

  :host([animation="rain"]) {
    animation: rainDown var(--gift-duration, 3s) ease-in forwards;
  }

  @keyframes flyIn {
    0% {
      transform: translateX(-100vw) scale(0.5);
      opacity: 0;
    }
    30% {
      transform: translateX(10vw) scale(1.2);
      opacity: 1;
    }
    50% {
      transform: translateX(0) scale(1);
    }
    100% {
      transform: translateX(50vw) scale(0.8);
      opacity: 0;
    }
  }

  @keyframes bounceIn {
    0% {
      transform: scale(0) translateY(100px);
      opacity: 0;
    }
    50% {
      transform: scale(1.2) translateY(-20px);
      opacity: 1;
    }
    70% {
      transform: scale(0.9) translateY(10px);
    }
    85% {
      transform: scale(1.05) translateY(-5px);
    }
    100% {
      transform: scale(1) translateY(0);
      opacity: 0;
    }
  }

  @keyframes explode {
    0% {
      transform: scale(0) rotate(0deg);
      opacity: 0;
    }
    20% {
      transform: scale(1.5) rotate(180deg);
      opacity: 1;
    }
    40% {
      transform: scale(0.8) rotate(360deg);
    }
    60% {
      transform: scale(1.2) rotate(540deg);
    }
    100% {
      transform: scale(0) rotate(720deg);
      opacity: 0;
    }
  }

  @keyframes rainDown {
    0% {
      transform: translateY(-100px) rotate(0deg);
      opacity: 0;
    }
    20% {
      opacity: 1;
    }
    100% {
      transform: translateY(100vh) rotate(360deg);
      opacity: 0;
    }
  }

  .particles {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  .particle {
    position: absolute;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    animation: particleFly 1s ease-out forwards;
  }

  @keyframes particleFly {
    0% {
      transform: translate(0, 0) scale(1);
      opacity: 1;
    }
    100% {
      transform: translate(var(--tx), var(--ty)) scale(0);
      opacity: 0;
    }
  }
</style>

<div class="gift-wrapper">
  <span class="gift-icon"></span>
  <div class="gift-count" style="display: none;"></div>
  <div class="gift-text" style="display: none;">
    <span class="gift-username"></span>
    <span class="gift-action"></span>
  </div>
  <div class="particles"></div>
</div>
`;

const GIFT_ICONS = {
  heart: '❤️',
  star: '⭐',
  rocket: '🚀',
  diamond: '💎',
  crown: '👑',
  flower: '🌸',
  gift: '🎁',
  fire: '🔥',
  lightning: '⚡',
  rainbow: '🌈',
  money: '💰',
  trophy: '🏆',
  balloon: '🎈',
  cake: '🎂',
  confetti: '🎊'
};

const GIFT_COLORS = {
  heart: ['#ff6b6b', '#ee5a24', '#f8c291'],
  star: ['#ffd700', '#ffed4a', '#fff3cd'],
  rocket: ['#4a6cf7', '#74b9ff', '#a29bfe'],
  diamond: ['#00d2d3', '#48dbfb', '#54a0ff'],
  crown: ['#ffd700', '#f39c12', '#e67e22'],
  default: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4']
};

export class Gift extends HTMLElement {
  static get observedAttributes() {
    return ['type', 'username', 'count', 'animation', 'text'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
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
    const iconEl = this.shadowRoot.querySelector('.gift-icon');
    const countEl = this.shadowRoot.querySelector('.gift-count');
    const textEl = this.shadowRoot.querySelector('.gift-text');
    const usernameEl = this.shadowRoot.querySelector('.gift-username');
    const actionEl = this.shadowRoot.querySelector('.gift-action');

    const type = this.getAttribute('type') || 'heart';
    const username = this.getAttribute('username');
    const count = this.getAttribute('count');
    const text = this.getAttribute('text');

    iconEl.textContent = GIFT_ICONS[type] || GIFT_ICONS.heart;

    if (count && parseInt(count) > 1) {
      countEl.textContent = `x${count}`;
      countEl.style.display = '';
    }

    if (username || text) {
      textEl.style.display = '';
      
      if (username) {
        usernameEl.textContent = username + ' ';
      }
      
      actionEl.textContent = text || '送出了礼物';
    }
  }

  #setupAnimation() {
    const animation = this.getAttribute('animation') || 'fly';
    this.setAttribute('animation', animation);

    if (animation === 'explode') {
      this.#createParticles();
    }

    this.addEventListener('animationend', () => {
      this.dispatchEvent(new CustomEvent('gift-end', {
        bubbles: true,
        composed: true
      }));
      this.remove();
    });
  }

  #createParticles() {
    const particlesContainer = this.shadowRoot.querySelector('.particles');
    const type = this.getAttribute('type') || 'default';
    const colors = GIFT_COLORS[type] || GIFT_COLORS.default;

    for (let i = 0; i < 12; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      
      const angle = (i / 12) * Math.PI * 2;
      const distance = 80 + Math.random() * 60;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      
      particle.style.setProperty('--tx', tx + 'px');
      particle.style.setProperty('--ty', ty + 'px');
      particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      particle.style.animationDelay = (Math.random() * 0.2) + 's';
      
      particlesContainer.appendChild(particle);
    }
  }

  get type() {
    return this.getAttribute('type');
  }

  set type(value) {
    this.setAttribute('type', value);
  }

  get username() {
    return this.getAttribute('username');
  }

  set username(value) {
    this.setAttribute('username', value);
  }

  get count() {
    return this.getAttribute('count');
  }

  set count(value) {
    this.setAttribute('count', value);
  }
}

customElements.define('sc-gift', Gift);


const managerTemplate = document.createElement('template');
managerTemplate.innerHTML = `
<style>
  :host {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
    z-index: 9999;
  }
</style>
<slot></slot>
`;

export class GiftManager extends HTMLElement {
  #queue = [];
  #isPlaying = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(managerTemplate.content.cloneNode(true));
  }

  sendGift(options) {
    const gift = document.createElement('sc-gift');
    
    if (typeof options === 'string') {
      gift.setAttribute('type', options);
    } else {
      if (options.type) gift.setAttribute('type', options.type);
      if (options.username) gift.setAttribute('username', options.username);
      if (options.count) gift.setAttribute('count', options.count);
      if (options.animation) gift.setAttribute('animation', options.animation);
      if (options.text) gift.setAttribute('text', options.text);
      if (options.x !== undefined) gift.style.left = options.x + 'px';
      if (options.y !== undefined) gift.style.top = options.y + 'px';
    }

    if (!gift.style.left) {
      gift.style.left = '100px';
    }
    if (!gift.style.top) {
      gift.style.top = (100 + Math.random() * 200) + 'px';
    }

    this.#queue.push(gift);
    this.#playQueue();
  }

  async #playQueue() {
    if (this.#isPlaying || this.#queue.length === 0) return;
    this.#isPlaying = true;

    while (this.#queue.length > 0) {
      const gift = this.#queue.shift();
      this.appendChild(gift);
      
      await new Promise(resolve => {
        gift.addEventListener('gift-end', resolve);
        setTimeout(resolve, 3000);
      });

      await new Promise(resolve => setTimeout(resolve, 300));
    }

    this.#isPlaying = false;
  }

  clear() {
    this.#queue = [];
    this.querySelectorAll('sc-gift').forEach(el => el.remove());
  }
}

customElements.define('sc-gift-manager', GiftManager);
