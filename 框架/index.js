import './components/ScreenCapture.js';
import './components/ChatBox.js';
import './components/Marquee.js';
import './components/Title.js';

export { ScreenCapture } from './components/ScreenCapture.js';
export { ChatBox } from './components/ChatBox.js';
export { Marquee } from './components/Marquee.js';
export { Title } from './components/Title.js';

const StreamCanvas = {
  getComponent(name) {
    const components = {
      capture: 'sc-capture',
      chat: 'sc-chat',
      marquee: 'sc-marquee',
      title: 'sc-title'
    };
    return components[name] || name;
  },

  create(type, options = {}) {
    const tagName = this.getComponent(type);
    const element = document.createElement(tagName);
    
    Object.entries(options).forEach(([key, value]) => {
      if (key === 'style' && typeof value === 'object') {
        Object.entries(value).forEach(([prop, val]) => {
          element.style.setProperty(prop, val);
        });
      } else if (key === 'className') {
        element.className = value;
      } else if (typeof value === 'boolean') {
        if (value) element.setAttribute(key, '');
      } else {
        element.setAttribute(key, value);
      }
    });

    return element;
  }
};

if (typeof window !== 'undefined') {
  window.StreamCanvas = StreamCanvas;
}

export default StreamCanvas;
