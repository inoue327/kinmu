import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { X } from 'lucide-react';
import type { Employee, ShiftRecord, ShiftType } from './ShiftManager';

interface MonthlyShiftTableProps {
  employees: Employee[];
  shiftRecords: ShiftRecord[];
  shiftTypes: ShiftType[];
  currentDate: Date;
  onUpdateShift: (employeeId: string, date: string, shiftTypeId: string, note: string) => void;
  onDeleteShift: (employeeId: string, date: string) => void;
}

interface ActiveCell {
  employeeId: string;
  day: number;
  rect: DOMRect;
}

export function MonthlyShiftTable({
  employees,
  shiftRecords,
  shiftTypes,
  currentDate,
  onUpdateShift,
  onDeleteShift,
}: MonthlyShiftTableProps) {
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ employeeId: string; date: string; employeeName: string } | null>(null);
  const [selectedShiftType, setSelectedShiftType] = useState<string>('');
  const [note, setNote] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // ドロップダウン外をクリックしたら閉じる
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveCell(null);
      }
    };

    if (activeCell) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [activeCell]);

  const handleCellClick = (employeeId: string, day: number, event: React.MouseEvent<HTMLTableCellElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setActiveCell({ employeeId, day, rect });
  };

  const handleCellDoubleClick = (employeeId: string, day: number, employeeName: string) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const existingRecord = shiftRecords.find(
      r => r.employeeId === employeeId && r.date === dateStr
    );

    setSelectedCell({ employeeId, date: dateStr, employeeName });
    setSelectedShiftType(existingRecord?.shiftTypeId || '');
    setNote(existingRecord?.note || '');
    setIsDialogOpen(true);
    setActiveCell(null);
  };

  const handleShiftSelect = (shiftTypeId: string) => {
    if (!activeCell) return;
    
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(activeCell.day).padStart(2, '0')}`;
    onUpdateShift(activeCell.employeeId, dateStr, shiftTypeId, '');
    setActiveCell(null);
  };

  const handleDeleteFromDropdown = () => {
    if (!activeCell) return;
    
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(activeCell.day).padStart(2, '0')}`;
    onDeleteShift(activeCell.employeeId, dateStr);
    setActiveCell(null);
  };

  const handleSave = () => {
    if (!selectedCell || !selectedShiftType) return;
    
    onUpdateShift(selectedCell.employeeId, selectedCell.date, selectedShiftType, note);
    setIsDialogOpen(false);
  };

  const handleDelete = () => {
    if (!selectedCell) return;
    
    onDeleteShift(selectedCell.employeeId, selectedCell.date);
    setIsDialogOpen(false);
  };

  const getShiftForDate = (employeeId: string, day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return shiftRecords.find(r => r.employeeId === employeeId && r.date === dateStr);
  };

  const getDayOfWeek = (day: number) => {
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    return dayOfWeek;
  };

  const getDayLabel = (day: number) => {
    const labels = ['日', '月', '火', '水', '木', '金', '土'];
    return labels[getDayOfWeek(day)];
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden relative">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="sticky left-0 z-10 bg-gray-50 border-r border-b border-gray-300 px-4 py-2 text-left text-sm min-w-[120px]">
                  従業員名
                </th>
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                  const dayOfWeek = getDayOfWeek(day);
                  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                  const isSunday = dayOfWeek === 0;
                  const isSaturday = dayOfWeek === 6;
                  
                  return (
                    <th
                      key={day}
                      className={`border-b border-r border-gray-300 px-2 py-2 text-center text-sm min-w-[60px] ${
                        isSunday ? 'bg-red-50' : isSaturday ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className={isSunday ? 'text-red-600' : isSaturday ? 'text-blue-600' : ''}>
                        {day}
                      </div>
                      <div className={`text-xs ${isSunday ? 'text-red-600' : isSaturday ? 'text-blue-600' : 'text-gray-600'}`}>
                        {getDayLabel(day)}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {employees.map(employee => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="sticky left-0 z-10 bg-white border-r border-b border-gray-300 px-4 py-2 text-sm">
                    <div>{employee.name}</div>
                    <div className="text-xs text-gray-500">{employee.department}</div>
                  </td>
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                    const shift = getShiftForDate(employee.id, day);
                    const shiftType = shift ? shiftTypes.find(s => s.id === shift.shiftTypeId) : null;
                    const dayOfWeek = getDayOfWeek(day);
                    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                    const isActive = activeCell?.employeeId === employee.id && activeCell?.day === day;
                    
                    return (
                      <td
                        key={day}
                        className={`border-b border-r border-gray-300 p-1 text-center cursor-pointer transition-all ${
                          isWeekend ? 'bg-gray-50' : ''
                        } ${isActive ? 'ring-2 ring-blue-500 ring-inset' : 'hover:bg-gray-100'}`}
                        onClick={(e) => handleCellClick(employee.id, day, e)}
                        onDoubleClick={() => handleCellDoubleClick(employee.id, day, employee.name)}
                        title="クリックで選択、ダブルクリックで詳細"
                      >
                        {shiftType && (
                          <div className={`${shiftType.color} border rounded px-1 py-1 text-sm transition-all hover:shadow-sm`}>
                            <div>{shiftType.shortName}</div>
                            {shiftType.startTime && (
                              <div className="text-xs opacity-75">
                                {shiftType.startTime.slice(0, 5)}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* インラインドロップダウン */}
        {activeCell && (
          <div
            ref={dropdownRef}
            className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-300 p-2 min-w-[200px]"
            style={{
              top: activeCell.rect.bottom + window.scrollY + 4,
              left: activeCell.rect.left + window.scrollX,
            }}
          >
            <div className="text-xs text-gray-500 mb-2 px-2">シフトを選択</div>
            <div className="space-y-1">
              {shiftTypes.map(shiftType => (
                <button
                  key={shiftType.id}
                  onClick={() => handleShiftSelect(shiftType.id)}
                  className={`${shiftType.color} border rounded-lg px-3 py-2 text-sm w-full text-left transition-all hover:shadow-md flex items-center justify-between`}
                >
                  <div>
                    <span className="mr-2">{shiftType.shortName}</span>
                    <span className="opacity-75">- {shiftType.name}</span>
                  </div>
                  {shiftType.startTime && (
                    <span className="text-xs opacity-75">
                      {shiftType.startTime.slice(0, 5)}
                    </span>
                  )}
                </button>
              ))}
              <div className="border-t border-gray-200 pt-1 mt-1">
                <button
                  onClick={handleDeleteFromDropdown}
                  className="w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all flex items-center gap-2"
                >
                  <X className="size-4" />
                  削除
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 詳細編集ダイアログ（ダブルクリック時） */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              シフト詳細編集 - {selectedCell?.employeeName} ({selectedCell?.date})
            </DialogTitle>
            <DialogDescription>
              シフトと備考を編集できます
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label className="mb-3 block">シフトを選択</Label>
              <div className="grid grid-cols-2 gap-2">
                {shiftTypes.map(shiftType => (
                  <button
                    key={shiftType.id}
                    onClick={() => setSelectedShiftType(shiftType.id)}
                    className={`${shiftType.color} border-2 rounded-lg p-3 text-left transition-all hover:shadow-md ${
                      selectedShiftType === shiftType.id ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                    }`}
                  >
                    <div className="mb-1">{shiftType.name}</div>
                    {shiftType.startTime && (
                      <div className="text-sm opacity-75">
                        {shiftType.startTime} - {shiftType.endTime}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>備考</Label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="メモを入力（任意）"
              />
            </div>
          </div>

          <div className="flex justify-between gap-2">
            <Button
              variant="outline"
              onClick={handleDelete}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              削除
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                キャンセル
              </Button>
              <Button onClick={handleSave} disabled={!selectedShiftType}>
                保存
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}