const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 200px;
    background: var(--sc-bg, #000);
    border-radius: var(--sc-border-radius, 8px);
    overflow: hidden;
  }

  .container {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }

  video {
    width: 100%;
    height: 100%;
    object-fit: var(--sc-object-fit, contain);
    display: none;
  }

  video.active {
    display: block;
  }

  .placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    color: var(--sc-placeholder-color, #666);
    text-align: center;
    padding: 20px;
  }

  .placeholder-icon {
    width: 64px;
    height: 64px;
    opacity: 0.5;
  }

  .placeholder-text {
    font-size: 14px;
    line-height: 1.5;
  }

  .controls {
    position: absolute;
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 12px;
    padding: 8px 16px;
    background: rgba(0, 0, 0, 0.7);
    border-radius: 24px;
    backdrop-filter: blur(4px);
  }

  .controls.hidden {
    display: none;
  }

  button {
    padding: 8px 16px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    transition: all 0.2s;
    background: var(--sc-btn-bg, #4a6cf7);
    color: var(--sc-btn-color, #fff);
  }

  button:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  button:active {
    transform: translateY(0);
  }

  button.stop {
    background: var(--sc-btn-stop-bg, #f43f5e);
  }

  .status-indicator {
    position: absolute;
    top: 12px;
    left: 12px;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: rgba(0, 0, 0, 0.6);
    border-radius: 12px;
    font-size: 12px;
    color: #fff;
  }

  .status-indicator.hidden {
    display: none;
  }

  .recording-dot {
    width: 8px;
    height: 8px;
    background: #f43f5e;
    border-radius: 50%;
    animation: pulse 1.5s infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
</style>

<div class="container">
  <video playsinline autoplay muted></video>
  <div class="placeholder">
    <svg class="placeholder-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
    </svg>
    <div class="placeholder-text">
      点击下方按钮开始<br/>屏幕/窗口采集
    </div>
  </div>
  <div class="status-indicator hidden">
    <span class="recording-dot"></span>
    <span class="status-text">采集中</span>
  </div>
  <div class="controls">
    <button class="start-btn">开始采集</button>
    <button class="stop-btn hidden stop">停止采集</button>
  </div>
</div>
`;

export class ScreenCapture extends HTMLElement {
  static get observedAttributes() {
    return ['audio', 'video', 'show-controls', 'show-status'];
  }

  #mediaStream = null;
  #videoElement = null;
  #placeholder = null;
  #startBtn = null;
  #stopBtn = null;
  #controls = null;
  #statusIndicator = null;
  #isCapturing = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.#initElements();
    this.#bindEvents();
  }

  #initElements() {
    this.#videoElement = this.shadowRoot.querySelector('video');
    this.#placeholder = this.shadowRoot.querySelector('.placeholder');
    this.#startBtn = this.shadowRoot.querySelector('.start-btn');
    this.#stopBtn = this.shadowRoot.querySelector('.stop-btn');
    this.#controls = this.shadowRoot.querySelector('.controls');
    this.#statusIndicator = this.shadowRoot.querySelector('.status-indicator');
  }

  #bindEvents() {
    this.#startBtn.addEventListener('click', () => this.startCapture());
    this.#stopBtn.addEventListener('click', () => this.stopCapture());
  }

  connectedCallback() {
    this.#updateUI();
  }

  disconnectedCallback() {
    this.stopCapture();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.#updateUI();
    }
  }

  #getConstraints() {
    const hasAudio = this.getAttribute('audio') !== 'false';
    const videoAttr = this.getAttribute('video');
    
    let videoConstraints = true;
    if (videoAttr === 'screen') {
      videoConstraints = {
        displaySurface: 'monitor',
        cursor: 'always'
      };
    } else if (videoAttr === 'window') {
      videoConstraints = {
        displaySurface: 'window',
        cursor: 'always'
      };
    }

    return {
      video: videoConstraints,
      audio: hasAudio ? {
        echoCancellation: true,
        noiseSuppression: true
      } : false
    };
  }

  async startCapture() {
    if (this.#isCapturing) return;

    try {
      const constraints = this.#getConstraints();
      this.#mediaStream = await navigator.mediaDevices.getDisplayMedia(constraints);
      
      this.#videoElement.srcObject = this.#mediaStream;
      this.#isCapturing = true;
      
      this.#mediaStream.getVideoTracks()[0].addEventListener('ended', () => {
        this.stopCapture();
      });

      this.#updateUI();
      this.dispatchEvent(new CustomEvent('capture-start', {
        bubbles: true,
        composed: true,
        detail: { stream: this.#mediaStream }
      }));
    } catch (error) {
      console.error('Screen capture failed:', error);
      this.dispatchEvent(new CustomEvent('capture-error', {
        bubbles: true,
        composed: true,
        detail: { error }
      }));
    }
  }

  stopCapture() {
    if (!this.#isCapturing) return;

    if (this.#mediaStream) {
      this.#mediaStream.getTracks().forEach(track => track.stop());
      this.#mediaStream = null;
    }

    this.#videoElement.srcObject = null;
    this.#isCapturing = false;
    this.#updateUI();

    this.dispatchEvent(new CustomEvent('capture-stop', {
      bubbles: true,
      composed: true
    }));
  }

  #updateUI() {
    const showControls = this.getAttribute('show-controls') !== 'false';
    const showStatus = this.getAttribute('show-status') !== 'false';

    if (this.#isCapturing) {
      this.#videoElement.classList.add('active');
      this.#placeholder.style.display = 'none';
      this.#startBtn.classList.add('hidden');
      this.#stopBtn.classList.remove('hidden');
      if (showStatus) {
        this.#statusIndicator.classList.remove('hidden');
      }
    } else {
      this.#videoElement.classList.remove('active');
      this.#placeholder.style.display = '';
      this.#startBtn.classList.remove('hidden');
      this.#stopBtn.classList.add('hidden');
      this.#statusIndicator.classList.add('hidden');
    }

    if (!showControls) {
      this.#controls.classList.add('hidden');
    } else {
      this.#controls.classList.remove('hidden');
    }
  }

  get isCapturing() {
    return this.#isCapturing;
  }

  get stream() {
    return this.#mediaStream;
  }

  get videoElement() {
    return this.#videoElement;
  }
}

customElements.define('sc-screen-capture', ScreenCapture);
