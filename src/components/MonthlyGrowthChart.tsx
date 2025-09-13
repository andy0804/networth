import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
} from 'recharts';
import { TrendingUp, Filter, Calendar, DollarSign, BarChart3 } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface MonthlyDataPoint {
  month: string;
  value: number;
  growth: number;
  growthPercent: number;
  assets?: any[];
}

export function MonthlyGrowthChart() {
  const { state } = useApp();
  const { assets, netWorthHistory } = state;
  const [selectedAsset, setSelectedAsset] = useState<string>('all');
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');

  const monthlyData: MonthlyDataPoint[] = useMemo(() => {
    if (netWorthHistory.length === 0) {
      return [];
    }

    // Group data by month
    const monthlyMap = new Map<string, { totalValue: number; assets: any[] }>();
    
    netWorthHistory.forEach(snapshot => {
      const date = new Date(snapshot.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { totalValue: 0, assets: [] });
      }
      
      const monthData = monthlyMap.get(monthKey)!;
      monthData.totalValue = snapshot.totalValue;
      monthData.assets = snapshot.assets;
    });

    // Convert to array and calculate growth
    const sortedData = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, data], index, array) => {
        const previousValue = index > 0 ? array[index - 1][1].totalValue : data.totalValue;
        const growth = data.totalValue - previousValue;
        const growthPercent = previousValue > 0 ? (growth / previousValue) * 100 : 0;

        return {
          month: monthKey,
          value: data.totalValue,
          growth,
          growthPercent,
          assets: data.assets,
        };
      });

    return sortedData;
  }, [netWorthHistory]);

  const filteredData = useMemo(() => {
    if (selectedAsset === 'all') {
      return monthlyData;
    }

    const selectedAssetData = assets.find(asset => asset.id === selectedAsset);
    if (!selectedAssetData) return monthlyData;

    return monthlyData.map(dataPoint => {
      const assetValue = dataPoint.assets?.find((asset: any) => asset.id === selectedAsset)?.value || 0;
      const previousValue = monthlyData.find(dp => dp.month < dataPoint.month)?.assets?.find((asset: any) => asset.id === selectedAsset)?.value || assetValue;
      const growth = assetValue - previousValue;
      const growthPercent = previousValue > 0 ? (growth / previousValue) * 100 : 0;

      return {
        ...dataPoint,
        value: assetValue,
        growth,
        growthPercent,
      };
    });
  }, [monthlyData, selectedAsset, assets]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatMonth = (monthKey: string) => {
    const [year, month] = monthKey.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 rounded-xl shadow-large border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{formatMonth(label)}</p>
          <div className="space-y-1">
            <p className="text-sm">
              <span className="font-medium text-gray-700">Value:</span>{' '}
              <span className="font-semibold text-gray-900">{formatCurrency(data.value)}</span>
            </p>
            <p className="text-sm">
              <span className="font-medium text-gray-700">Growth:</span>{' '}
              <span className={`font-semibold ${data.growth >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {data.growth >= 0 ? '+' : ''}{formatCurrency(data.growth)}
              </span>
            </p>
            <p className="text-sm">
              <span className="font-medium text-gray-700">Growth %:</span>{' '}
              <span className={`font-semibold ${data.growthPercent >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {data.growthPercent >= 0 ? '+' : ''}{data.growthPercent.toFixed(1)}%
              </span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const totalGrowth = filteredData.reduce((sum, data) => sum + data.growth, 0);
  const averageGrowth = filteredData.length > 0 ? totalGrowth / filteredData.length : 0;
  const selectedAssetName = selectedAsset === 'all' ? 'Total Portfolio' : assets.find(a => a.id === selectedAsset)?.name || 'Unknown';

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-fidelity-100 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-fidelity-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Monthly Growth Analysis</h2>
            <p className="text-gray-600">Track your financial progress over time</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          {/* Asset Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedAsset}
              onChange={(e) => setSelectedAsset(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-fidelity-500 focus:border-fidelity-500 bg-white"
            >
              <option value="all">All Assets</option>
              {assets.map(asset => (
                <option key={asset.id} value={asset.id}>
                  {asset.name}
                </option>
              ))}
            </select>
          </div>

          {/* Chart Type Toggle */}
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setChartType('line')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                chartType === 'line'
                  ? 'bg-white text-fidelity-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Line
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                chartType === 'bar'
                  ? 'bg-white text-fidelity-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Bar
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="summary-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-5 h-5 text-fidelity-600" />
            <h3 className="font-semibold text-gray-800">Total Growth</h3>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {formatCurrency(totalGrowth)}
          </div>
          <div className="text-sm text-gray-600">
            Since tracking began
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="summary-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-5 h-5 text-success-600" />
            <h3 className="font-semibold text-gray-800">Average Growth</h3>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {formatCurrency(averageGrowth)}
          </div>
          <div className="text-sm text-gray-600">
            Per month
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="summary-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <Calendar className="w-5 h-5 text-warning-600" />
            <h3 className="font-semibold text-gray-800">Data Points</h3>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {filteredData.length}
          </div>
          <div className="text-sm text-gray-600">
            Months tracked
          </div>
        </motion.div>
      </div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="chart-container"
      >
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-5 h-5 text-fidelity-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedAssetName} - Monthly Growth
          </h3>
        </div>

        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'line' ? (
              <LineChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatMonth}
                />
                <YAxis 
                  stroke="#64748b"
                  fontSize={12}
                  tickFormatter={formatCurrency}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#0ea5e9"
                  strokeWidth={3}
                  dot={{ fill: '#0ea5e9', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#0ea5e9', strokeWidth: 2 }}
                />
              </LineChart>
            ) : (
              <BarChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatMonth}
                />
                <YAxis 
                  stroke="#64748b"
                  fontSize={12}
                  tickFormatter={formatCurrency}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="value"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Growth Insights */}
      {filteredData.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="chart-container"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Growth Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Best Month</span>
                <span className="text-sm font-semibold text-success-600">
                  {formatMonth(filteredData.reduce((max, data) => 
                    data.growth > max.growth ? data : max
                  ).month)}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Worst Month</span>
                <span className="text-sm font-semibold text-danger-600">
                  {formatMonth(filteredData.reduce((min, data) => 
                    data.growth < min.growth ? data : min
                  ).month)}
                </span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Growth Streak</span>
                <span className="text-sm font-semibold text-gray-900">
                  {(() => {
                    let streak = 0;
                    for (let i = filteredData.length - 1; i >= 0; i--) {
                      if (filteredData[i].growth >= 0) streak++;
                      else break;
                    }
                    return `${streak} month${streak !== 1 ? 's' : ''}`;
                  })()}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Consistency</span>
                <span className="text-sm font-semibold text-gray-900">
                  {(() => {
                    const positiveMonths = filteredData.filter(data => data.growth >= 0).length;
                    const percentage = filteredData.length > 0 ? (positiveMonths / filteredData.length) * 100 : 0;
                    return `${percentage.toFixed(0)}% positive`;
                  })()}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
