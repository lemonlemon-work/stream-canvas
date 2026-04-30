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
  }

  .placeholder-icon {
    font-size: var(--sc-icon-size, 48px);
    margin-bottom: 12px;
    opacity: 0.6;
  }

  .control-btn {
    position: absolute;
    bottom: var(--sc-btn-offset, 12px);
    right: var(--sc-btn-offset, 12px);
    padding: 8px 16px;
    background: var(--sc-btn-bg, rgba(0,0,0,0.6));
    color: var(--sc-btn-color, #fff);
    border: none;
    border-radius: var(--sc-btn-radius, 6px);
    cursor: pointer;
    font-size: 13px;
    display: none;
    backdrop-filter: blur(4px);
  }

  .control-btn:hover {
    background: var(--sc-btn-hover-bg, rgba(0,0,0,0.8));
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
</style>

<video playsinline autoplay muted></video>
<div class="placeholder">
  <span class="placeholder-icon">📷</span>
  <span class="placeholder-text">等待采集...</span>
</div>
<button class="control-btn">开始采集</button>
<div class="border-overlay"></div>
`;

export class ScreenCapture extends HTMLElement {
  static get observedAttributes() {
    return ['source', 'audio', 'controls', 'fit'];
  }

  #stream = null;
  #videoEl = null;
  #placeholder = null;
  #controlBtn = null;
  #isCapturing = false;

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

    this.#controlBtn.addEventListener('click', () => {
      if (this.#isCapturing) {
        this.stop();
      } else {
        this.start();
      }
    });
  }

  connectedCallback() {
    this.#updateUI();
  }

  disconnectedCallback() {
    this.stop();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.#updateUI();
    }
  }

  #updateUI() {
    const fit = this.getAttribute('fit') || 'cover';
    this.#videoEl.style.objectFit = fit;

    this.#controlBtn.textContent = this.#isCapturing ? '停止采集' : '开始采集';
    this.#placeholder.style.display = this.#isCapturing ? 'none' : 'flex';

    const placeholderText = this.getAttribute('placeholder');
    if (placeholderText) {
      this.#placeholder.querySelector('.placeholder-text').textContent = placeholderText;
    }
  }

  async start() {
    if (this.#isCapturing) return;

    try {
      const source = this.getAttribute('source') || 'screen';
      const hasAudio = this.getAttribute('audio') !== 'false';

      let constraints;
      
      if (source === 'camera') {
        constraints = {
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: hasAudio ? {
            echoCancellation: true,
            noiseSuppression: true
          } : false
        };
        this.#stream = await navigator.mediaDevices.getUserMedia(constraints);
      } else {
        constraints = {
          video: {
            cursor: 'always',
            displaySurface: source === 'window' ? 'window' : 'monitor'
          },
          audio: hasAudio ? {
            echoCancellation: true
          } : false
        };
        this.#stream = await navigator.mediaDevices.getDisplayMedia(constraints);
      }

      this.#videoEl.srcObject = this.#stream;
      this.#videoEl.classList.add('active');
      this.#isCapturing = true;

      this.#stream.getVideoTracks()[0].addEventListener('ended', () => {
        this.stop();
      });

      this.#updateUI();

      this.dispatchEvent(new CustomEvent('start', {
        bubbles: true,
        composed: true,
        detail: { stream: this.#stream }
      }));

    } catch (error) {
      console.error('Screen capture failed:', error);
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

  get videoElement() {
    return this.#videoEl;
  }
}

customElements.define('sc-capture', ScreenCapture);
