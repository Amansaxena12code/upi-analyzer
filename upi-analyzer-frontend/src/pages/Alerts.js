import React, { useCallback, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import AlertCard from '../components/AlertCard';
import { alertService } from '../services';
import { fetchAlertsSuccess, markAsRead, markAllAsRead } from '../store/slices/alertSlice';

const Alerts = () => {
  const dispatch = useDispatch();
  const { alerts } = useSelector(state => state.alert);
  const fetchAlerts = useCallback(async () => {
    try {
      const response = await alertService.getAlerts();
      dispatch(fetchAlertsSuccess(response.data));
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleMarkAsRead = async (alertId) => {
    try {
      await alertService.markAsRead(alertId);
      dispatch(markAsRead(alertId));
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await alertService.markAllAsRead();
      dispatch(markAllAsRead());
    } catch (error) {
      console.error('Error marking all alerts as read:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Alerts</h1>
        {alerts.some(a => !a.read) && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
          >
            Mark All as Read
          </button>
        )}
      </div>

      {/* Empty State */}
      {alerts.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg">
          <p className="text-gray-600">No alerts at the moment</p>
        </div>
      )}

      {/* Alerts List */}
      {alerts.length > 0 && (
        <div className="space-y-4">
          {alerts.map(alert => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onMarkRead={handleMarkAsRead}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Alerts;
