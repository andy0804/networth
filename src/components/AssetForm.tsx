import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Edit3, DollarSign, Tag } from 'lucide-react';
import { AssetFormData, Asset } from '../types';
import { useApp } from '../context/AppContext';

interface AssetFormProps {
  editingAsset?: Asset | null;
  onClose: () => void;
}

export function AssetForm({ editingAsset, onClose }: AssetFormProps) {
  const { addAsset, updateAsset } = useApp();
  const [formData, setFormData] = useState<AssetFormData>({
    name: '',
    value: 0,
  });
  const [errors, setErrors] = useState<{ name?: string; value?: string }>({});

  useEffect(() => {
    if (editingAsset) {
      setFormData({
        name: editingAsset.name,
        value: editingAsset.value,
      });
    }
  }, [editingAsset]);

  const validateForm = (): boolean => {
    const newErrors: { name?: string; value?: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Asset name is required';
    }

    if (formData.value <= 0) {
      newErrors.value = 'Value must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (editingAsset) {
      updateAsset(editingAsset.id, formData);
    } else {
      addAsset(formData);
    }

    setFormData({ name: '', value: 0 });
    setErrors({});
    onClose();
  };

  const handleInputChange = (field: keyof AssetFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="modal-overlay"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="modal-content"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                editingAsset ? 'bg-fidelity-100' : 'bg-success-100'
              }`}>
                {editingAsset ? (
                  <Edit3 className="w-6 h-6 text-fidelity-600" />
                ) : (
                  <Plus className="w-6 h-6 text-success-600" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingAsset ? 'Edit Asset' : 'Add New Asset'}
                </h2>
                <p className="text-sm text-gray-600">
                  {editingAsset ? 'Update your asset information' : 'Track a new investment or asset'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Asset Name */}
            <div>
              <label htmlFor="name" className="form-label">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-gray-500" />
                  Asset Name
                </div>
              </label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className={`form-input ${errors.name ? 'form-input-error' : ''}`}
                placeholder="e.g., Savings Account, Investment Portfolio, Real Estate"
                autoFocus
              />
              {errors.name && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="form-error"
                >
                  {errors.name}
                </motion.p>
              )}
            </div>

            {/* Asset Value */}
            <div>
              <label htmlFor="value" className="form-label">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-500" />
                  Current Value
                </div>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-gray-500 font-medium">$</span>
                </div>
                <input
                  type="number"
                  id="value"
                  value={formData.value || ''}
                  onChange={(e) => handleInputChange('value', parseFloat(e.target.value) || 0)}
                  className={`form-input pl-8 ${errors.value ? 'form-input-error' : ''}`}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
              </div>
              {errors.value && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="form-error"
                >
                  {errors.value}
                </motion.p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`${
                  editingAsset ? 'btn-primary' : 'btn-success'
                } flex-1 flex items-center justify-center gap-2`}
              >
                {editingAsset ? (
                  <>
                    <Edit3 className="w-4 h-4" />
                    Update Asset
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add Asset
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}