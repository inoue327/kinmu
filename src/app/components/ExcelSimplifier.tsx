import { useState, useRef } from 'react';
import { Upload, Download, Plus, Trash2, ArrowUpDown, Filter, Calculator, BarChart3 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { DataTable } from './DataTable';
import { ChartView } from './ChartView';
import { CalculatorPanel } from './CalculatorPanel';

export interface CellData {
  [key: string]: string | number;
}

export function ExcelSimplifier() {
  const [data, setData] = useState<CellData[]>([
    { 商品名: 'ノートPC', 数量: 10, 単価: 80000, 合計: 800000 },
    { 商品名: 'マウス', 数量: 50, 単価: 1200, 合計: 60000 },
    { 商品名: 'キーボード', 数量: 30, 単価: 3500, 合計: 105000 },
  ]);
  const [columns, setColumns] = useState<string[]>(['商品名', '数量', '単価', '合計']);
  const [activeView, setActiveView] = useState<'table' | 'chart' | 'calculator'>('table');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filterText, setFilterText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length === 0) return;

      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const row: CellData = {};
        headers.forEach((header, index) => {
          const value = values[index];
          row[header] = isNaN(Number(value)) ? value : Number(value);
        });
        return row;
      });

      setColumns(headers);
      setData(rows);
    };
    reader.readAsText(file);
  };

  const handleDownload = () => {
    if (data.length === 0) return;

    const csvContent = [
      columns.join(','),
      ...data.map(row => columns.map(col => row[col] ?? '').join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'data.csv';
    link.click();
  };

  const handleAddRow = () => {
    const newRow: CellData = {};
    columns.forEach(col => {
      newRow[col] = '';
    });
    setData([...data, newRow]);
  };

  const handleDeleteRow = (index: number) => {
    setData(data.filter((_, i) => i !== index));
  };

  const handleCellEdit = (rowIndex: number, column: string, value: string | number) => {
    const newData = [...data];
    newData[rowIndex][column] = value;
    setData(newData);
  };

  const handleSort = (column: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortColumn === column && sortDirection === 'asc') {
      direction = 'desc';
    }
    setSortColumn(column);
    setSortDirection(direction);

    const sorted = [...data].sort((a, b) => {
      const aVal = a[column];
      const bVal = b[column];
      
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      
      const aStr = String(aVal);
      const bStr = String(bVal);
      return direction === 'asc' 
        ? aStr.localeCompare(bStr, 'ja') 
        : bStr.localeCompare(aStr, 'ja');
    });

    setData(sorted);
  };

  const filteredData = data.filter(row => {
    if (!filterText) return true;
    return columns.some(col => {
      const value = String(row[col] ?? '').toLowerCase();
      return value.includes(filterText.toLowerCase());
    });
  });

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* ヘッダー */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-2xl mb-4">エクセル業務簡略化ツール</h1>
        
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
            className="gap-2"
          >
            <Upload className="size-4" />
            CSVインポート
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          
          <Button
            onClick={handleDownload}
            variant="outline"
            className="gap-2"
            disabled={data.length === 0}
          >
            <Download className="size-4" />
            CSVエクスポート
          </Button>
          
          <Button
            onClick={handleAddRow}
            variant="outline"
            className="gap-2"
          >
            <Plus className="size-4" />
            行を追加
          </Button>

          <div className="flex-1" />

          <div className="flex gap-2">
            <Button
              onClick={() => setActiveView('table')}
              variant={activeView === 'table' ? 'default' : 'outline'}
              className="gap-2"
            >
              <ArrowUpDown className="size-4" />
              テーブル
            </Button>
            <Button
              onClick={() => setActiveView('chart')}
              variant={activeView === 'chart' ? 'default' : 'outline'}
              className="gap-2"
            >
              <BarChart3 className="size-4" />
              グラフ
            </Button>
            <Button
              onClick={() => setActiveView('calculator')}
              variant={activeView === 'calculator' ? 'default' : 'outline'}
              className="gap-2"
            >
              <Calculator className="size-4" />
              計算
            </Button>
          </div>
        </div>

        {activeView === 'table' && (
          <div className="mt-4 flex items-center gap-2">
            <Filter className="size-4 text-gray-500" />
            <Input
              placeholder="データをフィルタリング..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="max-w-xs"
            />
          </div>
        )}
      </div>

      {/* メインコンテンツ */}
      <div className="flex-1 overflow-auto p-6">
        {activeView === 'table' && (
          <DataTable
            data={filteredData}
            columns={columns}
            onCellEdit={handleCellEdit}
            onDeleteRow={handleDeleteRow}
            onSort={handleSort}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
          />
        )}
        
        {activeView === 'chart' && (
          <ChartView data={data} columns={columns} />
        )}
        
        {activeView === 'calculator' && (
          <CalculatorPanel data={data} columns={columns} />
        )}
      </div>
    </div>
  );
}
