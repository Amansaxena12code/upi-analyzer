import React, { useCallback, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import TransactionCard from '../components/TransactionCard';
import { transactionService } from '../services';
import { fetchTransactionsSuccess } from '../store/slices/transactionSlice';
import { Search } from 'lucide-react';

const Transactions = () => {
  const dispatch = useDispatch();
  const { transactions } = useSelector(state => state.transaction);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await transactionService.getTransactions();
      dispatch(fetchTransactionsSuccess(response.data));
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const applyFilters = useCallback(() => {
    let filtered = transactions;

    if (searchTerm) {
      filtered = filtered.filter(t =>
        t.transactionId.includes(searchTerm) ||
        t.senderUpi.includes(searchTerm) ||
        t.receiverUpi.includes(searchTerm)
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(t => t.status === filterStatus);
    }

    if (filterRisk !== 'ALL') {
      filtered = filtered.filter(t => t.riskLevel === filterRisk);
    }

    setFilteredTransactions(filtered);
  }, [transactions, searchTerm, filterStatus, filterRisk]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Transactions</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Status</option>
            <option value="SUCCESS">Success</option>
            <option value="FAILED">Failed</option>
            <option value="PENDING">Pending</option>
            <option value="DELAYED">Delayed</option>
          </select>

          {/* Risk Filter */}
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>

          {/* Reset */}
          <button
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('ALL');
              setFilterRisk('ALL');
            }}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading transactions...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredTransactions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No transactions found</p>
        </div>
      )}

      {/* Transactions Grid */}
      {!loading && filteredTransactions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTransactions.map(transaction => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              onViewDetails={setSelectedTransaction}
            />
          ))}
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Transaction Details</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-600 uppercase">Transaction ID</p>
                <p className="text-sm font-medium text-gray-900">{selectedTransaction.transactionId}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 uppercase">Status</p>
                <p className="text-sm font-medium text-gray-900">{selectedTransaction.status}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 uppercase">Fraud Score</p>
                <p className="text-sm font-medium text-gray-900">
                  {(selectedTransaction.fraudScore * 100).toFixed(1)}%
                </p>
              </div>
              {selectedTransaction.flagged && (
                <div className="bg-red-50 p-3 rounded">
                  <p className="text-sm text-red-700">{selectedTransaction.flagReason}</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSelectedTransaction(null)}
              className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
