import io from 'socket.io-client';

let socket = null;

export const connectWebSocket = (token) => {
    if (!socket) {
        socket = io('http://localhost:8080', {
            auth: {
                token,
            },
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5,
        });

        socket.on('connect', () => {
            console.log('WebSocket connected');
        });

        socket.on('disconnect', () => {
            console.log('WebSocket disconnected');
        });

        socket.on('error', (error) => {
            console.error('WebSocket error:', error);
        });
    }
    return socket;
};

export const disconnectWebSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const subscribeToTransactionUpdates = (callback) => {
    if (socket) {
        socket.on('transaction-update', callback);
    }
};

export const subscribeToAlerts = (callback) => {
    if (socket) {
        socket.on('alert', callback);
    }
};

export const emitTransactionUpdate = (data) => {
    if (socket) {
        socket.emit('transaction', data);
    }
};

export const getSocket = () => socket;