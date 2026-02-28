import { ArrowUpDown, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import type { CellData } from './ExcelSimplifier';

interface DataTableProps {
  data: CellData[];
  columns: string[];
  onCellEdit: (rowIndex: number, column: string, value: string | number) => void;
  onDeleteRow: (index: number) => void;
  onSort: (column: string) => void;
  sortColumn: string | null;
  sortDirection: 'asc' | 'desc';
}

export function DataTable({
  data,
  columns,
  onCellEdit,
  onDeleteRow,
  onSort,
  sortColumn,
  sortDirection,
}: DataTableProps) {
  const handleInputChange = (rowIndex: number, column: string, value: string) => {
    const numValue = Number(value);
    onCellEdit(rowIndex, column, isNaN(numValue) ? value : numValue);
  };

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-gray-200">
        <p className="text-gray-500">データがありません。CSVファイルをインポートするか、行を追加してください。</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  className="px-4 py-3 text-left text-sm font-medium text-gray-700"
                >
                  <button
                    onClick={() => onSort(column)}
                    className="flex items-center gap-2 hover:text-gray-900 transition-colors"
                  >
                    {column}
                    <ArrowUpDown
                      className={`size-4 ${
                        sortColumn === column ? 'text-blue-600' : 'text-gray-400'
                      }`}
                    />
                  </button>
                </th>
              ))}
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50 transition-colors">
                {columns.map((column) => (
                  <td key={column} className="px-4 py-2">
                    <Input
                      value={row[column] ?? ''}
                      onChange={(e) => handleInputChange(rowIndex, column, e.target.value)}
                      className="min-w-[100px]"
                    />
                  </td>
                ))}
                <td className="px-4 py-2 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteRow(rowIndex)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
