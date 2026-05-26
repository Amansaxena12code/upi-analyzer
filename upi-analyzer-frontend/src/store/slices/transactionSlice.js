import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    transactions: [],
    flaggedTransactions: [],
    selectedTransaction: null,
    analytics: null,
    loading: false,
    error: null,
};

const transactionSlice = createSlice({
    name: 'transaction',
    initialState,
    reducers: {
        fetchTransactionsStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchTransactionsSuccess: (state, action) => {
            state.loading = false;
            state.transactions = action.payload;
        },
        fetchTransactionsFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        },
        fetchFlaggedTransactionsSuccess: (state, action) => {
            state.flaggedTransactions = action.payload;
        },
        fetchAnalyticsSuccess: (state, action) => {
            state.analytics = action.payload;
        },
        setSelectedTransaction: (state, action) => {
            state.selectedTransaction = action.payload;
        },
        addTransaction: (state, action) => {
            state.transactions.unshift(action.payload);
        },
    },
});

export const {
    fetchTransactionsStart,
    fetchTransactionsSuccess,
    fetchTransactionsFailure,
    fetchFlaggedTransactionsSuccess,
    fetchAnalyticsSuccess,
    setSelectedTransaction,
    addTransaction,
} = transactionSlice.actions;
export default transactionSlice.reducer;