import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import type { Employee, AttendanceRecord } from './AttendanceManager';

interface AttendanceCalendarProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  selectedEmployee: string;
  onSelectEmployee: (id: string) => void;
  onAddAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  onUpdateAttendance: (id: string, updates: Partial<AttendanceRecord>) => void;
}

export function AttendanceCalendar({
  employees,
  attendanceRecords,
  currentDate,
  onDateChange,
  selectedEmployee,
  onSelectEmployee,
  onAddAttendance,
  onUpdateAttendance,
}: AttendanceCalendarProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [formData, setFormData] = useState({
    checkIn: '09:00',
    checkOut: '18:00',
    breakTime: '60',
    status: 'present' as AttendanceRecord['status'],
    note: '',
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();

  const prevMonth = () => {
    onDateChange(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    onDateChange(new Date(year, month + 1, 1));
  };

  const handleDateClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    
    const existingRecord = attendanceRecords.find(
      r => r.employeeId === selectedEmployee && r.date === dateStr
    );
    
    if (existingRecord) {
      setFormData({
        checkIn: existingRecord.checkIn,
        checkOut: existingRecord.checkOut,
        breakTime: String(existingRecord.breakTime),
        status: existingRecord.status,
        note: existingRecord.note,
      });
    } else {
      setFormData({
        checkIn: '09:00',
        checkOut: '18:00',
        breakTime: '60',
        status: 'present',
        note: '',
      });
    }
    
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    const existingRecord = attendanceRecords.find(
      r => r.employeeId === selectedEmployee && r.date === selectedDate
    );

    if (existingRecord) {
      onUpdateAttendance(existingRecord.id, {
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        breakTime: Number(formData.breakTime),
        status: formData.status,
        note: formData.note,
      });
    } else {
      onAddAttendance({
        employeeId: selectedEmployee,
        date: selectedDate,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        breakTime: Number(formData.breakTime),
        status: formData.status,
        note: formData.note,
      });
    }

    setIsDialogOpen(false);
  };

  const getRecordForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return attendanceRecords.find(
      r => r.employeeId === selectedEmployee && r.date === dateStr
    );
  };

  const getStatusColor = (status: AttendanceRecord['status']) => {
    const colors = {
      present: 'bg-green-100 text-green-800',
      late: 'bg-yellow-100 text-yellow-800',
      absent: 'bg-red-100 text-red-800',
      holiday: 'bg-blue-100 text-blue-800',
    };
    return colors[status];
  };

  const weekDays = ['日', '月', '火', '水', '木', '金', '土'];
  const calendarDays = [];

  for (let i = 0; i < startDayOfWeek; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const selectedEmp = employees.find(e => e.id === selectedEmployee);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button onClick={prevMonth} variant="outline" size="sm">
            <ChevronLeft className="size-4" />
          </Button>
          <h2 className="text-xl">
            {year}年 {month + 1}月
          </h2>
          <Button onClick={nextMonth} variant="outline" size="sm">
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Label>従業員:</Label>
          <select
            value={selectedEmployee}
            onChange={(e) => onSelectEmployee(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({emp.department})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, index) => (
          <div
            key={day}
            className={`text-center py-2 text-sm ${
              index === 0 ? 'text-red-600' : index === 6 ? 'text-blue-600' : 'text-gray-700'
            }`}
          >
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const record = getRecordForDate(day);
          const isWeekend = index % 7 === 0 || index % 7 === 6;

          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              className={`aspect-square border rounded-lg p-2 hover:bg-gray-50 transition-colors ${
                isWeekend ? 'bg-gray-50' : ''
              }`}
            >
              <div className="text-sm mb-1">{day}</div>
              {record && (
                <div className="space-y-1">
                  <div className={`text-xs px-1 py-0.5 rounded ${getStatusColor(record.status)}`}>
                    {record.status === 'present' && '出勤'}
                    {record.status === 'late' && '遅刻'}
                    {record.status === 'absent' && '欠勤'}
                    {record.status === 'holiday' && '休暇'}
                  </div>
                  {record.checkIn && record.checkOut && (
                    <div className="text-xs text-gray-600">
                      {record.checkIn}-{record.checkOut}
                    </div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              勤怠記録 - {selectedEmp?.name} ({selectedDate})
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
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
              保存
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
