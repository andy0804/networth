import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { TrendingUp, BarChart3, PieChart as PieChartIcon, Calendar, Target } from 'lucide-react';
// Removed unused imports
import { useApp } from '../context/AppContext';

interface ChartDataPoint {
  date: string;
  totalValue: number;
  [key: string]: number | string;
}

interface PieChartData {
  name: string;
  value: number;
  color: string;
}

const COLORS = [
  '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];

export function NetWorthChart() {
  const { state, createNetWorthSnapshot } = useApp();
  const { assets, netWorthHistory, selectedAssetFilter } = state;

  const chartData: ChartDataPoint[] = useMemo(() => {
    if (netWorthHistory.length === 0) {
      // If no history, create a single data point with current assets
      const currentTotal = assets.reduce((sum, asset) => sum + asset.value, 0);
      const currentData: ChartDataPoint = {
        date: new Date().toLocaleDateString(),
        totalValue: currentTotal,
      };
      
      assets.forEach(asset => {
        currentData[asset.name] = asset.value;
      });
      
      console.log('Chart data (no history):', currentData);
      return [currentData];
    }

    // Always include current state as the latest data point
    const currentTotal = assets.reduce((sum, asset) => sum + asset.value, 0);
    const currentData: ChartDataPoint = {
      date: new Date().toLocaleDateString(),
      totalValue: currentTotal,
    };
    
    assets.forEach(asset => {
      currentData[asset.name] = asset.value;
    });

    // Combine historical data with current data
    const historicalData = netWorthHistory.map(snapshot => {
      const dataPoint: ChartDataPoint = {
        date: new Date(snapshot.date).toLocaleDateString(),
        totalValue: snapshot.totalValue,
      };
      
      snapshot.assets.forEach(asset => {
        dataPoint[asset.name] = asset.value;
      });
      
      return dataPoint;
    });

    // Add current data if it's different from the last historical point
    const lastHistorical = historicalData[historicalData.length - 1];
    if (!lastHistorical || lastHistorical.totalValue !== currentTotal) {
      historicalData.push(currentData);
    }

    console.log('Chart data (with history):', historicalData);
    return historicalData;
  }, [netWorthHistory, assets]);

  const pieChartData: PieChartData[] = useMemo(() => {
    return assets.map((asset, index) => ({
      name: asset.name,
      value: asset.value,
      color: COLORS[index % COLORS.length],
    }));
  }, [assets]);

  const filteredChartData = useMemo(() => {
    if (!selectedAssetFilter) return chartData;
    
    const selectedAsset = assets.find(asset => asset.id === selectedAssetFilter);
    if (!selectedAsset) return chartData;
    
    return chartData.map(dataPoint => ({
      ...dataPoint,
      totalValue: dataPoint[selectedAsset.name] as number,
    }));
  }, [chartData, selectedAssetFilter, assets]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    console.log('Tooltip called:', { active, payload, label });
    
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      console.log('Tooltip data:', { active, payload, label, data });
      
      // Calculate current total from assets if data.totalValue is 0
      const currentTotal = assets.reduce((sum, asset) => sum + asset.value, 0);
      const displayValue = data.totalValue || currentTotal;
      
      return (
        <div className="bg-white p-4 rounded-xl shadow-large border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm">
              <span className="font-medium text-gray-700">Net Worth:</span>{' '}
              <span className="font-semibold text-gray-900">{formatCurrency(displayValue)}</span>
            </p>
            {assets.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <p className="text-xs font-medium text-gray-600 mb-1">Asset Breakdown:</p>
                {assets.map((asset, index) => (
                  <p key={asset.id} className="text-xs flex items-center gap-2">
                    <div 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-gray-600">{asset.name}:</span>{' '}
                    <span className="font-medium text-gray-800">{formatCurrency(asset.value)}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  const currentTotal = assets.reduce((sum, asset) => sum + asset.value, 0);
  const previousTotal = netWorthHistory.length > 1 
    ? netWorthHistory[netWorthHistory.length - 2].totalValue 
    : currentTotal;
  const change = currentTotal - previousTotal;
  const changePercent = previousTotal > 0 ? (change / previousTotal) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="summary-card"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-fidelity-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-fidelity-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Net Worth</h3>
              <p className="text-sm text-gray-600">Current total value</p>
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">
            {formatCurrency(currentTotal)}
          </div>
          <div className={`text-sm flex items-center gap-1 ${
            change >= 0 ? 'text-success-600' : 'text-danger-600'
          }`}>
            {change >= 0 ? '↗' : '↘'} {formatCurrency(Math.abs(change))} 
            ({changePercent.toFixed(1)}%)
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="summary-card"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-success-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Total Assets</h3>
              <p className="text-sm text-gray-600">Active investments</p>
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">
            {assets.length}
          </div>
          <div className="text-sm text-gray-600">
            Portfolio diversity
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="summary-card"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-warning-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-warning-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Data Points</h3>
              <p className="text-sm text-gray-600">Historical records</p>
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">
            {netWorthHistory.length}
          </div>
          <div className="text-sm text-gray-600">
            Tracking history
          </div>
        </motion.div>
      </div>

      

        {/* Create Snapshot Button */}
        <div className="flex justify-between items-center mb-6">
          <div>
            {netWorthHistory.length === 0 && (
              <p className="text-sm text-gray-600">
                No historical data yet. Add assets and create snapshots to track your progress over time.
              </p>
            )}
          </div>
          <button
            onClick={createNetWorthSnapshot}
            className="btn-primary flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            Create Snapshot
          </button>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Net Worth Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="chart-container"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 bg-fidelity-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-fidelity-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {selectedAssetFilter ? 'Asset Performance' : 'Net Worth Trend'}
              </h3>
              <p className="text-sm text-gray-600">
                {selectedAssetFilter ? 'Individual asset performance over time' : 'Your complete financial journey'}
              </p>
            </div>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#64748b"
                  fontSize={12}
                  tickFormatter={formatCurrency}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="totalValue"
                  stroke="#0ea5e9"
                  fill="url(#colorGradient)"
                  strokeWidth={3}
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Asset Allocation Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="chart-container"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 bg-warning-100 rounded-lg flex items-center justify-center">
              <PieChartIcon className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Asset Allocation</h3>
              <p className="text-sm text-gray-600">Portfolio distribution breakdown</p>
            </div>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Additional Insights */}
      {assets.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="chart-container"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 bg-success-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Portfolio Insights</h3>
              <p className="text-sm text-gray-600">Key metrics and recommendations</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Largest Asset</span>
                <span className="text-sm font-semibold text-gray-900">
                  {assets.length > 0 ? assets.reduce((max, asset) => 
                    asset.value > max.value ? asset : max
                  ).name : 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Average Asset Value</span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatCurrency(assets.length > 0 ? currentTotal / assets.length : 0)}
                </span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Portfolio Diversity</span>
                <span className="text-sm font-semibold text-gray-900">
                  {assets.length > 3 ? 'High' : assets.length > 1 ? 'Medium' : 'Low'}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Last Updated</span>
                <span className="text-sm font-semibold text-gray-900">
                  {assets.length > 0 ? 
                    new Date(Math.max(...assets.map(a => a.updatedAt.getTime()))).toLocaleDateString() 
                    : 'Never'
                  }
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}