export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(amount);
};

export const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const getRiskColor = (riskLevel) => {
    const colors = {
        LOW: 'text-green-600 bg-green-50',
        MEDIUM: 'text-yellow-600 bg-yellow-50',
        HIGH: 'text-orange-600 bg-orange-50',
        CRITICAL: 'text-red-600 bg-red-50',
    };
    return colors[riskLevel] || colors.LOW;
};

export const getRiskColorBg = (riskLevel) => {
    const colors = {
        LOW: 'bg-green-100 text-green-800',
        MEDIUM: 'bg-yellow-100 text-yellow-800',
        HIGH: 'bg-orange-100 text-orange-800',
        CRITICAL: 'bg-red-100 text-red-800',
    };
    return colors[riskLevel] || colors.LOW;
};

export const getStatusColor = (status) => {
    const colors = {
        SUCCESS: 'text-green-600 bg-green-50',
        FAILED: 'text-red-600 bg-red-50',
        PENDING: 'text-yellow-600 bg-yellow-50',
        DELAYED: 'text-orange-600 bg-orange-50',
        CANCELLED: 'text-gray-600 bg-gray-50',
    };
    return colors[status] || colors.PENDING;
};

export const getStatusBadgeColor = (status) => {
    const colors = {
        SUCCESS: 'bg-green-100 text-green-800',
        FAILED: 'bg-red-100 text-red-800',
        PENDING: 'bg-yellow-100 text-yellow-800',
        DELAYED: 'bg-orange-100 text-orange-800',
        CANCELLED: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || colors.PENDING;
};

export const getAlertSeverityColor = (severity) => {
    const colors = {
        LOW: 'bg-blue-100 text-blue-800',
        MEDIUM: 'bg-yellow-100 text-yellow-800',
        HIGH: 'bg-orange-100 text-orange-800',
        CRITICAL: 'bg-red-100 text-red-800',
    };
    return colors[severity] || colors.LOW;
};