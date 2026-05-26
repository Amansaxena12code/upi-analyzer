import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    alerts: [],
    unreadCount: 0,
    loading: false,
    error: null,
};

const alertSlice = createSlice({
    name: 'alert',
    initialState,
    reducers: {
        fetchAlertsStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchAlertsSuccess: (state, action) => {
            state.loading = false;
            state.alerts = action.payload;
            state.unreadCount = action.payload.filter(a => !a.read).length;
        },
        fetchAlertsFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        },
        addAlert: (state, action) => {
            state.alerts.unshift(action.payload);
            if (!action.payload.read) {
                state.unreadCount += 1;
            }
        },
        markAsRead: (state, action) => {
            const alert = state.alerts.find(a => a.id === action.payload);
            if (alert && !alert.read) {
                alert.read = true;
                state.unreadCount -= 1;
            }
        },
        markAllAsRead: (state) => {
            state.alerts.forEach(a => a.read = true);
            state.unreadCount = 0;
        },
    },
});

export const {
    fetchAlertsStart,
    fetchAlertsSuccess,
    fetchAlertsFailure,
    addAlert,
    markAsRead,
    markAllAsRead,
} = alertSlice.actions;
export default alertSlice.reducer;