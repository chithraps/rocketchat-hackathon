import { io } from 'socket.io-client';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
  }

  connect(authToken, userId, baseUrl) {
    if (this.socket) {
      this.disconnect();
    }

    try {
      this.socket = io(baseUrl, {
        auth: {
          token: authToken,
          userId: userId,
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true,
      });

      this.socket.on('connect', () => {
        console.log('WebSocket connected');
        this.isConnected = true;
        this.emit('connection', { status: 'connected' });
      });

      this.socket.on('disconnect', (reason) => {
        console.log('WebSocket disconnected:', reason);
        this.isConnected = false;
        this.emit('connection', { status: 'disconnected', reason });
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        this.isConnected = false;
        this.emit('connection', { status: 'error', error });
      });

      // Listen for user status changes
      this.socket.on('user-status-changed', (data) => {
        console.log('User status changed:', data);
        this.emit('user-status-changed', data);
      });

      // Listen for user presence changes
      this.socket.on('user-presence-changed', (data) => {
        console.log('User presence changed:', data);
        this.emit('user-presence-changed', data);
      });

      // Listen for room updates
      this.socket.on('room-updated', (data) => {
        console.log('Room updated:', data);
        this.emit('room-updated', data);
      });

    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      this.isConnected = false;
    }
  }
   updateStatus(status) {
    this.send({
      msg: 'method',
      method: 'UserPresence:setDefaultStatus',
      id: String(Date.now()),
      params: [status],
    });
  }
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      console.log('WebSocket disconnected');
    }
  }

  // Subscribe to events
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  // Unsubscribe from events
  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  // Emit events to listeners
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in WebSocket listener:', error);
        }
      });
    }
  }

  // Send message to server
  send(event, data) {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket not connected, cannot send:', event, data);
    }
  }

  // Join room
  joinRoom(roomId) {
    this.send('join-room', { roomId });
  }

  // Leave room
  leaveRoom(roomId) {
    this.send('leave-room', { roomId });
  }

  // Update user status
  updateStatus(status, message = '') {
    this.send('update-status', { status, message });
  }
}

// Create singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;
