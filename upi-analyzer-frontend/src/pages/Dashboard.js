import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { transactionService, authService } from '../services';
import { fetchAnalyticsSuccess, fetchTransactionsSuccess } from '../store/slices/transactionSlice';
import { ArrowUpRight, ArrowDownLeft, AlertTriangle, TrendingUp, Plus, X, CheckCircle, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { analytics, transactions } = useSelector(state => state.transaction);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [formData, setFormData] = useState({
        senderUpi: '',
        receiverUpi: '',
        amount: '',
        type: 'TRANSFER',
        description: ''
    });
    const [submitLoading, setSubmitLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [formError, setFormError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});

    // Fetch current user and analytics
    useEffect(() => {
        const fetchData = async() => {
            try {
                // Get current user
                const userResponse = await authService.getCurrentUser();
                setCurrentUser(userResponse.data);

                // Set sender UPI from current user
                setFormData(prev => ({
                    ...prev,
                    senderUpi: userResponse.data.upiId || ''
                }));

                // Get analytics and transactions
                const [analyticsResponse, transactionsResponse] = await Promise.all([
                    transactionService.getAnalytics(),
                    transactionService.getTransactions()
                ]);
                dispatch(fetchAnalyticsSuccess(analyticsResponse.data));
                dispatch(fetchTransactionsSuccess(transactionsResponse.data));
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, [dispatch]);

    // Update recent transactions
    useEffect(() => {
        if (transactions && transactions.length > 0) {
            setRecentTransactions(transactions.slice(0, 5));
        }
    }, [transactions]);

    // Validate transaction form
    const validateForm = () => {
        const errors = {};

        // Sender UPI is auto-populated - no need to validate
        if (!currentUser ?.upiId) {
            errors.senderUpi = 'Unable to get your UPI from profile';
        }

        if (!formData.receiverUpi.trim()) {
            errors.receiverUpi = 'Receiver UPI is required';
        } else if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(formData.receiverUpi)) {
            errors.receiverUpi = 'Invalid UPI format (e.g., user@upi)';
        }

        if (!formData.amount) {
            errors.amount = 'Amount is required';
        } else if (parseFloat(formData.amount) <= 0) {
            errors.amount = 'Amount must be greater than 0';
        } else if (parseFloat(formData.amount) > 100000) {
            errors.amount = 'Amount cannot exceed 100,000';
        }

        if (currentUser ?.upiId && formData.receiverUpi === currentUser.upiId) {
            errors.receiverUpi = 'Sender and receiver cannot be same';
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Handle transaction creation
    const handleCreateTransaction = async(e) => {
        e.preventDefault();
        setFormError('');

        if (!validateForm()) {
            return;
        }

        setSubmitLoading(true);
        try {
            const response = await transactionService.createTransaction({
                senderUpi: currentUser.upiId,
                receiverUpi: formData.receiverUpi,
                amount: parseFloat(formData.amount),
                type: formData.type,
                description: formData.description
            });

            console.log('Transaction created:', response);
            setSuccessMessage('✓ Transaction created successfully!');
            setFormData({ senderUpi: currentUser.upiId, receiverUpi: '', amount: '', type: 'TRANSFER', description: '' });
            setValidationErrors({});
            setShowCreateForm(false);

            // Refresh analytics and transactions
            const [analyticsResponse, transactionsResponse] = await Promise.all([
                transactionService.getAnalytics(),
                transactionService.getTransactions()
            ]);
            dispatch(fetchAnalyticsSuccess(analyticsResponse.data));
            dispatch(fetchTransactionsSuccess(transactionsResponse.data));

            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Error creating transaction:', error);
            const errorMessage = error.response ?.data ?.message ||
                error.response ?.data ?.error ||
                error.message ||
                'Error creating transaction. Please try again.';
            setFormError(errorMessage);
        } finally {
            setSubmitLoading(false);
        }
    };

    // Handle form input change
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear validation error for this field
        if (validationErrors[name]) {
            setValidationErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // Get transaction status badge color
    const getStatusColor = (status) => {
        switch (status) {
            case 'SUCCESS':
                return 'bg-green-100 text-green-800';
            case 'FAILED':
                return 'bg-red-100 text-red-800';
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800';
            case 'DELAYED':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Get risk level color
    const getRiskColor = (risk) => {
        switch (risk) {
            case 'LOW':
                return 'text-green-600';
            case 'MEDIUM':
                return 'text-yellow-600';
            case 'HIGH':
                return 'text-orange-600';
            case 'CRITICAL':
                return 'text-red-600';
            default:
                return 'text-gray-600';
        }
    };

    const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

    // Calculate risk distribution from transactions
    const riskData = transactions && transactions.length > 0 ?
        [{
                name: 'Low Risk',
                value: transactions.filter(t => t.riskLevel === 'LOW').length || 0
            },
            {
                name: 'Medium Risk',
                value: transactions.filter(t => t.riskLevel === 'MEDIUM').length || 0
            },
            {
                name: 'High Risk',
                value: transactions.filter(t => t.riskLevel === 'HIGH').length || 0
            }
        ] :
        [
            { name: 'Low Risk', value: 0 },
            { name: 'Medium Risk', value: 0 },
            { name: 'High Risk', value: 0 }
        ];

    const StatCard = ({ icon: Icon, title, value, subtitle, color }) => ( <div className = "bg-white rounded-lg shadow-sm p-6 border-l-4"
        style = {
            { borderColor: color } } >
        <div className = "flex items-start justify-between" >
        <div >
        <p className = "text-gray-600 text-sm font-medium" > { title } </p> <p className = "text-2xl font-bold text-gray-900 mt-2" > { value } </p> <p className = "text-gray-500 text-xs mt-2" > { subtitle } </p> </div> <Icon className = "h-8 w-8"
        style = {
            { color } } /> </div> </div>
    );

    if (!analytics) {
        return ( <div className = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" >
            <p className = "text-center text-gray-600" > Loading analytics... </p> </div>
        );
    }

    return ( <div className = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" >
        <div className = "flex justify-between items-center mb-8" >
        <h1 className = "text-3xl font-bold text-gray-900" > Dashboard </h1> <button onClick = {
            () => setShowCreateForm(!showCreateForm) }
        className = "flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition" >
        <Plus className = "h-5 w-5" />
        Add Transaction </button> </div>

        { /* Success Message */ } {
            successMessage && ( <div className = "bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3" >
                <CheckCircle className = "h-5 w-5 text-green-600" />
                <p className = "text-green-800" > { successMessage } </p> </div>
            )
        }

        { /* Create Transaction Form */ } {
            showCreateForm && ( <div className = "bg-white rounded-lg shadow-sm p-6 mb-8 border-2 border-blue-100" >
                <div className = "flex justify-between items-center mb-6" >
                <h2 className = "text-xl font-bold text-gray-900" > Create New Transaction </h2> <button onClick = {
                    () => {
                        setShowCreateForm(false);
                        setValidationErrors({});
                        setFormError('');
                    }
                }
                className = "text-gray-500 hover:text-gray-700" >
                <X className = "h-6 w-6" />
                </button> </div>

                {
                    formError && ( <div className = "bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3" >
                        <AlertCircle className = "h-5 w-5 text-red-600" />
                        <p className = "text-red-800" > { formError } </p> </div>
                    )
                }

                <form onSubmit = { handleCreateTransaction }
                className = "space-y-4" >
                <div className = "grid grid-cols-1 md:grid-cols-2 gap-4" > { /* Sender UPI */ } <div >
                <label className = "block text-sm font-medium text-gray-700 mb-1" >
                Sender UPI <span className = "text-red-500" > * </span> </label> <input type = "text"
                value = { currentUser ?.upiId || formData.senderUpi || 'Loading...' }
                disabled placeholder = "Your UPI"
                className = "w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed" /> {
                    validationErrors.senderUpi && ( <p className = "text-red-500 text-xs mt-1" > { validationErrors.senderUpi } </p>
                    )
                } <p className = "text-xs text-gray-500 mt-1" > Auto - filled from your profile </p> </div>

                { /* Receiver UPI */ } <div >
                <label className = "block text-sm font-medium text-gray-700 mb-1" >
                Receiver UPI <span className = "text-red-500" > * </span> </label> <input type = "text"
                name = "receiverUpi"
                value = { formData.receiverUpi }
                onChange = { handleInputChange }
                placeholder = "receiver@upi"
                className = { `w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    validationErrors.receiverUpi
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  }` } /> {
                    validationErrors.receiverUpi && ( <p className = "text-red-500 text-xs mt-1" > { validationErrors.receiverUpi } </p>
                    )
                } </div>

                { /* Amount */ } <div >
                <label className = "block text-sm font-medium text-gray-700 mb-1" >
                Amount <span className = "text-red-500" > * </span> </label> <input type = "number"
                name = "amount"
                value = { formData.amount }
                onChange = { handleInputChange }
                placeholder = "0.00"
                step = "0.01"
                className = { `w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    validationErrors.amount
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  }` } /> {
                    validationErrors.amount && ( <p className = "text-red-500 text-xs mt-1" > { validationErrors.amount } </p>
                    )
                } <p className = "text-xs text-gray-500 mt-1" > Max: 100, 000 </p> </div>

                { /* Transaction Type */ } <div >
                <label className = "block text-sm font-medium text-gray-700 mb-1" >
                Type <span className = "text-red-500" > * </span> </label> <select name = "type"
                value = { formData.type }
                onChange = { handleInputChange }
                className = "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" >
                <option value = "TRANSFER" > Transfer </option> <option value = "PAYMENT" > Payment </option> <option value = "REQUEST" > Request </option> <option value = "AIRTIME" > Airtime </option> </select> </div> </div>

                { /* Description */ } <div >
                <label className = "block text-sm font-medium text-gray-700 mb-1" >
                Description(Optional) </label> <textarea name = "description"
                value = { formData.description }
                onChange = { handleInputChange }
                placeholder = "Add notes about this transaction..."
                rows = "2"
                className = "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                { /* Form Buttons */ } <div className = "flex gap-4 justify-end pt-4" >
                <button type = "button"
                onClick = {
                    () => {
                        setShowCreateForm(false);
                        setFormData({ senderUpi: '', receiverUpi: '', amount: '', type: 'TRANSFER', description: '' });
                        setValidationErrors({});
                    }
                }
                className = "px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition" >
                Cancel </button> <button type = "submit"
                disabled = { submitLoading }
                className = "px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400" >
                { submitLoading ? 'Creating...' : 'Create Transaction' } </button> </div> </form> </div>
            )
        }

        { /* Stats Grid */ } <div className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" >
        <StatCard icon = { TrendingUp }
        title = "Total Transactions"
        value = { analytics.totalTransactions }
        subtitle = "All time transactions"
        color = "#3b82f6" />
        <StatCard icon = { ArrowDownLeft }
        title = "Failed Transactions"
        value = { analytics.failedTransactions }
        subtitle = "Transaction failures"
        color = "#ef4444" />
        <StatCard icon = { AlertTriangle }
        title = "Fraudulent"
        value = { analytics.fraudulentTransactions }
        subtitle = "Flagged transactions"
        color = "#f59e0b" />
        <StatCard icon = { ArrowUpRight }
        title = "Total Amount"
        value = { formatCurrency(analytics.totalAmount) }
        subtitle = { `Average: ${formatCurrency(analytics.averageAmount)}` }
        color = "#10b981" />
        </div>

        { /* Charts */ } <div className = "grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8" > { /* Risk Distribution Pie Chart */ } <div className = "bg-white rounded-lg shadow-sm p-6" >
        <h2 className = "text-lg font-semibold text-gray-900 mb-6" > Risk Distribution </h2> <ResponsiveContainer width = "100%"
        height = { 300 } >
        <PieChart >
        <Pie data = { riskData }
        cx = "50%"
        cy = "50%"
        labelLine = { false }
        label = {
            ({ name, value }) => `${name}: ${value}` }
        outerRadius = { 100 }
        fill = "#8884d8"
        dataKey = "value" >
        {
            COLORS.map((color, index) => ( <Cell key = { `cell-${index}` }
                fill = { color } />
            ))
        } </Pie> <Tooltip />
        </PieChart> </ResponsiveContainer> </div>

        { /* Average Fraud Score */ } <div className = "bg-white rounded-lg shadow-sm p-6" >
        <h2 className = "text-lg font-semibold text-gray-900 mb-6" > Average Fraud Score </h2> <div className = "flex items-center justify-center h-80" >
        <div className = "text-center" >
        <div className = "text-6xl font-bold text-blue-600 mb-2" > {
            (analytics.averageFraudScore * 100).toFixed(1) } %
        </div> <p className = "text-gray-600" > Overall system fraud score </p> <p className = "text-sm text-gray-500 mt-4" > { analytics.averageFraudScore > 0.5 ? '⚠️ High Risk' : '✓ Low Risk' } </p> </div> </div> </div> </div>

        { /* Transaction Status Metrics */ } <div className = "grid grid-cols-1 md:grid-cols-3 gap-6 mb-8" >
        <div className = "bg-white rounded-lg shadow-sm p-6" >
        <p className = "text-gray-600 text-sm font-medium mb-2" > Delayed Transactions </p> <p className = "text-3xl font-bold text-orange-600" > { analytics.delayedTransactions } </p> <p className = "text-xs text-gray-500 mt-2" > Transactions in progress </p> </div> <div className = "bg-white rounded-lg shadow-sm p-6" >
        <p className = "text-gray-600 text-sm font-medium mb-2" > Success Rate </p> <p className = "text-3xl font-bold text-green-600" > {
            analytics.totalTransactions > 0 ?
            ((1 - analytics.failedTransactions / analytics.totalTransactions) * 100).toFixed(1) :
                0
        } %
        </p> <p className = "text-xs text-gray-500 mt-2" > Successful transactions </p> </div> <div className = "bg-white rounded-lg shadow-sm p-6" >
        <p className = "text-gray-600 text-sm font-medium mb-2" > High Risk Transactions </p> <p className = "text-3xl font-bold text-red-600" > { analytics.highRiskTransactions } </p> <p className = "text-xs text-gray-500 mt-2" > Require attention </p> </div> </div>

        { /* Recent Transactions */ } {
            recentTransactions.length > 0 && ( <div className = "bg-white rounded-lg shadow-sm p-6" >
                <h2 className = "text-lg font-semibold text-gray-900 mb-6" > Recent Transactions </h2> <div className = "space-y-3" > {
                    recentTransactions.map((transaction) => ( <div key = { transaction.id }
                        className = "flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition" >
                        <div className = "flex-1" >
                        <div className = "flex items-center gap-2 mb-1" >
                        <p className = "font-medium text-gray-900" > { transaction.receiverUpi } </p> <span className = { `px-2 py-1 text-xs font-medium rounded ${getStatusColor(transaction.status)}` } > { transaction.status } </span> </div> <p className = "text-sm text-gray-600" >
                        ID: { transaction.transactionId } </p> </div> <div className = "text-right" >
                        <p className = "font-semibold text-gray-900" > ₹{ transaction.amount.toFixed(2) } </p> <p className = { `text-sm font-medium ${getRiskColor(transaction.riskLevel)}` } > { transaction.riskLevel } </p> </div> </div>
                    ))
                } </div> </div>
            )
        } </div>
    );
};

export default Dashboard;