import React from 'react';
import { X, CreditCard, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Store } from '../types';

interface CreditModalProps {
  store: Store;
  isOpen: boolean;
  onClose: () => void;
}

const CreditModal: React.FC<CreditModalProps> = ({ store, isOpen, onClose }) => {
  if (!isOpen) return null;

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 750) return 'text-green-600';
    if (score >= 650) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPaymentStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return null;
    }
  };

  const paidPayments = store.paymentHistory.filter(p => p.status === 'paid').length;
  const overduePayments = store.paymentHistory.filter(p => p.status === 'overdue').length;
  const paymentRate = store.paymentHistory.length > 0 ? (paidPayments / store.paymentHistory.length) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <CreditCard className="h-6 w-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{store.name}</h2>
              <p className="text-sm text-gray-600">Credit Profile & Payment History</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Credit Score Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <div className={`text-3xl font-bold ${getScoreColor(store.creditScore)}`}>
                {store.creditScore}
              </div>
              <div className="text-sm text-gray-600">Credit Score</div>
              <div className="text-xs text-gray-500">out of 850</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-bold text-gray-900">{paymentRate.toFixed(0)}%</div>
              <div className="text-sm text-gray-600">Payment Rate</div>
              <div className="text-xs text-gray-500">on-time payments</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-bold text-gray-900">{store.totalOrders}</div>
              <div className="text-sm text-gray-600">Total Orders</div>
              <div className="text-xs text-gray-500">lifetime</div>
            </div>
          </div>

          {/* Risk Assessment */}
          <div className={`p-4 rounded-lg border ${getRiskColor(store.riskLevel)}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span className="font-medium">Risk Level: {store.riskLevel.toUpperCase()}</span>
              </div>
              <div className="text-sm">
                {store.riskLevel === 'low' && 'Excellent credit profile'}
                {store.riskLevel === 'medium' && 'Monitor payment patterns'}
                {store.riskLevel === 'high' && 'Requires attention'}
              </div>
            </div>
          </div>

          {/* Store Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-900">Store Information</div>
              <div className="text-sm text-gray-600">Owner: {store.owner}</div>
              <div className="text-sm text-gray-600">Location: {store.location}</div>
              <div className="text-sm text-gray-600">Phone: {store.phone}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-900">Business Metrics</div>
              <div className="text-sm text-gray-600">Last Order: {store.lastOrderDate}</div>
              <div className="text-sm text-gray-600">Avg Order Value: ₹{Math.round(store.totalOrders * 850 / store.totalOrders)}</div>
              <div className="text-sm text-gray-600">Business Age: {Math.floor(store.totalOrders / 12)} months</div>
            </div>
          </div>

          {/* Payment History */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Recent Payment History</h3>
              <div className="text-sm text-gray-500">Last 10 transactions</div>
            </div>
            
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {store.paymentHistory.slice(0, 10).map((payment, index) => (
                <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getPaymentStatusIcon(payment.status)}
                    <div>
                      <div className="font-medium text-gray-900">₹{payment.amount.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">
                        {new Date(payment.date).toLocaleDateString()}
                        {payment.daysLate && payment.daysLate > 0 && (
                          <span className="text-red-600 ml-2">({payment.daysLate} days late)</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs ${
                    payment.status === 'paid' ? 'bg-green-100 text-green-800' :
                    payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {payment.status.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Credit Recommendations */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-blue-800">Credit Recommendations</span>
            </div>
            <div className="space-y-1 text-sm text-blue-700">
              {store.creditScore >= 750 && (
                <>
                  <div>• Eligible for premium credit terms</div>
                  <div>• Consider increasing credit limit</div>
                  <div>• Offer bulk purchase discounts</div>
                </>
              )}
              {store.creditScore >= 650 && store.creditScore < 750 && (
                <>
                  <div>• Standard credit terms applicable</div>
                  <div>• Monitor payment patterns closely</div>
                  <div>• Encourage early payment discounts</div>
                </>
              )}
              {store.creditScore < 650 && (
                <>
                  <div>• Require advance payment or guarantees</div>
                  <div>• Limit credit exposure</div>
                  <div>• Implement payment reminders</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditModal;