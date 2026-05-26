import React from 'react';
import { formatCurrency, formatDate, getRiskColorBg, getStatusBadgeColor } from '../utils/helpers';
import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';

const TransactionCard = ({ transaction, onViewDetails }) => {
    const getStatusIcon = (status) => {
        switch (status) {
            case 'SUCCESS':
                return <CheckCircle className = "h-5 w-5 text-green-600" / > ;
            case 'FAILED':
                return <XCircle className = "h-5 w-5 text-red-600" / > ;
            case 'PENDING':
                return <Clock className = "h-5 w-5 text-yellow-600" / > ;
            case 'DELAYED':
                return <Clock className = "h-5 w-5 text-orange-600" / > ;
            default:
                return null;
        }
    };

    return ( <
        div className = "bg-white rounded-lg shadow-sm hover:shadow-md transition border border-gray-200 p-4" >
        <
        div className = "flex items-start justify-between mb-3" >
        <
        div className = "flex items-start space-x-3 flex-1" > { getStatusIcon(transaction.status) } <
        div className = "flex-1" >
        <
        p className = "text-sm font-semibold text-gray-900" > { transaction.senderUpi }→ { transaction.receiverUpi } <
        /p> <
        p className = "text-xs text-gray-500 mt-1" > { transaction.transactionId } < /p> <
        /div> <
        /div> <
        div className = "text-right" >
        <
        p className = "text-lg font-bold text-gray-900" > { formatCurrency(transaction.amount) } <
        /p> <
        /div> <
        /div>

        <
        div className = "space-y-2 mb-4" >
        <
        div className = "flex justify-between items-center" >
        <
        span className = { `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(transaction.status)}` } > { transaction.status } <
        /span> <
        span className = { `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColorBg(transaction.riskLevel)}` } > { transaction.riskLevel } <
        /span> <
        /div> {
            transaction.flagged && ( <
                div className = "bg-red-50 border border-red-200 rounded px-2 py-1 flex items-start space-x-2" >
                <
                AlertCircle className = "h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" / >
                <
                p className = "text-xs text-red-700" > { transaction.flagReason } < /p> <
                /div>
            )
        } <
        /div>

        <
        div className = "flex justify-between items-center text-xs text-gray-600 mb-3" >
        <
        span > { formatDate(transaction.createdAt) } < /span> <
        span > Fraud Score: {
            (transaction.fraudScore * 100).toFixed(1) } % < /span> <
        /div>

        <
        button onClick = {
            () => onViewDetails(transaction) }
        className = "w-full text-center py-2 px-3 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded text-sm font-medium transition" >
        View Details <
        /button> <
        /div>
    );
};

export default TransactionCard;
