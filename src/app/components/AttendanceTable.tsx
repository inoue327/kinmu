import { useState } from 'react';
import { Plus, Trash2, Edit } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import type { Employee, AttendanceRecord } from './AttendanceManager';

interface AttendanceTableProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  onAddAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  onUpdateAttendance: (id: string, updates: Partial<AttendanceRecord>) => void;
  onDeleteAttendance: (id: string) => void;
}

export function AttendanceTable({
  employees,
  attendanceRecords,
  onAddAttendance,
  onUpdateAttendance,
  onDeleteAttendance,
}: AttendanceTableProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [formData, setFormData] = useState({
    employeeId: employees[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    checkIn: '09:00',
    checkOut: '18:00',
    breakTime: '60',
    status: 'present' as AttendanceRecord['status'],
    note: '',
  });

  const handleAdd = () => {
    setEditingRecord(null);
    setFormData({
      employeeId: employees[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      checkIn: '09:00',
      checkOut: '18:00',
      breakTime: '60',
      status: 'present',
      note: '',
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (record: AttendanceRecord) => {
    setEditingRecord(record);
    setFormData({
      employeeId: record.employeeId,
      date: record.date,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      breakTime: String(record.breakTime),
      status: record.status,
      note: record.note,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingRecord) {
      onUpdateAttendance(editingRecord.id, {
        employeeId: formData.employeeId,
        date: formData.date,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        breakTime: Number(formData.breakTime),
        status: formData.status,
        note: formData.note,
      });
    } else {
      onAddAttendance({
        employeeId: formData.employeeId,
        date: formData.date,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        breakTime: Number(formData.breakTime),
        status: formData.status,
        note: formData.note,
      });
    }
    setIsDialogOpen(false);
  };

  const calculateWorkHours = (checkIn: string, checkOut: string, breakTime: number): string => {
    if (!checkIn || !checkOut) return '0.00';
    
    const [inHour, inMin] = checkIn.split(':').map(Number);
    const [outHour, outMin] = checkOut.split(':').map(Number);
    
    const inMinutes = inHour * 60 + inMin;
    const outMinutes = outHour * 60 + outMin;
    
    const workMinutes = Math.max(0, outMinutes - inMinutes - breakTime);
    return (workMinutes / 60).toFixed(2);
  };

  const getStatusBadge = (status: AttendanceRecord['status']) => {
    const styles = {
      present: 'bg-green-100 text-green-800',
      late: 'bg-yellow-100 text-yellow-800',
      absent: 'bg-red-100 text-red-800',
      holiday: 'bg-blue-100 text-blue-800',
    };
    const labels = {
      present: '出勤',
      late: '遅刻',
      absent: '欠勤',
      holiday: '休暇',
    };
    return (
      <span className={`px-2 py-1 rounded text-xs ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const sortedRecords = [...attendanceRecords].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return a.employeeId.localeCompare(b.employeeId);
  });

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg">勤怠記録一覧</h2>
        <Button onClick={handleAdd} className="gap-2">
          <Plus className="size-4" />
          新規登録
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-sm">従業員名</th>
              <th className="px-4 py-3 text-left text-sm">部署</th>
              <th className="px-4 py-3 text-left text-sm">日付</th>
              <th className="px-4 py-3 text-left text-sm">出勤</th>
              <th className="px-4 py-3 text-left text-sm">退勤</th>
              <th className="px-4 py-3 text-left text-sm">休憩</th>
              <th className="px-4 py-3 text-left text-sm">勤務時間</th>
              <th className="px-4 py-3 text-left text-sm">ステータス</th>
              <th className="px-4 py-3 text-left text-sm">備考</th>
              <th className="px-4 py-3 text-right text-sm">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedRecords.map(record => {
              const employee = employees.find(e => e.id === record.employeeId);
              const workHours = calculateWorkHours(record.checkIn, record.checkOut, record.breakTime);
              
              return (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{employee?.name || '-'}</td>
                  <td className="px-4 py-3 text-sm">{employee?.department || '-'}</td>
                  <td className="px-4 py-3 text-sm">{record.date}</td>
                  <td className="px-4 py-3 text-sm">{record.checkIn}</td>
                  <td className="px-4 py-3 text-sm">{record.checkOut}</td>
                  <td className="px-4 py-3 text-sm">{record.breakTime}分</td>
                  <td className="px-4 py-3 text-sm">{workHours}時間</td>
                  <td className="px-4 py-3 text-sm">{getStatusBadge(record.status)}</td>
                  <td className="px-4 py-3 text-sm">{record.note}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(record)}
                      >
                        <Edit className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteAttendance(record.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {sortedRecords.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            勤怠記録がありません
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingRecord ? '勤怠記録を編集' : '勤怠記録を新規登録'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>従業員</Label>
              <select
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>日付</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>出勤時刻</Label>
                <Input
                  type="time"
                  value={formData.checkIn}
                  onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                />
              </div>
              <div>
                <Label>退勤時刻</Label>
                <Input
                  type="time"
                  value={formData.checkOut}
                  onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>休憩時間（分）</Label>
              <Input
                type="number"
                value={formData.breakTime}
                onChange={(e) => setFormData({ ...formData, breakTime: e.target.value })}
              />
            </div>

            <div>
              <Label>ステータス</Label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as AttendanceRecord['status'] })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="present">出勤</option>
                <option value="late">遅刻</option>
                <option value="absent">欠勤</option>
                <option value="holiday">休暇</option>
              </select>
            </div>

            <div>
              <Label>備考</Label>
              <Input
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                placeholder="メモを入力"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              キャンセル
            </Button>
            <Button onClick={handleSubmit}>
              {editingRecord ? '更新' : '登録'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
