import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { alertService } from '../services';
import { fetchAlertsSuccess, addAlert } from '../store/slices/alertSlice';

export const useAlerts = () => {
    const dispatch = useDispatch();
    const { alerts, unreadCount, loading } = useSelector(state => state.alert);

    const fetchAlerts = async() => {
        try {
            const response = await alertService.getAlerts();
            dispatch(fetchAlertsSuccess(response.data));
        } catch (error) {
            console.error('Error fetching alerts:', error);
        }
    };

    const handleNewAlert = (alert) => {
        dispatch(addAlert(alert));
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    return { alerts, unreadCount, loading, refetch: fetchAlerts, handleNewAlert };
};