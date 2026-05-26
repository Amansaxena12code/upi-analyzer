import React from 'react';
import { getAlertSeverityColor } from '../utils/helpers';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../utils/helpers';

const AlertCard = ({ alert, onMarkRead }) => {
    const getAlertIcon = (type) => {
        if (alert.severity === 'CRITICAL' || alert.severity === 'HIGH') {
            return <AlertCircle className = "h-5 w-5 text-red-600" / > ;
        }
        return <AlertCircle className = "h-5 w-5 text-blue-600" / > ;
    };

    return ( <
        div className = { `rounded-lg border p-4 ${alert.read ? 'bg-gray-50 border-gray-200' : 'bg-white border-blue-200'}` } >
        <
        div className = "flex items-start justify-between" >
        <
        div className = "flex items-start space-x-3 flex-1" > { getAlertIcon(alert.alertType) } <
        div className = "flex-1" >
        <
        div className = "flex items-center space-x-2 mb-1" >
        <
        h3 className = "text-sm font-semibold text-gray-900" > { alert.message } < /h3> <
        span className = { `inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getAlertSeverityColor(alert.severity)}` } > { alert.severity } <
        /span> <
        /div> <
        p className = "text-sm text-gray-600 mb-1" > { alert.description } < /p> <
        p className = "text-xs text-gray-500" > { formatDate(alert.createdAt) } < /p> <
        /div> <
        /div> {
            !alert.read && ( <
                button onClick = {
                    () => onMarkRead(alert.id) }
                className = "ml-4 text-blue-600 hover:text-blue-700 transition"
                title = "Mark as read" >
                <
                CheckCircle2 className = "h-5 w-5" / >
                <
                /button>
            )
        } <
        /div> <
        /div>
    );
};

export default AlertCard;