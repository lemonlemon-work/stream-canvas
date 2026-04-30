const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 100px;
    background: var(--sc-bg, #1a1a2e);
    border-radius: var(--sc-radius, 0);
    overflow: hidden;
  }

  video {
    width: 100%;
    height: 100%;
    object-fit: var(--sc-fit, cover);
    display: none;
  }

  video.active {
    display: block;
  }

  .placeholder {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--sc-placeholder-color, rgba(255,255,255,0.5));
    font-size: var(--sc-placeholder-size, 14px);
    text-align: center;
    padding: 20px;
  }

  .placeholder-icon {
    font-size: var(--sc-icon-size, 48px);
    margin-bottom: 12px;
    opacity: 0.6;
  }

  .placeholder-hint {
    font-size: var(--sc-hint-size, 12px);
    opacity: 0.7;
    margin-top: 8px;
  }

  .control-btn {
    position: absolute;
    bottom: var(--sc-btn-offset, 12px);
    right: var(--sc-btn-offset, 12px);
    padding: 10px 20px;
    background: var(--sc-btn-bg, rgba(0,0,0,0.6));
    color: var(--sc-btn-color, #fff);
    border: none;
    border-radius: var(--sc-btn-radius, 6px);
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    display: none;
    backdrop-filter: blur(4px);
    transition: all 0.2s ease;
  }

  .control-btn:hover {
    background: var(--sc-btn-hover-bg, rgba(0,0,0,0.8));
    transform: scale(1.05);
  }

  :host([controls="true"]) .control-btn {
    display: block;
  }

  .border-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border: var(--sc-border, none);
    border-radius: var(--sc-radius, 0);
    pointer-events: none;
    z-index: 10;
  }

  .cursor-status {
    position: absolute;
    top: 10px;
    right: 10px;
    padding: 4px 10px;
    background: rgba(0,0,0,0.5);
    border-radius: 4px;
    font-size: 11px;
    color: #fff;
    z-index: 15;
    display: none;
  }

  :host([debug="true"]) .cursor-status {
    display: block;
  }
</style>

<video playsinline autoplay muted></video>
<div class="placeholder">
  <span class="placeholder-icon">🪟</span>
  <span class="placeholder-text">等待窗口采集</span>
  <span class="placeholder-hint">点击下方按钮选择要采集的窗口</span>
</div>
<button class="control-btn">选择窗口</button>
<div class="cursor-status"></div>
<div class="border-overlay"></div>
`;

export class ScreenCapture extends HTMLElement {
  static get observedAttributes() {
    return [
      'audio', 
      'controls', 
      'fit', 
      'display-surface', 
      'cursor-mode',
      'placeholder',
      'auto-start',
      'debug'
    ];
  }

  #stream = null;
  #videoTrack = null;
  #videoEl = null;
  #placeholder = null;
  #controlBtn = null;
  #cursorStatusEl = null;
  #isCapturing = false;
  #autoStartChecked = false;
  #hasFocus = true;
  #boundFocusHandler = null;
  #boundBlurHandler = null;
  #currentCursorMode = 'always';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.#initElements();
  }

  #initElements() {
    this.#videoEl = this.shadowRoot.querySelector('video');
    this.#placeholder = this.shadowRoot.querySelector('.placeholder');
    this.#controlBtn = this.shadowRoot.querySelector('.control-btn');
    this.#cursorStatusEl = this.shadowRoot.querySelector('.cursor-status');

    this.#controlBtn.addEventListener('click', () => {
      if (this.#isCapturing) {
        this.stop();
      } else {
        this.start();
      }
    });

    this.#boundFocusHandler = this.#handleWindowFocus.bind(this);
    this.#boundBlurHandler = this.#handleWindowBlur.bind(this);
  }

  #handleWindowFocus() {
    this.#hasFocus = true;
    this.#updateCursorStatus();
    if (this.#isCapturing) {
      this.#tryUpdateCursor(true);
    }
  }

  #handleWindowBlur() {
    this.#hasFocus = false;
    this.#updateCursorStatus();
    if (this.#isCapturing) {
      this.#tryUpdateCursor(false);
    }
  }

  #getCursorMode() {
    const mode = this.getAttribute('cursor-mode');
    if (mode === 'never' || mode === 'hide-cursor') return 'never';
    if (mode === 'auto' || mode === 'focus') return 'auto';
    return 'always';
  }

  #shouldHideCursor(hasFocus = this.#hasFocus) {
    const mode = this.#getCursorMode();
    
    switch (mode) {
      case 'never':
        return true;
      case 'auto':
        return !hasFocus;
      case 'always':
      default:
        return false;
    }
  }

  #updateCursorStatus() {
    if (!this.#cursorStatusEl) return;
    
    const mode = this.#getCursorMode();
    const shouldHide = this.#shouldHideCursor();
    const focusStatus = this.#hasFocus ? '焦点' : '无焦点';
    
    this.#cursorStatusEl.textContent = `模式:${mode} | 焦点:${focusStatus} | 隐藏:${shouldHide}`;
  }

  async #tryUpdateCursor(hasFocus) {
    const shouldHide = this.#shouldHideCursor(hasFocus);
    
    if (!this.#videoTrack) return;

    const cursorValue = shouldHide ? 'never' : 'always';
    const currentSettings = this.#videoTrack.getSettings();
    
    if (currentSettings.cursor === cursorValue) {
      return;
    }

    console.log(`切换鼠标指针显示: ${currentSettings.cursor} -> ${cursorValue}`);

    try {
      const capabilities = this.#videoTrack.getCapabilities ? 
        this.#videoTrack.getCapabilities() : {};
      
      const supportedCursor = capabilities.cursor || ['always', 'motion', 'never'];
      
      if (!supportedCursor.includes(cursorValue)) {
        console.warn(`浏览器不支持 cursor: ${cursorValue}`);
        return;
      }

      await this.#videoTrack.applyConstraints({
        cursor: cursorValue
      });
      
      console.log(`已成功切换鼠标指针: ${cursorValue}`);
      
      this.dispatchEvent(new CustomEvent('cursor-change', {
        bubbles: true,
        composed: true,
        detail: { 
          cursor: cursorValue,
          hidden: shouldHide
        }
      }));

    } catch (error) {
      console.warn('无法动态切换鼠标指针。这是浏览器限制导致的。', error.message);
      
      this.dispatchEvent(new CustomEvent('cursor-error', {
        bubbles: true,
        composed: true,
        detail: { 
          error: error,
          message: '浏览器不支持动态切换鼠标指针，请重新选择窗口'
        }
      }));
    }
  }

  connectedCallback() {
    this.#hasFocus = document.hasFocus();
    this.#updateUI();
    
    window.addEventListener('focus', this.#boundFocusHandler);
    window.addEventListener('blur', this.#boundBlurHandler);
    
    this.#updateCursorStatus();
    
    if (this.hasAttribute('auto-start') && !this.#autoStartChecked) {
      this.#autoStartChecked = true;
      setTimeout(() => {
        if (!this.#isCapturing) {
          console.log('auto-start: 等待用户点击按钮开始采集');
        }
      }, 100);
    }
  }

  disconnectedCallback() {
    this.stop();
    window.removeEventListener('focus', this.#boundFocusHandler);
    window.removeEventListener('blur', this.#boundBlurHandler);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.#updateUI();
      this.#updateCursorStatus();
    }
  }

  #updateUI() {
    const fit = this.getAttribute('fit') || 'cover';
    this.#videoEl.style.objectFit = fit;

    this.#controlBtn.textContent = this.#isCapturing ? '停止采集' : '选择窗口';
    this.#placeholder.style.display = this.#isCapturing ? 'none' : 'flex';

    const placeholderText = this.getAttribute('placeholder');
    if (placeholderText) {
      const textEl = this.#placeholder.querySelector('.placeholder-text');
      if (textEl) {
        textEl.textContent = placeholderText;
      }
    }

    const displaySurface = this.getAttribute('display-surface') || 'window';
    const icon = this.#placeholder.querySelector('.placeholder-icon');
    if (icon) {
      icon.textContent = displaySurface === 'monitor' ? '🖥️' : '🪟';
    }
  }

  async start() {
    if (this.#isCapturing) return;

    try {
      const hasAudio = this.getAttribute('audio') !== 'false';
      const displaySurface = this.getAttribute('display-surface') || 'window';
      const shouldHide = this.#shouldHideCursor();
      
      const cursorValue = shouldHide ? 'never' : 'always';

      console.log(`开始采集，鼠标指针模式: ${this.#getCursorMode()}, 初始状态: ${cursorValue}`);

      const constraints = {
        video: {
          cursor: cursorValue,
          displaySurface: displaySurface
        },
        audio: hasAudio ? {
          echoCancellation: true
        } : false
      };

      this.#stream = await navigator.mediaDevices.getDisplayMedia(constraints);
      
      const videoTracks = this.#stream.getVideoTracks();
      if (videoTracks.length > 0) {
        this.#videoTrack = videoTracks[0];
      }

      this.#videoEl.srcObject = this.#stream;
      this.#videoEl.classList.add('active');
      this.#isCapturing = true;

      if (this.#videoTrack) {
        this.#videoTrack.addEventListener('ended', () => {
          this.stop();
        });
      }

      this.#updateUI();

      this.dispatchEvent(new CustomEvent('start', {
        bubbles: true,
        composed: true,
        detail: { 
          stream: this.#stream,
          displaySurface: displaySurface,
          cursor: cursorValue
        }
      }));

    } catch (error) {
      console.error('Window capture failed:', error);
      this.dispatchEvent(new CustomEvent('error', {
        bubbles: true,
        composed: true,
        detail: { error }
      }));
    }
  }

  stop() {
    if (!this.#isCapturing) return;

    if (this.#stream) {
      this.#stream.getTracks().forEach(track => track.stop());
      this.#stream = null;
    }
    
    this.#videoTrack = null;

    this.#videoEl.srcObject = null;
    this.#videoEl.classList.remove('active');
    this.#isCapturing = false;
    this.#updateUI();

    this.dispatchEvent(new CustomEvent('stop', {
      bubbles: true,
      composed: true
    }));
  }

  get isCapturing() {
    return this.#isCapturing;
  }

  get stream() {
    return this.#stream;
  }

  get videoTrack() {
    return this.#videoTrack;
  }

  get videoElement() {
    return this.#videoEl;
  }

  get cursorHidden() {
    return this.#shouldHideCursor();
  }

  get hasWindowFocus() {
    return this.#hasFocus;
  }
}

customElements.define('sc-capture', ScreenCapture);
