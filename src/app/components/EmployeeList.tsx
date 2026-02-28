import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import type { Employee } from './AttendanceManager';

interface EmployeeListProps {
  employees: Employee[];
  onAddEmployee: (employee: Omit<Employee, 'id'>) => void;
  onDeleteEmployee: (id: string) => void;
}

export function EmployeeList({
  employees,
  onAddEmployee,
  onDeleteEmployee,
}: EmployeeListProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    department: '',
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.department) return;
    
    onAddEmployee({
      name: formData.name,
      department: formData.department,
    });

    setFormData({ name: '', department: '' });
    setIsDialogOpen(false);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg">従業員一覧</h2>
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
          <Plus className="size-4" />
          従業員を追加
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {employees.map(employee => (
          <div
            key={employee.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg">{employee.name}</h3>
                <p className="text-sm text-gray-600">{employee.department}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDeleteEmployee(employee.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-500">
              ID: {employee.id}
            </div>
          </div>
        ))}
      </div>

      {employees.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          従業員が登録されていません
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>従業員を追加</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>氏名</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="山田太郎"
              />
            </div>

            <div>
              <Label>部署</Label>
              <Input
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="営業部"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              キャンセル
            </Button>
            <Button onClick={handleSubmit} disabled={!formData.name || !formData.department}>
              追加
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
