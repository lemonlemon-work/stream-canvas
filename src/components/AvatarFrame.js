const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: inline-block;
    position: relative;
    width: var(--af-size, 64px);
    height: var(--af-size, 64px);
  }

  .wrapper {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    overflow: hidden;
  }

  .avatar {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
  }

  .frame {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 50%;
    pointer-events: none;
    z-index: 2;
  }

  :host([frame="golden"]) .frame {
    border: 3px solid;
    border-image: linear-gradient(45deg, #ffd700, #ffed4a, #ffd700) 1;
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.6), inset 0 0 10px rgba(255, 215, 0, 0.3);
    animation: goldenPulse 2s infinite;
  }

  :host([frame="rainbow"]) .frame {
    background: linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #8b00ff);
    background-size: 400% 400%;
    padding: 3px;
    animation: rainbowSpin 3s linear infinite;
  }

  :host([frame="rainbow"]) .avatar {
    position: relative;
    z-index: 1;
  }

  :host([frame="flame"]) .frame {
    border: 3px solid #ff4500;
    box-shadow: 0 0 15px rgba(255, 69, 0, 0.8), 0 0 30px rgba(255, 69, 0, 0.4);
    animation: flameFlicker 0.5s infinite alternate;
  }

  :host([frame="ice"]) .frame {
    border: 3px solid #00bfff;
    box-shadow: 0 0 20px rgba(0, 191, 255, 0.6), inset 0 0 15px rgba(135, 206, 250, 0.3);
    animation: icePulse 2s infinite;
  }

  .level-badge {
    position: absolute;
    bottom: -4px;
    right: -4px;
    width: var(--af-badge-size, 24px);
    height: var(--af-badge-size, 24px);
    background: linear-gradient(135deg, var(--af-badge-bg-start, #667eea), var(--af-badge-bg-end, #764ba2));
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--af-badge-font-size, 12px);
    font-weight: 700;
    color: var(--af-badge-color, #fff);
    border: 2px solid var(--af-badge-border, #fff);
    z-index: 3;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }

  .online-indicator {
    position: absolute;
    top: 2px;
    right: 2px;
    width: var(--af-indicator-size, 16px);
    height: var(--af-indicator-size, 16px);
    background: var(--af-indicator-color, #22c55e);
    border-radius: 50%;
    border: 2px solid var(--af-indicator-border, #fff);
    z-index: 3;
    animation: onlinePulse 2s infinite;
  }

  :host([online="false"]) .online-indicator {
    display: none;
  }

  .username {
    position: absolute;
    bottom: -24px;
    left: 50%;
    transform: translateX(-50%);
    font-size: var(--af-username-size, 12px);
    color: var(--af-username-color, #fff);
    font-weight: 600;
    white-space: nowrap;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  }

  @keyframes goldenPulse {
    0%, 100% { box-shadow: 0 0 20px rgba(255, 215, 0, 0.6), inset 0 0 10px rgba(255, 215, 0, 0.3); }
    50% { box-shadow: 0 0 30px rgba(255, 215, 0, 0.8), inset 0 0 15px rgba(255, 215, 0, 0.5); }
  }

  @keyframes rainbowSpin {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes flameFlicker {
    0% { box-shadow: 0 0 15px rgba(255, 69, 0, 0.8), 0 0 30px rgba(255, 69, 0, 0.4); }
    100% { box-shadow: 0 0 20px rgba(255, 100, 0, 0.9), 0 0 40px rgba(255, 100, 0, 0.6); }
  }

  @keyframes icePulse {
    0%, 100% { box-shadow: 0 0 20px rgba(0, 191, 255, 0.6), inset 0 0 15px rgba(135, 206, 250, 0.3); }
    50% { box-shadow: 0 0 30px rgba(0, 191, 255, 0.8), inset 0 0 20px rgba(135, 206, 250, 0.5); }
  }

  @keyframes onlinePulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.1); opacity: 0.8; }
  }
</style>

<div class="wrapper">
  <img class="avatar" src="" alt="Avatar">
  <div class="frame"></div>
  <div class="online-indicator"></div>
  <div class="level-badge" style="display: none;"></div>
  <div class="username" style="display: none;"></div>
</div>
`;

export class AvatarFrame extends HTMLElement {
  static get observedAttributes() {
    return ['src', 'frame', 'level', 'username', 'size', 'online'];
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
    const avatar = this.shadowRoot.querySelector('.avatar');
    const levelBadge = this.shadowRoot.querySelector('.level-badge');
    const usernameEl = this.shadowRoot.querySelector('.username');

    const src = this.getAttribute('src');
    const level = this.getAttribute('level');
    const username = this.getAttribute('username');
    const size = this.getAttribute('size');

    if (src) {
      avatar.src = src;
    } else {
      avatar.src = this.#generateDefaultAvatar();
    }

    if (size) {
      this.style.setProperty('--af-size', size);
    }

    if (level) {
      levelBadge.textContent = level;
      levelBadge.style.display = '';
      this.#updateLevelBadge(parseInt(level));
    }

    if (username) {
      usernameEl.textContent = username;
      usernameEl.style.display = '';
    }
  }

  #updateLevelBadge(level) {
    const badge = this.shadowRoot.querySelector('.level-badge');
    let startColor, endColor;

    if (level >= 50) {
      startColor = '#ffd700';
      endColor = '#ff8c00';
    } else if (level >= 30) {
      startColor = '#9b59b6';
      endColor = '#8e44ad';
    } else if (level >= 15) {
      startColor = '#3498db';
      endColor = '#2980b9';
    } else {
      startColor = '#667eea';
      endColor = '#764ba2';
    }

    badge.style.setProperty('--af-badge-bg-start', startColor);
    badge.style.setProperty('--af-badge-bg-end', endColor);
  }

  #generateDefaultAvatar() {
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createLinearGradient(0, 0, 100, 100);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 100, 100);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 50, 50);
    
    return canvas.toDataURL();
  }

  get src() {
    return this.getAttribute('src');
  }

  set src(value) {
    this.setAttribute('src', value);
  }

  get frame() {
    return this.getAttribute('frame');
  }

  set frame(value) {
    this.setAttribute('frame', value);
  }

  get level() {
    return this.getAttribute('level');
  }

  set level(value) {
    this.setAttribute('level', value);
  }

  get username() {
    return this.getAttribute('username');
  }

  set username(value) {
    this.setAttribute('username', value);
  }
}

customElements.define('sc-avatar-frame', AvatarFrame);
