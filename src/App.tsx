import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, BarChart3, Settings, Eye, Edit3, TrendingUp, Target, LineChart } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { AssetList } from './components/AssetList';
import { NetWorthChart } from './components/NetWorthChart';
import { MonthlyGrowthChart } from './components/MonthlyGrowthChart';
import { RetirementPlanning } from './components/RetirementPlanning';
import { AssetForm } from './components/AssetForm';
import { UpdateReminder } from './components/UpdateReminder';

function AppContent() {
  const { state, toggleEditMode } = useApp();
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'growth' | 'retirement' | 'assets'>('overview');

  const totalValue = state.assets.reduce((sum, asset) => sum + asset.value, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <UpdateReminder />
      
      {/* Professional Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white shadow-professional border-b border-gray-200 sticky top-0 z-40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo and Brand */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-fidelity-600 to-fidelity-800 rounded-xl flex items-center justify-center shadow-medium">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Net Worth Tracker</h1>
                <p className="text-sm text-gray-600 font-medium">Professional Financial Dashboard</p>
              </div>
            </div>
            
            {/* Net Worth Summary */}
            <div className="hidden md:flex items-center gap-6">
              <div className="text-right">
                <div className="text-sm text-gray-600 font-medium">Total Net Worth</div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalValue)}
                </div>
                <div className="text-xs text-success-600 font-medium flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {state.assets.length} asset{state.assets.length !== 1 ? 's' : ''}
                </div>
              </div>
              
              {/* Mode Toggle */}
              <button
                onClick={toggleEditMode}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-3 shadow-soft hover:shadow-medium ${
                  state.isEditMode
                    ? 'bg-fidelity-600 text-white hover:bg-fidelity-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {state.isEditMode ? (
                  <>
                    <Edit3 className="w-5 h-5" />
                    Edit Mode
                  </>
                ) : (
                  <>
                    <Eye className="w-5 h-5" />
                    View Mode
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 bg-gray-100 p-2 rounded-xl w-fit flex-wrap">
            <button
              onClick={() => setActiveTab('overview')}
              className={`nav-tab ${
                activeTab === 'overview' ? 'nav-tab-active' : 'nav-tab-inactive'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('growth')}
              className={`nav-tab ${
                activeTab === 'growth' ? 'nav-tab-active' : 'nav-tab-inactive'
              }`}
            >
              <LineChart className="w-5 h-5" />
              Growth
            </button>
            <button
              onClick={() => setActiveTab('retirement')}
              className={`nav-tab ${
                activeTab === 'retirement' ? 'nav-tab-active' : 'nav-tab-inactive'
              }`}
            >
              <Target className="w-5 h-5" />
              Retirement
            </button>
            <button
              onClick={() => setActiveTab('assets')}
              className={`nav-tab ${
                activeTab === 'assets' ? 'nav-tab-active' : 'nav-tab-inactive'
              }`}
            >
              <Settings className="w-5 h-5" />
              Assets
            </button>
          </div>
        </motion.div>

        {/* Add Asset Button - Only in Edit Mode */}
        {state.isEditMode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <button
              onClick={() => setShowAssetForm(true)}
              className="btn-success flex items-center gap-3 shadow-medium hover:shadow-large"
            >
              <Plus className="w-5 h-5" />
              Add New Asset
            </button>
          </motion.div>
        )}

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <NetWorthChart />
            </motion.div>
          )}
          {activeTab === 'growth' && (
            <motion.div
              key="growth"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <MonthlyGrowthChart />
            </motion.div>
          )}
          {activeTab === 'retirement' && (
            <motion.div
              key="retirement"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <RetirementPlanning />
            </motion.div>
          )}
          {activeTab === 'assets' && (
            <motion.div
              key="assets"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AssetList assets={state.assets} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Asset Form Modal */}
      {showAssetForm && (
        <AssetForm
          editingAsset={null}
          onClose={() => setShowAssetForm(false)}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;