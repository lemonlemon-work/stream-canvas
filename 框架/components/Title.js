const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: flex;
    align-items: center;
    justify-content: var(--t-align, center);
    width: 100%;
    height: 100%;
    background: var(--t-bg, linear-gradient(135deg, rgba(74, 108, 247, 0.8), rgba(102, 126, 234, 0.8)));
    border-radius: var(--t-radius, 0);
    padding: var(--t-padding, 12px 24px);
    box-sizing: border-box;
    position: relative;
  }

  .content {
    display: flex;
    align-items: center;
    gap: var(--t-gap, 12px);
  }

  .icon {
    font-size: var(--t-icon-size, 28px);
    animation: var(--t-icon-animation, none);
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-5px); }
  }

  .text-wrapper {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .main-text {
    font-size: var(--t-size, 20px);
    font-weight: var(--t-weight, 700);
    color: var(--t-color, #fff);
    text-shadow: var(--t-shadow, 0 2px 4px rgba(0,0,0,0.3));
    letter-spacing: var(--t-spacing, 1px);
  }

  .sub-text {
    font-size: var(--t-sub-size, 12px);
    color: var(--t-sub-color, rgba(255,255,255,0.7));
    font-weight: var(--t-sub-weight, 500);
  }

  :host([sub=""]) .sub-text,
  :host(:not([sub])) .sub-text {
    display: none;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: var(--t-badge-padding, 4px 10px);
    background: var(--t-badge-bg, rgba(255, 255, 255, 0.2));
    border-radius: var(--t-badge-radius, 4px);
    font-size: var(--t-badge-size, 11px);
    color: var(--t-badge-color, #fff);
    font-weight: var(--t-badge-weight, 600);
    margin-left: 8px;
    text-transform: uppercase;
  }

  :host([badge=""]) .badge,
  :host(:not([badge])) .badge {
    display: none;
  }

  .border-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border: var(--t-border, none);
    border-radius: var(--t-radius, 0);
    pointer-events: none;
    z-index: 10;
  }
</style>

<div class="content">
  <span class="icon"></span>
  <div class="text-wrapper">
    <span class="main-text">
      <slot></slot>
      <span class="badge"></span>
    </span>
    <span class="sub-text"></span>
  </div>
</div>
<div class="border-overlay"></div>
`;

export class Title extends HTMLElement {
  static get observedAttributes() {
    return ['text', 'sub', 'icon', 'badge', 'align'];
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
    const mainText = this.getAttribute('text') || this.textContent;
    const subText = this.getAttribute('sub');
    const icon = this.getAttribute('icon');
    const badge = this.getAttribute('badge');
    const align = this.getAttribute('align') || 'center';

    const mainEl = this.shadowRoot.querySelector('.main-text');
    const subEl = this.shadowRoot.querySelector('.sub-text');
    const iconEl = this.shadowRoot.querySelector('.icon');
    const badgeEl = this.shadowRoot.querySelector('.badge');

    if (mainText) {
      mainEl.childNodes[0].nodeValue = mainText;
    }

    if (subText) {
      subEl.textContent = subText;
    }

    if (icon) {
      iconEl.textContent = icon;
    } else {
      iconEl.style.display = 'none';
    }

    if (badge) {
      badgeEl.textContent = badge;
    }

    this.style.setProperty('--t-align', this.#getAlign(align));
  }

  #getAlign(align) {
    const map = {
      left: 'flex-start',
      center: 'center',
      right: 'flex-end'
    };
    return map[align] || 'center';
  }

  get text() {
    return this.getAttribute('text');
  }

  set text(value) {
    this.setAttribute('text', value);
  }

  get sub() {
    return this.getAttribute('sub');
  }

  set sub(value) {
    this.setAttribute('sub', value);
  }

  get icon() {
    return this.getAttribute('icon');
  }

  set icon(value) {
    this.setAttribute('icon', value);
  }
}

customElements.define('sc-title', Title);
