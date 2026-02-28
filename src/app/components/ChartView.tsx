import { useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Button } from './ui/button';
import type { CellData } from './ExcelSimplifier';

interface ChartViewProps {
  data: CellData[];
  columns: string[];
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export function ChartView({ data, columns }: ChartViewProps) {
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie'>('bar');
  const [xAxis, setXAxis] = useState<string>(columns[0] || '');
  const [yAxis, setYAxis] = useState<string>(columns[1] || '');

  const numericColumns = columns.filter(col => {
    return data.some(row => typeof row[col] === 'number');
  });

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-gray-200">
        <p className="text-gray-500">グラフを表示するデータがありません。</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex gap-2">
          <Button
            onClick={() => setChartType('bar')}
            variant={chartType === 'bar' ? 'default' : 'outline'}
            size="sm"
          >
            棒グラフ
          </Button>
          <Button
            onClick={() => setChartType('line')}
            variant={chartType === 'line' ? 'default' : 'outline'}
            size="sm"
          >
            折れ線グラフ
          </Button>
          <Button
            onClick={() => setChartType('pie')}
            variant={chartType === 'pie' ? 'default' : 'outline'}
            size="sm"
          >
            円グラフ
          </Button>
        </div>

        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700">X軸:</label>
            <select
              value={xAxis}
              onChange={(e) => setXAxis(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              {columns.map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          {chartType !== 'pie' && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-700">Y軸:</label>
              <select
                value={yAxis}
                onChange={(e) => setYAxis(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                {numericColumns.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' && (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={yAxis} fill="#3b82f6" />
            </BarChart>
          )}
          
          {chartType === 'line' && (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={yAxis} stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          )}
          
          {chartType === 'pie' && (
            <PieChart>
              <Pie
                data={data}
                dataKey={yAxis}
                nameKey={xAxis}
                cx="50%"
                cy="50%"
                outerRadius={120}
                label
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
