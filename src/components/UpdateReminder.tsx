import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, TrendingUp, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function UpdateReminder() {
  const { state, dismissUpdateReminder, createNetWorthSnapshot } = useApp();
  const [showReminder, setShowReminder] = useState(false);

  useEffect(() => {
    const checkReminder = () => {
      const now = new Date();
      const lastReminder = state.lastUpdateReminder;
      
      // Show reminder if:
      // 1. Never shown before, OR
      // 2. Last shown more than 7 days ago, OR
      // 3. Last shown more than 1 day ago and user has assets
      const shouldShow = !lastReminder || 
        (now.getTime() - lastReminder.getTime()) > (7 * 24 * 60 * 60 * 1000) ||
        ((now.getTime() - lastReminder.getTime()) > (24 * 60 * 60 * 1000) && state.assets.length > 0);
      
      setShowReminder(shouldShow);
    };

    checkReminder();
    
    // Check every hour
    const interval = setInterval(checkReminder, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [state.lastUpdateReminder, state.assets.length]);

  const handleDismiss = () => {
    setShowReminder(false);
    dismissUpdateReminder();
  };

  const handleUpdateValues = () => {
    createNetWorthSnapshot();
    setShowReminder(false);
    dismissUpdateReminder();
  };

  const getDaysSinceLastUpdate = () => {
    if (!state.lastUpdateReminder) return 'never';
    const days = Math.floor(
      (new Date().getTime() - state.lastUpdateReminder.getTime()) / (24 * 60 * 60 * 1000)
    );
    return days === 0 ? 'today' : `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  return (
    <AnimatePresence>
      {showReminder && (
        <motion.div
          initial={{ opacity: 0, y: -100, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -100, scale: 0.95 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed top-6 right-6 z-50 max-w-md"
        >
          <div className="bg-white rounded-2xl shadow-large border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-fidelity-600 to-fidelity-700 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <Bell className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Weekly Update Reminder</h3>
                  <p className="text-fidelity-100 text-sm">Keep your portfolio current</p>
                </div>
              </div>
            </div>
            
            {/* Content */}
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-10 h-10 bg-warning-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-warning-600" />
                </div>
                <div className="flex-1">
                  <p className="text-gray-700 mb-2">
                    It's been <span className="font-semibold text-gray-900">{getDaysSinceLastUpdate()}</span> since you last updated your asset values.
                  </p>
                  <p className="text-sm text-gray-600">
                    Regular updates help track your financial progress accurately and make better investment decisions.
                  </p>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleUpdateValues}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <TrendingUp className="w-4 h-4" />
                  Update Values
                </button>
                <button
                  onClick={handleDismiss}
                  className="btn-ghost px-4 py-3"
                >
                  Remind Later
                </button>
              </div>
            </div>
            
            {/* Close Button */}
            <button
              onClick={handleDismiss}
              className="absolute top-4 right-4 p-1 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}