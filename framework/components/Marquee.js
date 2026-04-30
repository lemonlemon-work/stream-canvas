const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--mq-bg, rgba(0, 0, 0, 0.5));
    border-radius: var(--mq-radius, 0);
    overflow: hidden;
    position: relative;
  }

  .container {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    overflow: hidden;
    position: relative;
  }

  .track {
    display: flex;
    align-items: center;
    white-space: nowrap;
    animation: scroll var(--mq-duration, 20s) linear infinite;
    will-change: transform;
  }

  @keyframes scroll {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-50%);
    }
  }

  .item {
    display: inline-flex;
    align-items: center;
    padding: var(--mq-item-padding, 0 40px);
    font-size: var(--mq-text-size, 16px);
    color: var(--mq-text-color, #fff);
    font-weight: var(--mq-text-weight, 500);
  }

  .item-icon {
    margin-right: var(--mq-icon-gap, 8px);
    font-size: var(--mq-icon-size, 20px);
  }

  .title-wrapper {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    padding: var(--mq-title-padding, 0 20px);
    background: var(--mq-title-bg, linear-gradient(135deg, #4a6cf7, #667eea));
    color: var(--mq-title-color, #fff);
    font-weight: var(--mq-title-weight, 700);
    font-size: var(--mq-title-size, 16px);
    z-index: 10;
    border-radius: var(--mq-radius, 0) 0 0 var(--mq-radius, 0);
  }

  :host([title=""]) .title-wrapper,
  :host(:not([title])) .title-wrapper {
    display: none;
  }

  .fade-left,
  .fade-right {
    position: absolute;
    top: 0;
    bottom: 0;
    width: var(--mq-fade-width, 60px);
    pointer-events: none;
    z-index: 5;
  }

  .fade-left {
    left: 0;
    background: linear-gradient(to right, var(--mq-bg, rgba(0, 0, 0, 0.5)), transparent);
  }

  .fade-right {
    right: 0;
    background: linear-gradient(to left, var(--mq-bg, rgba(0, 0, 0, 0.5)), transparent);
  }

  :host([title]) .fade-left {
    display: none;
  }

  :host([paused="true"]) .track {
    animation-play-state: paused;
  }

  :host([direction="right"]) .track {
    animation-direction: reverse;
  }

  .border-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border: var(--mq-border, none);
    border-radius: var(--mq-radius, 0);
    pointer-events: none;
    z-index: 20;
  }
</style>

<div class="title-wrapper"></div>
<div class="fade-left"></div>
<div class="container">
  <div class="track"></div>
</div>
<div class="fade-right"></div>
<div class="border-overlay"></div>
`;

export class Marquee extends HTMLElement {
  static get observedAttributes() {
    return ['items', 'title', 'speed', 'paused', 'direction'];
  }

  #items = [];
  #trackEl = null;
  #titleEl = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.#trackEl = this.shadowRoot.querySelector('.track');
    this.#titleEl = this.shadowRoot.querySelector('.title-wrapper');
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
    const title = this.getAttribute('title');
    const itemsAttr = this.getAttribute('items');
    const speed = this.getAttribute('speed') || 'normal';

    if (title) {
      this.#titleEl.textContent = title;
    }

    if (itemsAttr) {
      try {
        this.#items = JSON.parse(itemsAttr);
      } catch {
        this.#items = itemsAttr.split('|').map(s => s.trim());
      }
    }

    this.#updateTrack();
    this.#updateSpeed(speed);
  }

  #updateTrack() {
    if (this.#items.length === 0) return;

    let trackContent = '';
    
    for (let i = 0; i < 2; i++) {
      this.#items.forEach(item => {
        const icon = item.icon || '';
        const text = typeof item === 'string' ? item : (item.text || '');
        
        trackContent += `
          <span class="item">
            ${icon ? `<span class="item-icon">${icon}</span>` : ''}
            ${text}
          </span>
        `;
      });
    }

    this.#trackEl.innerHTML = trackContent;
  }

  #updateSpeed(speed) {
    const durations = {
      slow: '30s',
      normal: '20s',
      fast: '10s'
    };
    const duration = durations[speed] || speed;
    this.style.setProperty('--mq-duration', duration);
  }

  setItems(items) {
    this.#items = items;
    this.#updateTrack();
    return this;
  }

  addItem(item) {
    this.#items.push(item);
    this.#updateTrack();
    return this;
  }

  clear() {
    this.#items = [];
    this.#trackEl.innerHTML = '';
    return this;
  }

  pause() {
    this.setAttribute('paused', 'true');
    return this;
  }

  play() {
    this.removeAttribute('paused');
    return this;
  }

  get items() {
    return [...this.#items];
  }
}

customElements.define('sc-marquee', Marquee);
