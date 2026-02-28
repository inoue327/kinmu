import { useState } from 'react';
import { Calendar, Users, FileText, Download, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { AttendanceCalendar } from './AttendanceCalendar';
import { AttendanceTable } from './AttendanceTable';
import { EmployeeList } from './EmployeeList';
import { MonthlySummary } from './MonthlySummary';

export interface Employee {
  id: string;
  name: string;
  department: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string;
  checkOut: string;
  breakTime: number; // 休憩時間（分）
  status: 'present' | 'late' | 'absent' | 'holiday';
  note: string;
}

export function AttendanceManager() {
  const [activeView, setActiveView] = useState<'calendar' | 'table' | 'employees' | 'summary'>('calendar');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [employees, setEmployees] = useState<Employee[]>([
    { id: '1', name: '山田太郎', department: '営業部' },
    { id: '2', name: '佐藤花子', department: '開発部' },
    { id: '3', name: '鈴木一郎', department: '総務部' },
    { id: '4', name: '田中美咲', department: '営業部' },
    { id: '5', name: '高橋健太', department: '開発部' },
  ]);

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([
    { id: '1', employeeId: '1', date: '2026-02-25', checkIn: '09:00', checkOut: '18:00', breakTime: 60, status: 'present', note: '' },
    { id: '2', employeeId: '2', date: '2026-02-25', checkIn: '09:15', checkOut: '18:30', breakTime: 60, status: 'late', note: '電車遅延' },
    { id: '3', employeeId: '3', date: '2026-02-25', checkIn: '09:00', checkOut: '17:30', breakTime: 60, status: 'present', note: '' },
    { id: '4', employeeId: '1', date: '2026-02-24', checkIn: '09:00', checkOut: '19:30', breakTime: 60, status: 'present', note: '残業' },
    { id: '5', employeeId: '2', date: '2026-02-24', checkIn: '09:00', checkOut: '18:00', breakTime: 60, status: 'present', note: '' },
  ]);

  const [selectedEmployee, setSelectedEmployee] = useState<string>('1');

  const handleAddEmployee = (employee: Omit<Employee, 'id'>) => {
    const newEmployee: Employee = {
      ...employee,
      id: Date.now().toString(),
    };
    setEmployees([...employees, newEmployee]);
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees(employees.filter(emp => emp.id !== id));
    setAttendanceRecords(attendanceRecords.filter(record => record.employeeId !== id));
  };

  const handleAddAttendance = (record: Omit<AttendanceRecord, 'id'>) => {
    const newRecord: AttendanceRecord = {
      ...record,
      id: Date.now().toString(),
    };
    setAttendanceRecords([...attendanceRecords, newRecord]);
  };

  const handleUpdateAttendance = (id: string, updates: Partial<AttendanceRecord>) => {
    setAttendanceRecords(
      attendanceRecords.map(record =>
        record.id === id ? { ...record, ...updates } : record
      )
    );
  };

  const handleDeleteAttendance = (id: string) => {
    setAttendanceRecords(attendanceRecords.filter(record => record.id !== id));
  };

  const handleExportCSV = () => {
    const headers = ['従業員名', '部署', '日付', '出勤時刻', '退勤時刻', '休憩時間(分)', '勤務時間', 'ステータス', '備考'];
    
    const rows = attendanceRecords.map(record => {
      const employee = employees.find(emp => emp.id === record.employeeId);
      const workMinutes = calculateWorkMinutes(record.checkIn, record.checkOut, record.breakTime);
      const workHours = (workMinutes / 60).toFixed(2);
      
      return [
        employee?.name || '',
        employee?.department || '',
        record.date,
        record.checkIn,
        record.checkOut,
        record.breakTime,
        workHours,
        getStatusLabel(record.status),
        record.note,
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `勤怠記録_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* ヘッダー */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-2xl mb-4">勤怠管理表</h1>
        
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex gap-2">
            <Button
              onClick={() => setActiveView('calendar')}
              variant={activeView === 'calendar' ? 'default' : 'outline'}
              className="gap-2"
            >
              <Calendar className="size-4" />
              カレンダー
            </Button>
            <Button
              onClick={() => setActiveView('table')}
              variant={activeView === 'table' ? 'default' : 'outline'}
              className="gap-2"
            >
              <FileText className="size-4" />
              勤怠一覧
            </Button>
            <Button
              onClick={() => setActiveView('employees')}
              variant={activeView === 'employees' ? 'default' : 'outline'}
              className="gap-2"
            >
              <Users className="size-4" />
              従業員管理
            </Button>
            <Button
              onClick={() => setActiveView('summary')}
              variant={activeView === 'summary' ? 'default' : 'outline'}
              className="gap-2"
            >
              <FileText className="size-4" />
              月次集計
            </Button>
          </div>

          <div className="flex-1" />

          <Button
            onClick={handleExportCSV}
            variant="outline"
            className="gap-2"
          >
            <Download className="size-4" />
            CSVエクスポート
          </Button>
        </div>
      </div>

      {/* メインコンテンツ */}
      <div className="flex-1 overflow-auto p-6">
        {activeView === 'calendar' && (
          <AttendanceCalendar
            employees={employees}
            attendanceRecords={attendanceRecords}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
            selectedEmployee={selectedEmployee}
            onSelectEmployee={setSelectedEmployee}
            onAddAttendance={handleAddAttendance}
            onUpdateAttendance={handleUpdateAttendance}
          />
        )}
        
        {activeView === 'table' && (
          <AttendanceTable
            employees={employees}
            attendanceRecords={attendanceRecords}
            onAddAttendance={handleAddAttendance}
            onUpdateAttendance={handleUpdateAttendance}
            onDeleteAttendance={handleDeleteAttendance}
          />
        )}
        
        {activeView === 'employees' && (
          <EmployeeList
            employees={employees}
            onAddEmployee={handleAddEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        )}
        
        {activeView === 'summary' && (
          <MonthlySummary
            employees={employees}
            attendanceRecords={attendanceRecords}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
          />
        )}
      </div>
    </div>
  );
}

function calculateWorkMinutes(checkIn: string, checkOut: string, breakTime: number): number {
  if (!checkIn || !checkOut) return 0;
  
  const [inHour, inMin] = checkIn.split(':').map(Number);
  const [outHour, outMin] = checkOut.split(':').map(Number);
  
  const inMinutes = inHour * 60 + inMin;
  const outMinutes = outHour * 60 + outMin;
  
  return Math.max(0, outMinutes - inMinutes - breakTime);
}

function getStatusLabel(status: AttendanceRecord['status']): string {
  const labels = {
    present: '出勤',
    late: '遅刻',
    absent: '欠勤',
    holiday: '休暇',
  };
  return labels[status];
}
