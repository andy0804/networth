import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit3, Trash2, DollarSign, Calendar, TrendingUp, Plus, BarChart3 } from 'lucide-react';
import { Asset } from '../types';
import { useApp } from '../context/AppContext';
import { AssetForm } from './AssetForm';

interface AssetListProps {
  assets: Asset[];
}

export function AssetList({ assets }: AssetListProps) {
  const { deleteAsset, updateAssetValue } = useApp();
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingValue, setEditingValue] = useState<{ [key: string]: string }>({});

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset);
    setShowForm(true);
  };

  const handleDeleteAsset = (assetId: string) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      deleteAsset(assetId);
    }
  };

  const handleQuickValueUpdate = (assetId: string, newValue: string) => {
    const numericValue = parseFloat(newValue);
    if (!isNaN(numericValue) && numericValue >= 0) {
      updateAssetValue(assetId, numericValue);
      setEditingValue(prev => ({ ...prev, [assetId]: '' }));
    }
  };

  const totalValue = assets.reduce((sum, asset) => sum + asset.value, 0);

  return (
    <div className="space-y-8">
      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="summary-card-gradient"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Total Net Worth</h2>
                <p className="text-fidelity-100 text-sm">Your complete financial portfolio</p>
              </div>
            </div>
            <div className="text-4xl font-bold text-white mb-2">{formatCurrency(totalValue)}</div>
            <div className="flex items-center gap-4 text-fidelity-100 text-sm">
              <div className="flex items-center gap-1">
                <BarChart3 className="w-4 h-4" />
                <span>{assets.length} asset{assets.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Last updated today</span>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="w-24 h-24 bg-white bg-opacity-10 rounded-full flex items-center justify-center">
              <DollarSign className="w-12 h-12 text-white" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnimatePresence>
          {assets.map((asset, index) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
              className="asset-card"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-fidelity-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-fidelity-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{asset.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span>Updated {formatDate(asset.updatedAt)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditAsset(asset)}
                    className="p-2 text-fidelity-600 hover:bg-fidelity-50 rounded-lg transition-colors"
                    title="Edit asset"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteAsset(asset.id)}
                    className="p-2 text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                    title="Delete asset"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {/* Current Value Display */}
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {formatCurrency(asset.value)}
                  </div>
                  <div className="text-sm text-gray-600">
                    Current market value
                  </div>
                </div>

                {/* Quick Value Update */}
                <div className="border-t border-gray-200 pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quick Update Value
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 font-medium">$</span>
                      </div>
                      <input
                        type="number"
                        value={editingValue[asset.id] || ''}
                        onChange={(e) => setEditingValue(prev => ({ 
                          ...prev, 
                          [asset.id]: e.target.value 
                        }))}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleQuickValueUpdate(asset.id, editingValue[asset.id] || '');
                          }
                        }}
                        onBlur={() => {
                          if (editingValue[asset.id]) {
                            handleQuickValueUpdate(asset.id, editingValue[asset.id]);
                          }
                        }}
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fidelity-500 focus:border-fidelity-500 transition-all"
                        placeholder={asset.value.toString()}
                        step="0.01"
                        min="0"
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (editingValue[asset.id]) {
                          handleQuickValueUpdate(asset.id, editingValue[asset.id]);
                        }
                      }}
                      className="px-4 py-2 bg-fidelity-600 text-white rounded-lg hover:bg-fidelity-700 transition-colors text-sm font-medium"
                    >
                      Update
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {assets.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full"
          >
            <div className="empty-state">
              <div className="empty-state-icon">
                <Plus className="w-12 h-12" />
              </div>
              <h3 className="empty-state-title">No assets yet</h3>
              <p className="empty-state-description">
                Start building your financial portfolio by adding your first asset
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Asset Form Modal */}
      {showForm && (
        <AssetForm
          editingAsset={editingAsset}
          onClose={() => {
            setShowForm(false);
            setEditingAsset(null);
          }}
        />
      )}
    </div>
  );
}