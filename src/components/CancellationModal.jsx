import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTimes, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';

const CancellationModal = ({ booking, isOpen, onClose, onCancellationSuccess }) => {
  const [eligibilityData, setEligibilityData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState(null);
  const [reason, setReason] = useState('');
  const [step, setStep] = useState('check'); // 'check', 'confirm', 'success'

  useEffect(() => {
    if (isOpen && booking) {
      checkEligibility();
    }
  }, [isOpen, booking]);

  const checkEligibility = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(
        `http://localhost:5000/api/cancellations/eligibility/${booking.bookID}`
      );
      
      if (response.data.success) {
        setEligibilityData(response.data);
        setStep(response.data.eligible ? 'confirm' : 'ineligible');
      } else {
        setError(response.data.message);
        setStep('ineligible');
      }
    } catch (error) {
      console.error('Error checking eligibility:', error);
      setError('Failed to check cancellation eligibility. Please try again.');
      setStep('ineligible');
    } finally {
      setLoading(false);
    }
  };

  const handleCancellation = async () => {
    if (!reason.trim()) {
      setError('Please provide a reason for cancellation');
      return;
    }

    setCancelling(true);
    setError(null);

    try {
      const response = await axios.post(
        `http://localhost:5000/api/cancellations/cancel/${booking.bookID}`,
        {
          reason: reason.trim(),
          cancelledBy: booking.email
        }
      );

      if (response.data.success) {
        setStep('success');
        if (onCancellationSuccess) {
          onCancellationSuccess(response.data.data);
        }
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      setError('Failed to cancel booking. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const handleClose = () => {
    setStep('check');
    setReason('');
    setError(null);
    setEligibilityData(null);
    onClose();
  };

  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white p-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">Cancel Booking</h2>
              <p className="text-red-100">Booking ID: {booking.bookID}</p>
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:text-gray-200 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Checking cancellation eligibility...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <FaExclamationTriangle className="text-red-500 mr-3" />
                <p className="text-red-800">{error}</p>
              </div>
            </div>
          )}

          {step === 'ineligible' && !loading && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaExclamationTriangle className="text-red-500 text-2xl" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Cancellation Not Available</h3>
              <p className="text-gray-600 mb-6">
                {eligibilityData?.message || 'This booking cannot be cancelled at this time.'}
              </p>
              <button
                onClick={handleClose}
                className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Close
              </button>
            </div>
          )}

          {step === 'confirm' && eligibilityData?.eligible && (
            <div>
              {/* Booking Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-bold text-gray-900 mb-3">Booking Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Train</p>
                    <p className="font-semibold">{eligibilityData.booking.train_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Journey Date</p>
                    <p className="font-semibold">
                      {new Date(eligibilityData.booking.journeyDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cancellation Details */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <FaInfoCircle className="text-yellow-600 mr-3 mt-1" />
                  <div className="flex-1">
                    <h4 className="font-bold text-yellow-800 mb-2">Cancellation Charges Apply</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Original Fare:</span>
                        <span className="font-semibold">₹{eligibilityData.cancellationDetails.originalFare}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cancellation Charge ({eligibilityData.cancellationDetails.cancellationCharge}%):</span>
                        <span className="font-semibold text-red-600">-₹{eligibilityData.cancellationDetails.chargeAmount}</span>
                      </div>
                      <hr className="border-yellow-300" />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Refund Amount:</span>
                        <span className="text-green-600">₹{eligibilityData.cancellationDetails.refundAmount}</span>
                      </div>
                    </div>
                    <p className="text-xs text-yellow-700 mt-2">
                      {eligibilityData.cancellationDetails.policyDescription}
                    </p>
                  </div>
                </div>
              </div>

              {/* Reason Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Cancellation *
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please provide a reason for cancelling this booking..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows="3"
                  required
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleClose}
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  disabled={cancelling}
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancellation}
                  disabled={cancelling || !reason.trim()}
                  className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {cancelling ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                      Cancelling...
                    </>
                  ) : (
                    'Confirm Cancellation'
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-500 text-2xl">✓</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Booking Cancelled Successfully</h3>
              <p className="text-gray-600 mb-4">
                Your booking has been cancelled and refund is being processed.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-green-800">
                  <strong>Refund Amount:</strong> ₹{eligibilityData?.cancellationDetails?.refundAmount}
                </p>
                <p className="text-sm text-green-800">
                  <strong>Processing Time:</strong> 3-5 business days
                </p>
              </div>
              <button
                onClick={handleClose}
                className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CancellationModal;