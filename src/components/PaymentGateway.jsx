import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PaymentGateway = ({ 
  bookingData, 
  onPaymentSuccess, 
  onPaymentCancel,
  totalAmount,
  passengerCount 
}) => {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [error, setError] = useState(null);

  const paymentMethods = [
    {
      id: 'upi',
      name: 'UPI Payment',
      icon: '📱',
      description: 'Pay using UPI apps like GPay, PhonePe, Paytm',
      popular: true
    },
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: '💳',
      description: 'Visa, Mastercard, RuPay cards accepted',
      popular: true
    },
    {
      id: 'netbanking',
      name: 'Net Banking',
      icon: '🏦',
      description: 'All major banks supported',
      popular: false
    },
    {
      id: 'wallet',
      name: 'Digital Wallet',
      icon: '👛',
      description: 'Paytm, PhonePe, Amazon Pay',
      popular: false
    }
  ];

  const handlePaymentMethodSelect = (methodId) => {
    setSelectedPaymentMethod(methodId);
    setShowPaymentForm(true);
    setError(null);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);

    try {
      // Simulate payment processing
      console.log('🔄 Processing payment...', {
        method: selectedPaymentMethod,
        amount: totalAmount,
        details: paymentDetails
      });

      // Create payment record
      const paymentId = `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // Store payment details
      const paymentResponse = await axios.post(
        'http://localhost:5000/api/payments/process-payment',
        {
          bookID: bookingData.bookID,
          email: bookingData.email,
          paymentId: paymentId,
          paymentMethod: selectedPaymentMethod,
          amount: totalAmount,
          status: 'SUCCESS',
          transactionDetails: paymentDetails
        }
      );

      if (paymentResponse.data.success) {
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('✅ Payment successful!');
        onPaymentSuccess({
          paymentId,
          method: selectedPaymentMethod,
          amount: totalAmount,
          status: 'SUCCESS'
        });
      } else {
        throw new Error(paymentResponse.data.message || 'Payment failed');
      }

    } catch (error) {
      console.error('❌ Payment failed:', error);
      setError(error.message || 'Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderPaymentForm = () => {
    switch (selectedPaymentMethod) {
      case 'upi':
        return (
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-blue-900">UPI Payment</h4>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                UPI ID *
              </label>
              <input
                type="text"
                placeholder="yourname@upi"
                className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={paymentDetails.upiId || ''}
                onChange={(e) => setPaymentDetails({...paymentDetails, upiId: e.target.value})}
                required
              />
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 You will receive a payment request on your UPI app
              </p>
            </div>
          </div>
        );

      case 'card':
        return (
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-blue-900">Card Payment</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Card Number *
                </label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={paymentDetails.cardNumber || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
                    setPaymentDetails({...paymentDetails, cardNumber: value});
                  }}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Expiry Date *
                </label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  maxLength="5"
                  className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={paymentDetails.expiryDate || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
                    setPaymentDetails({...paymentDetails, expiryDate: value});
                  }}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  CVV *
                </label>
                <input
                  type="password"
                  placeholder="123"
                  maxLength="4"
                  className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={paymentDetails.cvv || ''}
                  onChange={(e) => setPaymentDetails({...paymentDetails, cvv: e.target.value})}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Cardholder Name *
                </label>
                <input
                  type="text"
                  placeholder="Name as on card"
                  className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={paymentDetails.cardholderName || ''}
                  onChange={(e) => setPaymentDetails({...paymentDetails, cardholderName: e.target.value})}
                  required
                />
              </div>
            </div>
          </div>
        );

      case 'netbanking':
        return (
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-blue-900">Net Banking</h4>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Your Bank *
              </label>
              <select
                className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={paymentDetails.bank || ''}
                onChange={(e) => setPaymentDetails({...paymentDetails, bank: e.target.value})}
                required
              >
                <option value="">Choose your bank</option>
                <option value="sbi">State Bank of India</option>
                <option value="hdfc">HDFC Bank</option>
                <option value="icici">ICICI Bank</option>
                <option value="axis">Axis Bank</option>
                <option value="pnb">Punjab National Bank</option>
                <option value="bob">Bank of Baroda</option>
                <option value="canara">Canara Bank</option>
                <option value="union">Union Bank</option>
              </select>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-sm text-yellow-800">
                🔒 You will be redirected to your bank's secure login page
              </p>
            </div>
          </div>
        );

      case 'wallet':
        return (
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-blue-900">Digital Wallet</h4>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Wallet *
              </label>
              <div className="grid grid-cols-2 gap-3">
                {['Paytm', 'PhonePe', 'Amazon Pay', 'Mobikwik'].map((wallet) => (
                  <label key={wallet} className="cursor-pointer">
                    <input
                      type="radio"
                      name="wallet"
                      value={wallet.toLowerCase()}
                      checked={paymentDetails.wallet === wallet.toLowerCase()}
                      onChange={(e) => setPaymentDetails({...paymentDetails, wallet: e.target.value})}
                      className="sr-only"
                    />
                    <div className={`border-2 rounded-xl p-3 text-center transition-all ${
                      paymentDetails.wallet === wallet.toLowerCase()
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-blue-300'
                    }`}>
                      <span className="font-semibold">{wallet}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mobile Number *
              </label>
              <input
                type="tel"
                placeholder="Enter mobile number"
                maxLength="10"
                className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={paymentDetails.mobile || ''}
                onChange={(e) => setPaymentDetails({...paymentDetails, mobile: e.target.value})}
                required
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full mt-8 bg-gradient-to-br from-white to-green-50 border-2 border-green-300 rounded-xl shadow-xl p-8">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold text-green-900 mb-2">💳 Payment Gateway</h2>
        <div className="bg-green-600 text-white px-6 py-2 rounded-full inline-block">
          <span className="text-lg font-bold">Secure Payment</span>
        </div>
      </div>

      {/* Payment Summary */}
      <div className="bg-white rounded-xl p-6 border-2 border-green-200 mb-6">
        <h3 className="text-2xl font-bold text-green-900 mb-4">💰 Payment Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <p className="text-sm text-gray-600">Passengers</p>
            <p className="text-2xl font-bold text-green-700">{passengerCount}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <p className="text-sm text-gray-600">Total Amount</p>
            <p className="text-3xl font-bold text-green-700">₹{totalAmount}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <p className="text-sm text-gray-600">Payment Status</p>
            <p className="text-lg font-bold text-orange-600">PENDING</p>
          </div>
        </div>
      </div>

      {!showPaymentForm ? (
        /* Payment Method Selection */
        <div className="space-y-4">
          <h3 className="text-2xl font-bold text-green-900 mb-4">🔒 Choose Payment Method</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                onClick={() => handlePaymentMethodSelect(method.id)}
                className={`relative cursor-pointer border-2 rounded-xl p-6 transition-all transform hover:scale-105 ${
                  method.popular 
                    ? 'border-green-400 bg-gradient-to-r from-green-50 to-blue-50' 
                    : 'border-gray-300 bg-white hover:border-green-300'
                }`}
              >
                {method.popular && (
                  <div className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                    Popular
                  </div>
                )}
                <div className="flex items-center space-x-4">
                  <div className="text-4xl">{method.icon}</div>
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-gray-900">{method.name}</h4>
                    <p className="text-sm text-gray-600">{method.description}</p>
                  </div>
                  <div className="text-green-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Payment Form */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-green-900">Complete Payment</h3>
            <button
              onClick={() => {
                setShowPaymentForm(false);
                setSelectedPaymentMethod('');
                setPaymentDetails({});
                setError(null);
              }}
              className="text-gray-600 hover:text-gray-800"
            >
              ← Back to payment methods
            </button>
          </div>

          {error && (
            <div className="bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-xl">
              <strong>Payment Error:</strong> {error}
            </div>
          )}

          <form onSubmit={handlePaymentSubmit} className="bg-white rounded-xl p-6 border-2 border-green-200">
            {renderPaymentForm()}

            <div className="mt-6 pt-4 border-t-2 border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">Total Amount:</span>
                <span className="text-2xl font-bold text-green-600">₹{totalAmount}</span>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={onPaymentCancel}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? '⏳ Processing...' : `💳 Pay ₹${totalAmount}`}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Security Notice */}
      <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
        <div className="flex items-center space-x-2">
          <div className="text-blue-600">🔒</div>
          <div>
            <h4 className="font-bold text-blue-900">Secure Payment</h4>
            <p className="text-sm text-blue-700">
              Your payment information is encrypted and secure. We never store your card details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentGateway;