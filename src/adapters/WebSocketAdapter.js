export class WebSocketAdapter {
  constructor(url, options = {}) {
    this.url = url;
    this.options = {
      reconnect: true,
      reconnectInterval: 3000,
      maxReconnectAttempts: 10,
      ...options
    };
    
    this.ws = null;
    this.reconnectAttempts = 0;
    this.isConnected = false;
    this.messageHandlers = new Map();
    this._init();
  }

  _init() {
    try {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = this._onOpen.bind(this);
      this.ws.onclose = this._onClose.bind(this);
      this.ws.onerror = this._onError.bind(this);
      this.ws.onmessage = this._onMessage.bind(this);
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      this._scheduleReconnect();
    }
  }

  _onOpen() {
    console.log('WebSocket connected');
    this.isConnected = true;
    this.reconnectAttempts = 0;
    this.emit('connected');
  }

  _onClose(event) {
    console.log('WebSocket closed:', event.code, event.reason);
    this.isConnected = false;
    this.emit('disconnected');
    
    if (this.options.reconnect && !event.wasClean) {
      this._scheduleReconnect();
    }
  }

  _onError(error) {
    console.error('WebSocket error:', error);
    this.emit('error', error);
  }

  _onMessage(event) {
    try {
      const data = JSON.parse(event.data);
      const type = data.type || data.event;
      
      if (type) {
        this.emit(type, data.data || data);
      }
      
      this.emit('message', data);
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  _scheduleReconnect() {
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached');
      this.emit('reconnect-failed');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Reconnecting... attempt ${this.reconnectAttempts}`);
    
    setTimeout(() => {
      this._init();
    }, this.options.reconnectInterval * this.reconnectAttempts);
  }

  send(data) {
    if (!this.isConnected || !this.ws) {
      console.warn('WebSocket not connected');
      return false;
    }

    try {
      const message = typeof data === 'string' ? data : JSON.stringify(data);
      this.ws.send(message);
      return true;
    } catch (error) {
      console.error('Failed to send message:', error);
      return false;
    }
  }

  on(event, handler) {
    if (!this.messageHandlers.has(event)) {
      this.messageHandlers.set(event, []);
    }
    this.messageHandlers.get(event).push(handler);
    return this;
  }

  off(event, handler) {
    const handlers = this.messageHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
    return this;
  }

  emit(event, data) {
    const handlers = this.messageHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
    return this;
  }

  disconnect() {
    this.options.reconnect = false;
    if (this.ws) {
      this.ws.close();
    }
    this.isConnected = false;
  }

  getStatus() {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      readyState: this.ws ? this.ws.readyState : WebSocket.CLOSED
    };
  }
}

export default WebSocketAdapter;
