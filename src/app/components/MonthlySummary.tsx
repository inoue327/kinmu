import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import type { Employee, AttendanceRecord } from './AttendanceManager';

interface MonthlySummaryProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export function MonthlySummary({
  employees,
  attendanceRecords,
  currentDate,
  onDateChange,
}: MonthlySummaryProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => {
    onDateChange(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    onDateChange(new Date(year, month + 1, 1));
  };

  const calculateEmployeeStats = (employeeId: string) => {
    const monthRecords = attendanceRecords.filter(record => {
      const recordDate = new Date(record.date);
      return (
        record.employeeId === employeeId &&
        recordDate.getFullYear() === year &&
        recordDate.getMonth() === month
      );
    });

    const presentDays = monthRecords.filter(r => r.status === 'present' || r.status === 'late').length;
    const lateDays = monthRecords.filter(r => r.status === 'late').length;
    const absentDays = monthRecords.filter(r => r.status === 'absent').length;
    const holidayDays = monthRecords.filter(r => r.status === 'holiday').length;

    let totalWorkMinutes = 0;
    let overtimeMinutes = 0;

    monthRecords.forEach(record => {
      if (record.status === 'present' || record.status === 'late') {
        const workMinutes = calculateWorkMinutes(
          record.checkIn,
          record.checkOut,
          record.breakTime
        );
        totalWorkMinutes += workMinutes;
        
        // 8時間（480分）を超える分を残業とする
        const dailyOvertime = Math.max(0, workMinutes - 480);
        overtimeMinutes += dailyOvertime;
      }
    });

    const totalWorkHours = (totalWorkMinutes / 60).toFixed(2);
    const overtimeHours = (overtimeMinutes / 60).toFixed(2);

    return {
      presentDays,
      lateDays,
      absentDays,
      holidayDays,
      totalWorkHours,
      overtimeHours,
    };
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button onClick={prevMonth} variant="outline" size="sm">
            <ChevronLeft className="size-4" />
          </Button>
          <h2 className="text-xl">
            {year}年 {month + 1}月 勤怠集計
          </h2>
          <Button onClick={nextMonth} variant="outline" size="sm">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-sm">従業員名</th>
              <th className="px-4 py-3 text-left text-sm">部署</th>
              <th className="px-4 py-3 text-center text-sm">出勤日数</th>
              <th className="px-4 py-3 text-center text-sm">遅刻回数</th>
              <th className="px-4 py-3 text-center text-sm">欠勤日数</th>
              <th className="px-4 py-3 text-center text-sm">休暇日数</th>
              <th className="px-4 py-3 text-right text-sm">総勤務時間</th>
              <th className="px-4 py-3 text-right text-sm">残業時間</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {employees.map(employee => {
              const stats = calculateEmployeeStats(employee.id);
              
              return (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{employee.name}</td>
                  <td className="px-4 py-3 text-sm">{employee.department}</td>
                  <td className="px-4 py-3 text-center text-sm">{stats.presentDays}日</td>
                  <td className="px-4 py-3 text-center text-sm">
                    <span className={stats.lateDays > 0 ? 'text-yellow-600' : ''}>
                      {stats.lateDays}回
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-sm">
                    <span className={stats.absentDays > 0 ? 'text-red-600' : ''}>
                      {stats.absentDays}日
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-sm">{stats.holidayDays}日</td>
                  <td className="px-4 py-3 text-right text-sm">{stats.totalWorkHours}時間</td>
                  <td className="px-4 py-3 text-right text-sm">
                    <span className={Number(stats.overtimeHours) > 0 ? 'text-blue-600' : ''}>
                      {stats.overtimeHours}時間
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {employees.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          従業員が登録されていません
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-sm mb-2 text-blue-900">集計情報</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-600">総従業員数</div>
            <div className="text-xl text-blue-900">{employees.length}名</div>
          </div>
          <div>
            <div className="text-gray-600">総勤務時間</div>
            <div className="text-xl text-blue-900">
              {employees
                .reduce((sum, emp) => {
                  const stats = calculateEmployeeStats(emp.id);
                  return sum + Number(stats.totalWorkHours);
                }, 0)
                .toFixed(2)}時間
            </div>
          </div>
          <div>
            <div className="text-gray-600">総残業時間</div>
            <div className="text-xl text-blue-900">
              {employees
                .reduce((sum, emp) => {
                  const stats = calculateEmployeeStats(emp.id);
                  return sum + Number(stats.overtimeHours);
                }, 0)
                .toFixed(2)}時間
            </div>
          </div>
          <div>
            <div className="text-gray-600">総欠勤日数</div>
            <div className="text-xl text-blue-900">
              {employees.reduce((sum, emp) => {
                const stats = calculateEmployeeStats(emp.id);
                return sum + stats.absentDays;
              }, 0)}日
            </div>
          </div>
        </div>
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
