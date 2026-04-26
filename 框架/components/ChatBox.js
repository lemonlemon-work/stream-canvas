const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: var(--cb-bg, rgba(0, 0, 0, 0.6));
    border-radius: var(--cb-radius, 0);
    overflow: hidden;
    font-family: var(--cb-font, -apple-system, sans-serif);
  }

  .header {
    padding: var(--cb-header-padding, 10px 16px);
    background: var(--cb-header-bg, rgba(0, 0, 0, 0.3));
    border-bottom: var(--cb-border, 1px solid rgba(255,255,255,0.1));
    display: none;
    align-items: center;
    justify-content: space-between;
  }

  :host([header="true"]) .header {
    display: flex;
  }

  .title {
    font-size: var(--cb-title-size, 14px);
    font-weight: var(--cb-title-weight, 600);
    color: var(--cb-title-color, #fff);
  }

  .messages {
    flex: 1;
    padding: var(--cb-padding, 12px);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: var(--cb-gap, 8px);
    scroll-behavior: smooth;
  }

  .messages::-webkit-scrollbar {
    width: var(--cb-scrollbar-width, 4px);
  }

  .messages::-webkit-scrollbar-track {
    background: var(--cb-scrollbar-track, transparent);
  }

  .messages::-webkit-scrollbar-thumb {
    background: var(--cb-scrollbar-thumb, rgba(255,255,255,0.2));
    border-radius: 2px;
  }

  .message {
    display: var(--cb-message-display, flex);
    align-items: flex-start;
    gap: var(--cb-msg-gap, 8px);
    padding: var(--cb-msg-padding, 6px 10px);
    background: var(--cb-msg-bg, rgba(255,255,255,0.05));
    border-radius: var(--cb-msg-radius, 6px);
    animation: msgIn var(--cb-msg-anim-duration, 0.3s) ease-out;
    max-width: 100%;
    word-break: break-word;
  }

  @keyframes msgIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .avatar {
    width: var(--cb-avatar-size, 32px);
    height: var(--cb-avatar-size, 32px);
    border-radius: var(--cb-avatar-radius, 50%);
    object-fit: cover;
    flex-shrink: 0;
    display: var(--cb-avatar-display, block);
  }

  :host([avatar="false"]) .avatar {
    display: none;
  }

  .content {
    flex: 1;
    min-width: 0;
  }

  .username {
    font-size: var(--cb-username-size, 13px);
    font-weight: var(--cb-username-weight, 600);
    color: var(--cb-username-color, #7dd3fc);
    margin-bottom: 2px;
  }

  .text {
    font-size: var(--cb-text-size, 14px);
    color: var(--cb-text-color, #fff);
    line-height: var(--cb-line-height, 1.4);
  }

  .system-msg {
    background: var(--cb-system-bg, rgba(255, 215, 0, 0.15));
    border: var(--cb-system-border, 1px solid rgba(255, 215, 0, 0.3));
    justify-content: center;
    text-align: center;
  }

  .system-msg .text {
    color: var(--cb-system-color, #ffd700);
    font-size: var(--cb-system-size, 12px);
  }

  .system-msg .avatar,
  .system-msg .username {
    display: none;
  }

  .highlight-msg {
    background: var(--cb-highlight-bg, rgba(74, 108, 247, 0.2));
    border: var(--cb-highlight-border, 1px solid rgba(74, 108, 247, 0.4));
  }

  .border-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border: var(--cb-border, none);
    border-radius: var(--cb-radius, 0);
    pointer-events: none;
    z-index: 10;
  }

  :host {
    position: relative;
  }
</style>

<div class="header">
  <span class="title">聊天</span>
</div>
<div class="messages"></div>
<div class="border-overlay"></div>
`;

export class ChatBox extends HTMLElement {
  static get observedAttributes() {
    return ['max-messages', 'auto-scroll', 'header', 'avatar'];
  }

  #messages = [];
  #messagesEl = null;
  #autoScroll = true;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.#messagesEl = this.shadowRoot.querySelector('.messages');
  }

  connectedCallback() {
    this.#setupScroll();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue && name === 'auto-scroll') {
      this.#autoScroll = newValue !== 'false';
    }
  }

  #setupScroll() {
    this.#messagesEl.addEventListener('scroll', () => {
      const { scrollHeight, scrollTop, clientHeight } = this.#messagesEl;
      const distance = scrollHeight - scrollTop - clientHeight;
      this.#autoScroll = distance < 30;
    });
  }

  #scrollToBottom() {
    if (this.#autoScroll || this.getAttribute('auto-scroll') !== 'false') {
      requestAnimationFrame(() => {
        this.#messagesEl.scrollTop = this.#messagesEl.scrollHeight;
      });
    }
  }

  add(options) {
    if (typeof options === 'string') {
      options = { text: options };
    }

    const maxMessages = parseInt(this.getAttribute('max-messages')) || 100;
    const { text, username, avatar, type = 'normal', highlighted = false } = options;

    const messageEl = document.createElement('div');
    messageEl.className = `message ${type === 'system' ? 'system-msg' : ''} ${highlighted ? 'highlight-msg' : ''}`;

    const avatarEl = avatar 
      ? `<img class="avatar" src="${avatar}" alt="">` 
      : '<span class="avatar" style="background: var(--cb-avatar-bg, #4a6cf7);"></span>';

    messageEl.innerHTML = `
      ${avatarEl}
      <div class="content">
        ${username ? `<div class="username">${username}</div>` : ''}
        <div class="text">${this.#parseEmoji(text)}</div>
      </div>
    `;

    this.#messagesEl.appendChild(messageEl);
    this.#messages.push(messageEl);

    while (this.#messages.length > maxMessages) {
      const oldMsg = this.#messages.shift();
      oldMsg.remove();
    }

    this.#scrollToBottom();

    this.dispatchEvent(new CustomEvent('message', {
      bubbles: true,
      composed: true,
      detail: options
    }));

    return this;
  }

  #parseEmoji(text) {
    if (!text) return '';
    return text
      .replace(/\[heart\]/g, '❤️')
      .replace(/\[star\]/g, '⭐')
      .replace(/\[smile\]/g, '😊')
      .replace(/\[laugh\]/g, '😂')
      .replace(/\[cry\]/g, '😭')
      .replace(/\[fire\]/g, '🔥')
      .replace(/\[rocket\]/g, '🚀')
      .replace(/\[diamond\]/g, '💎')
      .replace(/\[thumbsup\]/g, '👍')
      .replace(/\[clap\]/g, '👏');
  }

  addSystem(text) {
    return this.add({ text, type: 'system' });
  }

  clear() {
    this.#messagesEl.innerHTML = '';
    this.#messages = [];
    return this;
  }

  scrollToBottom() {
    this.#messagesEl.scrollTop = this.#messagesEl.scrollHeight;
    return this;
  }

  get count() {
    return this.#messages.length;
  }
}

customElements.define('sc-chat', ChatBox);
