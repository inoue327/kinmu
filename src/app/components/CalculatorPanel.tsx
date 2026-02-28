import { useState } from 'react';
import type { CellData } from './ExcelSimplifier';

interface CalculatorPanelProps {
  data: CellData[];
  columns: string[];
}

export function CalculatorPanel({ data, columns }: CalculatorPanelProps) {
  const [selectedColumn, setSelectedColumn] = useState<string>(columns[0] || '');

  const numericColumns = columns.filter(col => {
    return data.some(row => typeof row[col] === 'number');
  });

  const calculateStats = (column: string) => {
    const values = data
      .map(row => row[column])
      .filter((val): val is number => typeof val === 'number');

    if (values.length === 0) {
      return {
        sum: 0,
        average: 0,
        min: 0,
        max: 0,
        count: 0,
      };
    }

    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);

    return {
      sum,
      average,
      min,
      max,
      count: values.length,
    };
  };

  const stats = selectedColumn ? calculateStats(selectedColumn) : null;

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-gray-200">
        <p className="text-gray-500">計算するデータがありません。</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-xl mb-6">データ統計</h2>

      <div className="mb-6">
        <label className="block text-sm mb-2 text-gray-700">計算する列を選択:</label>
        <select
          value={selectedColumn}
          onChange={(e) => setSelectedColumn(e.target.value)}
          className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-md"
        >
          {numericColumns.map(col => (
            <option key={col} value={col}>{col}</option>
          ))}
        </select>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            label="合計"
            value={stats.sum.toLocaleString('ja-JP')}
            color="blue"
          />
          <StatCard
            label="平均"
            value={stats.average.toLocaleString('ja-JP', { maximumFractionDigits: 2 })}
            color="green"
          />
          <StatCard
            label="最小値"
            value={stats.min.toLocaleString('ja-JP')}
            color="purple"
          />
          <StatCard
            label="最大値"
            value={stats.max.toLocaleString('ja-JP')}
            color="orange"
          />
          <StatCard
            label="データ数"
            value={stats.count.toLocaleString('ja-JP')}
            color="pink"
          />
          <StatCard
            label="範囲"
            value={(stats.max - stats.min).toLocaleString('ja-JP')}
            color="indigo"
          />
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm mb-3">全列の統計サマリー</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-2 px-3">列名</th>
                <th className="text-right py-2 px-3">合計</th>
                <th className="text-right py-2 px-3">平均</th>
                <th className="text-right py-2 px-3">最小</th>
                <th className="text-right py-2 px-3">最大</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {numericColumns.map(col => {
                const colStats = calculateStats(col);
                return (
                  <tr key={col} className="hover:bg-gray-100">
                    <td className="py-2 px-3">{col}</td>
                    <td className="text-right py-2 px-3">{colStats.sum.toLocaleString('ja-JP')}</td>
                    <td className="text-right py-2 px-3">
                      {colStats.average.toLocaleString('ja-JP', { maximumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-3">{colStats.min.toLocaleString('ja-JP')}</td>
                    <td className="text-right py-2 px-3">{colStats.max.toLocaleString('ja-JP')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'pink' | 'indigo';
}

function StatCard({ label, value, color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-900',
    green: 'bg-green-50 border-green-200 text-green-900',
    purple: 'bg-purple-50 border-purple-200 text-purple-900',
    orange: 'bg-orange-50 border-orange-200 text-orange-900',
    pink: 'bg-pink-50 border-pink-200 text-pink-900',
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-900',
  };

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="text-sm mb-1 opacity-75">{label}</div>
      <div className="text-2xl">{value}</div>
    </div>
  );
}
