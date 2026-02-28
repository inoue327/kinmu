import { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Download, Palette, FileSpreadsheet, Upload } from 'lucide-react';
import { Button } from './ui/button';
import { MonthlyShiftTable } from './MonthlyShiftTable';
import { ShiftLegend } from './ShiftLegend';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';

export interface Employee {
  id: string;
  name: string;
  department: string;
}

export interface ShiftType {
  id: string;
  name: string;
  shortName: string;
  startTime: string;
  endTime: string;
  color: string;
}

export interface ShiftRecord {
  id: string;
  employeeId: string;
  date: string;
  shiftTypeId: string;
  isRequest: boolean; // 希望シフトかどうか
  note: string;
}

export const SHIFT_TYPES: ShiftType[] = [
  { id: 'early', name: '早番', shortName: '早', startTime: '08:00', endTime: '17:00', color: 'bg-blue-100 text-blue-800 border-blue-300' },
  { id: 'day', name: '日勤', shortName: '日', startTime: '09:00', endTime: '18:00', color: 'bg-green-100 text-green-800 border-green-300' },
  { id: 'late', name: '遅番', shortName: '遅', startTime: '13:00', endTime: '22:00', color: 'bg-orange-100 text-orange-800 border-orange-300' },
  { id: 'night', name: '夜勤', shortName: '夜', startTime: '22:00', endTime: '08:00', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  { id: 'off', name: '休み', shortName: '休', startTime: '', endTime: '', color: 'bg-gray-100 text-gray-800 border-gray-300' },
  { id: 'requestOff', name: '希望休', shortName: '希', startTime: '', endTime: '', color: 'bg-pink-100 text-pink-800 border-pink-300' },
];

export function ShiftManager() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showLegend, setShowLegend] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [employees, setEmployees] = useState<Employee[]>([
    { id: '1', name: '山田太郎', department: '営業部' },
    { id: '2', name: '佐藤花子', department: '営業部' },
    { id: '3', name: '鈴木一郎', department: '営業部' },
    { id: '4', name: '田中美咲', department: '営業部' },
    { id: '5', name: '高橋健太', department: '営業部' },
    { id: '6', name: '伊藤優子', department: '営業部' },
    { id: '7', name: '渡辺太一', department: '営業部' },
    { id: '8', name: '中村さくら', department: '営業部' },
  ]);

  const [shiftRecords, setShiftRecords] = useState<ShiftRecord[]>([
    // サンプルデータ
    { id: '1', employeeId: '1', date: '2026-02-25', shiftTypeId: 'day', isRequest: true, note: '' },
    { id: '2', employeeId: '2', date: '2026-02-25', shiftTypeId: 'early', isRequest: true, note: '' },
    { id: '3', employeeId: '3', date: '2026-02-25', shiftTypeId: 'late', isRequest: true, note: '' },
    { id: '4', employeeId: '4', date: '2026-02-25', shiftTypeId: 'off', isRequest: true, note: '' },
    { id: '5', employeeId: '1', date: '2026-02-26', shiftTypeId: 'early', isRequest: true, note: '' },
    { id: '6', employeeId: '2', date: '2026-02-26', shiftTypeId: 'day', isRequest: true, note: '' },
  ]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleUpdateShift = (employeeId: string, date: string, shiftTypeId: string, note: string) => {
    const existingRecord = shiftRecords.find(
      r => r.employeeId === employeeId && r.date === date
    );

    if (existingRecord) {
      setShiftRecords(
        shiftRecords.map(record =>
          record.id === existingRecord.id
            ? { ...record, shiftTypeId, note }
            : record
        )
      );
    } else {
      const newRecord: ShiftRecord = {
        id: Date.now().toString(),
        employeeId,
        date,
        shiftTypeId,
        isRequest: true,
        note,
      };
      setShiftRecords([...shiftRecords, newRecord]);
    }
  };

  const handleDeleteShift = (employeeId: string, date: string) => {
    setShiftRecords(
      shiftRecords.filter(r => !(r.employeeId === employeeId && r.date === date))
    );
  };

  const handleExportCSV = () => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const headers = ['従業員名', '部署', ...Array.from({ length: daysInMonth }, (_, i) => `${i + 1}日`)];
    
    const rows = employees.map(employee => {
      const rowData = [employee.name, employee.department];
      
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const record = shiftRecords.find(r => r.employeeId === employee.id && r.date === dateStr);
        
        if (record) {
          const shiftType = SHIFT_TYPES.find(s => s.id === record.shiftTypeId);
          rowData.push(shiftType?.name || '');
        } else {
          rowData.push('');
        }
      }
      
      return rowData;
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `シフト表_${year}年${month + 1}月.csv`;
    link.click();
  };

  const handleExportExcel = async () => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // ワークブックとワークシートを作成
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(`${month + 1}月シフト表`);

    // 曜日を取得する関数
    const getDayOfWeek = (day: number) => {
      const date = new Date(year, month, day);
      return date.getDay();
    };

    const getDayLabel = (day: number) => {
      const labels = ['日', '月', '火', '水', '木', '金', '土'];
      return labels[getDayOfWeek(day)];
    };

    // ヘッダー行を追加（日付と曜日を2行で）
    const headerRow1 = worksheet.addRow(['従業員名', '部署', ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]);
    const headerRow2 = worksheet.addRow(['', '', ...Array.from({ length: daysInMonth }, (_, i) => getDayLabel(i + 1))]);

    // ヘッダーのスタイル設定
    headerRow1.eachCell((cell, colNumber) => {
      cell.font = { bold: true };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF3F4F6' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };

      // 土日の背景色
      if (colNumber > 2) {
        const dayOfWeek = getDayOfWeek(colNumber - 2);
        if (dayOfWeek === 0) { // 日曜日
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFEF2F2' }
          };
          cell.font = { bold: true, color: { argb: 'FFDC2626' } };
        } else if (dayOfWeek === 6) { // 土曜日
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFEFF6FF' }
          };
          cell.font = { bold: true, color: { argb: 'FF2563EB' } };
        }
      }
    });

    headerRow2.eachCell((cell, colNumber) => {
      cell.font = { bold: true, size: 9 };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF3F4F6' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };

      // 土日の背景色
      if (colNumber > 2) {
        const dayOfWeek = getDayOfWeek(colNumber - 2);
        if (dayOfWeek === 0) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFEF2F2' }
          };
          cell.font = { bold: true, size: 9, color: { argb: 'FFDC2626' } };
        } else if (dayOfWeek === 6) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFEFF6FF' }
          };
          cell.font = { bold: true, size: 9, color: { argb: 'FF2563EB' } };
        }
      }
    });

    // シフトタイプの色マッピング
    const getShiftColor = (shiftTypeId: string) => {
      switch (shiftTypeId) {
        case 'early': return { bg: 'FFDBEAFE', fg: '1E3A8A' }; // 青
        case 'day': return { bg: 'FFD1FAE5', fg: '065F46' }; // 緑
        case 'late': return { bg: 'FFFED7AA', fg: '9A3412' }; // オレンジ
        case 'night': return { bg: 'FFE9D5FF', fg: '581C87' }; // 紫
        case 'off': return { bg: 'FFF3F4F6', fg: '374151' }; // グレー
        case 'requestOff': return { bg: 'FFFCE7F3', fg: '9F1239' }; // ピンク
        default: return { bg: 'FFFFFFFF', fg: '000000' };
      }
    };

    // シフト選択肢のリストを作成（ドロップダウン用）
    const shiftOptions = SHIFT_TYPES.map(type => type.shortName).join(',');

    // 各従業員の行を追加
    const startRowNumber = 3; // データ開始行（ヘッダー2行の次）
    employees.forEach((employee, index) => {
      const rowData = [employee.name, employee.department];
      
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const record = shiftRecords.find(r => r.employeeId === employee.id && r.date === dateStr);
        
        if (record) {
          const shiftType = SHIFT_TYPES.find(s => s.id === record.shiftTypeId);
          rowData.push(shiftType?.shortName || '');
        } else {
          rowData.push('');
        }
      }
      
      const row = worksheet.addRow(rowData);
      const rowNumber = startRowNumber + index;
      
      // 各セルのスタイル設定
      row.eachCell((cell, colNumber) => {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };

        // 従業員名と部署のセル
        if (colNumber <= 2) {
          cell.alignment = { vertical: 'middle', horizontal: colNumber === 1 ? 'left' : 'center' };
        } else {
          // シフトセル - ドロップダウンリストを追加
          const columnLetter = String.fromCharCode(64 + colNumber);
          cell.dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [`"${shiftOptions}"`],
            showErrorMessage: true,
            errorStyle: 'error',
            errorTitle: '無効な入力',
            error: 'リストから選択してください'
          };

          const day = colNumber - 2;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const record = shiftRecords.find(r => r.employeeId === employee.id && r.date === dateStr);
          
          if (record) {
            const colors = getShiftColor(record.shiftTypeId);
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: colors.bg }
            };
            cell.font = { 
              bold: true, 
              color: { argb: colors.fg }
            };
          } else {
            // 土日の背景色（シフトがない場合）
            const dayOfWeek = getDayOfWeek(day);
            if (dayOfWeek === 0 || dayOfWeek === 6) {
              cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFF9FAFB' }
              };
            }
          }
        }
      });
    });

    // 列幅を設定
    worksheet.getColumn(1).width = 15; // 従業員名
    worksheet.getColumn(2).width = 12; // 部署
    for (let i = 3; i <= daysInMonth + 2; i++) {
      worksheet.getColumn(i).width = 6; // 日付列（ドロップダウン表示のため少し広めに）
    }

    // 行の高さを設定
    worksheet.getRow(1).height = 20;
    worksheet.getRow(2).height = 15;

    // シフト凡例シートを追加
    const legendSheet = workbook.addWorksheet('シフト凡例');
    legendSheet.addRow(['シフト種類', '略称', '時間']);
    SHIFT_TYPES.forEach(type => {
      const row = legendSheet.addRow([
        type.name,
        type.shortName,
        type.startTime ? `${type.startTime} - ${type.endTime}` : '-'
      ]);
      
      // 凡例の色付け
      const colors = getShiftColor(type.id);
      row.getCell(2).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: colors.bg }
      };
      row.getCell(2).font = {
        bold: true,
        color: { argb: colors.fg }
      };
      row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' };
    });
    
    legendSheet.getColumn(1).width = 12;
    legendSheet.getColumn(2).width = 8;
    legendSheet.getColumn(3).width = 20;

    // ファイルをダウンロード
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `シフト表_${year}年${month + 1}月.xlsx`;
    link.click();
  };

  const handleImportExcel = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(buffer);
      
      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        alert('ワークシートが見つかりません');
        return;
      }

      const importedEmployees: Employee[] = [];
      const importedRecords: ShiftRecord[] = [];
      
      // シフトの短縮名からIDへのマッピング
      const shortNameToId: { [key: string]: string } = {};
      SHIFT_TYPES.forEach(type => {
        shortNameToId[type.shortName] = type.id;
        shortNameToId[type.name] = type.id;
      });

      // 3行目から従業員データを読み取る（1行目=日付、2行目=曜日、3行目以降=従業員データ）
      let employeeIdCounter = 1;
      
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber <= 2) return; // ヘッダー行をスキップ
        
        const employeeName = row.getCell(1).value?.toString().trim();
        const department = row.getCell(2).value?.toString().trim();
        
        if (!employeeName) return;

        const employeeId = employeeIdCounter.toString();
        employeeIdCounter++;

        importedEmployees.push({
          id: employeeId,
          name: employeeName,
          department: department || '未設定',
        });

        // シフトデータを読み取る（3列目以降が日付）
        for (let colNumber = 3; colNumber <= row.cellCount; colNumber++) {
          const cellValue = row.getCell(colNumber).value?.toString().trim();
          if (!cellValue) continue;

          const day = colNumber - 2;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          
          // シフトタイプを特定
          const shiftTypeId = shortNameToId[cellValue];
          if (shiftTypeId) {
            importedRecords.push({
              id: `${Date.now()}-${employeeId}-${day}`,
              employeeId,
              date: dateStr,
              shiftTypeId,
              isRequest: true,
              note: '',
            });
          }
        }
      });

      if (importedEmployees.length === 0) {
        alert('従業員データが見つかりません');
        return;
      }

      setEmployees(importedEmployees);
      setShiftRecords(importedRecords);
      alert(`${importedEmployees.length}名の従業員データと${importedRecords.length}件のシフトデータを読み込みました`);
      
    } catch (error) {
      console.error('Excel読み込みエラー:', error);
      alert('Excelファイルの読み込みに失敗しました');
    }

    // ファイル入力をリセット
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* ヘッダー */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-2xl mb-4">希望シフト表</h1>
        
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-4">
            <Button onClick={prevMonth} variant="outline" size="sm">
              <ChevronLeft className="size-4" />
            </Button>
            <h2 className="text-xl min-w-[140px] text-center">
              {year}年 {month + 1}月
            </h2>
            <Button onClick={nextMonth} variant="outline" size="sm">
              <ChevronRight className="size-4" />
            </Button>
          </div>

          <div className="flex-1" />

          <Button
            onClick={() => setShowLegend(!showLegend)}
            variant="outline"
            className="gap-2"
          >
            <Palette className="size-4" />
            {showLegend ? '凡例を非表示' : '凡例を表示'}
          </Button>

          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
            className="gap-2"
          >
            <Upload className="size-4" />
            Excelインポート
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImportExcel}
            className="hidden"
          />

          <Button
            onClick={handleExportExcel}
            variant="outline"
            className="gap-2"
          >
            <FileSpreadsheet className="size-4" />
            Excelエクスポート
          </Button>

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

      {/* 凡例 */}
      {showLegend && (
        <div className="bg-white border-b border-gray-200 px-6 py-3">
          <ShiftLegend shiftTypes={SHIFT_TYPES} />
        </div>
      )}

      {/* メインコンテンツ */}
      <div className="flex-1 overflow-auto p-6">
        <MonthlyShiftTable
          employees={employees}
          shiftRecords={shiftRecords}
          shiftTypes={SHIFT_TYPES}
          currentDate={currentDate}
          onUpdateShift={handleUpdateShift}
          onDeleteShift={handleDeleteShift}
        />
      </div>
    </div>
  );
}