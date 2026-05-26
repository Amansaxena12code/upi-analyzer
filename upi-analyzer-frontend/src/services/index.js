import api from './api';

export const authService = {
    login: (username, password) =>
        api.post('/auth/login', { username, password }),

    register: (data) =>
        api.post('/auth/register', data),

    forgotPassword: (data) =>
        api.post('/auth/forgot-password', data),

    getCurrentUser: () =>
        api.get('/users/profile'),

    updateProfile: (data) =>
        api.put('/users/profile', data),

    refreshToken: (refreshToken) =>
        api.post('/auth/refresh', {}, {
            headers: { Authorization: `Bearer ${refreshToken}` }
        }),
};

export const transactionService = {
    createTransaction: (data) =>
        api.post('/transactions', data),

    getTransactions: () =>
        api.get('/transactions'),

    getTransaction: (id) =>
        api.get(`/transactions/${id}`),

    getFlaggedTransactions: () =>
        api.get('/transactions/flagged/list'),

    updateTransactionStatus: (id, status) =>
        api.put(`/transactions/${id}/status`, { status }),

    getAnalytics: () =>
        api.get('/transactions/analytics/summary'),
};

export const alertService = {
    getAlerts: () =>
        api.get('/alerts'),

    getUnreadAlerts: () =>
        api.get('/alerts/unread'),

    markAsRead: (id) =>
        api.put(`/alerts/${id}/read`),

    markAllAsRead: () =>
        api.put('/alerts/mark-all-read'),
};
