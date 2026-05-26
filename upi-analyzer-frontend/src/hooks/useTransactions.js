import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { transactionService } from '../services';
import { fetchTransactionsSuccess, fetchAnalyticsSuccess } from '../store/slices/transactionSlice';

export const useTransactions = () => {
    const dispatch = useDispatch();

    const fetchTransactions = async() => {
        try {
            const response = await transactionService.getTransactions();
            dispatch(fetchTransactionsSuccess(response.data));
        } catch (error) {
            console.error('Error fetching transactions:', error);
        }
    };

    const fetchAnalytics = async() => {
        try {
            const response = await transactionService.getAnalytics();
            dispatch(fetchAnalyticsSuccess(response.data));
        } catch (error) {
            console.error('Error fetching analytics:', error);
        }
    };

    useEffect(() => {
        fetchTransactions();
        fetchAnalytics();
    }, []);

    return { refetchTransactions: fetchTransactions, refetchAnalytics: fetchAnalytics };
};