import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Target, 
  Calculator, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  DollarSign,
  Calendar,
  PiggyBank,
  Building2
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface RetirementFormData {
  currentAge: number;
  retirementAge: number;
  currentIncome: number;
  desiredRetirementIncome: number;
  current401kBalance: number;
  annual401kContribution: number;
  employer401kMatch: number;
  currentRothBalance: number;
  annualRothContribution: number;
  currentTraditionalIRABalance: number;
  annualTraditionalIRAContribution: number;
  otherRetirementSavings: number;
  socialSecurityEstimate: number;
  expectedInflationRate: number;
  expectedReturnRate: number;
}

interface RetirementAnalysis {
  totalRetirementSavings: number;
  projectedRetirementValue: number;
  annualRetirementIncome: number;
  incomeReplacementRatio: number;
  isOnTrack: boolean;
  shortfall: number;
  recommendations: string[];
  monthlyContributionNeeded: number;
}

export function RetirementPlanning() {
  // Removed unused state destructuring
  const [formData, setFormData] = useState<RetirementFormData>({
    currentAge: 30,
    retirementAge: 65,
    currentIncome: 75000,
    desiredRetirementIncome: 60000,
    current401kBalance: 50000,
    annual401kContribution: 12000,
    employer401kMatch: 3000,
    currentRothBalance: 15000,
    annualRothContribution: 7000,
    currentTraditionalIRABalance: 0,
    annualTraditionalIRAContribution: 0,
    otherRetirementSavings: 0,
    socialSecurityEstimate: 2000,
    expectedInflationRate: 3,
    expectedReturnRate: 7,
  });

  const [showAnalysis, setShowAnalysis] = useState(false);

  const analysis: RetirementAnalysis = useMemo(() => {
    const yearsToRetirement = formData.retirementAge - formData.currentAge;
    const monthsToRetirement = yearsToRetirement * 12;
    
    // Calculate total current retirement savings
    const totalRetirementSavings = 
      formData.current401kBalance + 
      formData.currentRothBalance + 
      formData.currentTraditionalIRABalance + 
      formData.otherRetirementSavings;

    // Calculate annual contributions
    const annualContributions = 
      formData.annual401kContribution + 
      formData.employer401kMatch + 
      formData.annualRothContribution + 
      formData.annualTraditionalIRAContribution;

    // Project future value using compound interest
    const monthlyReturnRate = formData.expectedReturnRate / 100 / 12;
    const futureValueOfCurrentSavings = totalRetirementSavings * Math.pow(1 + monthlyReturnRate, monthsToRetirement);
    
    // Future value of annual contributions (annuity)
    const futureValueOfContributions = annualContributions * 
      ((Math.pow(1 + monthlyReturnRate, monthsToRetirement) - 1) / monthlyReturnRate);

    const projectedRetirementValue = futureValueOfCurrentSavings + futureValueOfContributions;

    // Calculate annual retirement income (4% rule)
    const annualRetirementIncome = projectedRetirementValue * 0.04;
    const incomeReplacementRatio = (annualRetirementIncome / formData.desiredRetirementIncome) * 100;

    const isOnTrack = incomeReplacementRatio >= 80; // 80% income replacement is generally recommended
    const shortfall = Math.max(0, formData.desiredRetirementIncome - annualRetirementIncome);

    // Generate recommendations
    const recommendations: string[] = [];
    
    if (incomeReplacementRatio < 80) {
      recommendations.push(`Increase your retirement contributions by $${Math.round(shortfall / 12)} per month`);
    }
    
    if (formData.annual401kContribution < 23000) {
      recommendations.push(`Consider maxing out your 401(k) contribution ($23,000 annually for 2024)`);
    }
    
    if (formData.annualRothContribution < 7000) {
      recommendations.push(`Consider maxing out your Roth IRA contribution ($7,000 annually for 2024)`);
    }
    
    if (formData.expectedReturnRate < 7) {
      recommendations.push(`Consider reviewing your investment allocation for better returns`);
    }
    
    if (formData.socialSecurityEstimate < 2500) {
      recommendations.push(`Verify your Social Security estimate and consider working longer if needed`);
    }

    // Calculate monthly contribution needed to reach goal
    const targetRetirementValue = formData.desiredRetirementIncome / 0.04;
    const monthlyContributionNeeded = Math.max(0, 
      (targetRetirementValue - futureValueOfCurrentSavings) / 
      ((Math.pow(1 + monthlyReturnRate, monthsToRetirement) - 1) / monthlyReturnRate)
    );

    return {
      totalRetirementSavings,
      projectedRetirementValue,
      annualRetirementIncome,
      incomeReplacementRatio,
      isOnTrack,
      shortfall,
      recommendations,
      monthlyContributionNeeded,
    };
  }, [formData]);

  const handleInputChange = (field: keyof RetirementFormData, value: number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-fidelity-600 to-fidelity-800 rounded-2xl flex items-center justify-center">
            <Target className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Retirement Planning</h1>
            <p className="text-gray-600">Plan your financial future with confidence</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          <div className="chart-container">
            <div className="flex items-center gap-3 mb-6">
              <Calculator className="w-6 h-6 text-fidelity-600" />
              <h2 className="text-xl font-semibold text-gray-900">Retirement Information</h2>
            </div>

            <div className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Current Age</label>
                    <input
                      type="number"
                      value={formData.currentAge}
                      onChange={(e) => handleInputChange('currentAge', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="18"
                      max="100"
                    />
                  </div>
                  <div>
                    <label className="form-label">Retirement Age</label>
                    <input
                      type="number"
                      value={formData.retirementAge}
                      onChange={(e) => handleInputChange('retirementAge', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="50"
                      max="100"
                    />
                  </div>
                </div>
              </div>

              {/* Income Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Income Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="form-label">Current Annual Income</label>
                    <input
                      type="number"
                      value={formData.currentIncome}
                      onChange={(e) => handleInputChange('currentIncome', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="form-label">Desired Retirement Income (Annual)</label>
                    <input
                      type="number"
                      value={formData.desiredRetirementIncome}
                      onChange={(e) => handleInputChange('desiredRetirementIncome', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* 401(k) Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  401(k) Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="form-label">Current 401(k) Balance</label>
                    <input
                      type="number"
                      value={formData.current401kBalance}
                      onChange={(e) => handleInputChange('current401kBalance', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="form-label">Annual 401(k) Contribution</label>
                    <input
                      type="number"
                      value={formData.annual401kContribution}
                      onChange={(e) => handleInputChange('annual401kContribution', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                      max="23000"
                    />
                    <p className="text-xs text-gray-500 mt-1">2024 limit: $23,000</p>
                  </div>
                  <div>
                    <label className="form-label">Employer 401(k) Match</label>
                    <input
                      type="number"
                      value={formData.employer401kMatch}
                      onChange={(e) => handleInputChange('employer401kMatch', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Roth IRA Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center gap-2">
                  <PiggyBank className="w-5 h-5" />
                  Roth IRA Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="form-label">Current Roth IRA Balance</label>
                    <input
                      type="number"
                      value={formData.currentRothBalance}
                      onChange={(e) => handleInputChange('currentRothBalance', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="form-label">Annual Roth IRA Contribution</label>
                    <input
                      type="number"
                      value={formData.annualRothContribution}
                      onChange={(e) => handleInputChange('annualRothContribution', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                      max="7000"
                    />
                    <p className="text-xs text-gray-500 mt-1">2024 limit: $7,000</p>
                  </div>
                </div>
              </div>

              {/* Other Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Additional Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="form-label">Other Retirement Savings</label>
                    <input
                      type="number"
                      value={formData.otherRetirementSavings}
                      onChange={(e) => handleInputChange('otherRetirementSavings', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="form-label">Expected Social Security (Monthly)</label>
                    <input
                      type="number"
                      value={formData.socialSecurityEstimate}
                      onChange={(e) => handleInputChange('socialSecurityEstimate', parseInt(e.target.value) || 0)}
                      className="form-input"
                      min="0"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Expected Return Rate (%)</label>
                      <input
                        type="number"
                        value={formData.expectedReturnRate}
                        onChange={(e) => handleInputChange('expectedReturnRate', parseFloat(e.target.value) || 0)}
                        className="form-input"
                        min="0"
                        max="20"
                        step="0.1"
                      />
                    </div>
                    <div>
                      <label className="form-label">Expected Inflation Rate (%)</label>
                      <input
                        type="number"
                        value={formData.expectedInflationRate}
                        onChange={(e) => handleInputChange('expectedInflationRate', parseFloat(e.target.value) || 0)}
                        className="form-input"
                        min="0"
                        max="10"
                        step="0.1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowAnalysis(true)}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <Calculator className="w-5 h-5" />
                Analyze Retirement Plan
              </button>
            </div>
          </div>
        </motion.div>

        {/* Analysis Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {showAnalysis ? (
            <>
              {/* Summary Cards */}
              <div className="space-y-4">
                <div className={`summary-card ${analysis.isOnTrack ? 'border-success-200 bg-success-50' : 'border-warning-200 bg-warning-50'}`}>
                  <div className="flex items-center gap-3 mb-3">
                    {analysis.isOnTrack ? (
                      <CheckCircle className="w-6 h-6 text-success-600" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-warning-600" />
                    )}
                    <h3 className="text-lg font-semibold text-gray-900">
                      {analysis.isOnTrack ? 'On Track!' : 'Needs Attention'}
                    </h3>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-2">
                    {analysis.incomeReplacementRatio.toFixed(0)}% Income Replacement
                  </div>
                  <div className="text-sm text-gray-600">
                    {analysis.isOnTrack 
                      ? 'You\'re on track for a comfortable retirement!' 
                      : 'Consider increasing your retirement contributions'
                    }
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="summary-card">
                    <div className="flex items-center gap-3 mb-3">
                      <DollarSign className="w-5 h-5 text-fidelity-600" />
                      <h3 className="font-semibold text-gray-800">Projected Retirement Value</h3>
                    </div>
                    <div className="text-xl font-bold text-gray-900">
                      {formatCurrency(analysis.projectedRetirementValue)}
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="flex items-center gap-3 mb-3">
                      <TrendingUp className="w-5 h-5 text-success-600" />
                      <h3 className="font-semibold text-gray-800">Annual Retirement Income</h3>
                    </div>
                    <div className="text-xl font-bold text-gray-900">
                      {formatCurrency(analysis.annualRetirementIncome)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="chart-container">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-fidelity-600" />
                  Recommendations
                </h3>
                <div className="space-y-3">
                  {analysis.recommendations.map((recommendation, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3 p-3 bg-fidelity-50 rounded-lg"
                    >
                      <div className="w-2 h-2 bg-fidelity-600 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-sm text-gray-700">{recommendation}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Additional Insights */}
              <div className="chart-container">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Years to Retirement</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {formData.retirementAge - formData.currentAge} years
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Monthly Contribution Needed</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(analysis.monthlyContributionNeeded)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Current Retirement Savings</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(analysis.totalRetirementSavings)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="chart-container text-center py-12">
              <Calculator className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">Ready to Analyze?</h3>
              <p className="text-sm text-gray-500">
                Fill out the form and click "Analyze Retirement Plan" to see your retirement outlook
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
