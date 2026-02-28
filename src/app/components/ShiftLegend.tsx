import type { ShiftType } from './ShiftManager';

interface ShiftLegendProps {
  shiftTypes: ShiftType[];
}

export function ShiftLegend({ shiftTypes }: ShiftLegendProps) {
  return (
    <div>
      <div className="text-sm mb-2 text-gray-600">シフト凡例</div>
      <div className="flex flex-wrap gap-3">
        {shiftTypes.map(shiftType => (
          <div
            key={shiftType.id}
            className={`${shiftType.color} border rounded-lg px-3 py-2 text-sm inline-flex items-center gap-2`}
          >
            <span>{shiftType.shortName}</span>
            <span className="opacity-75">-</span>
            <span>{shiftType.name}</span>
            {shiftType.startTime && (
              <>
                <span className="opacity-75">-</span>
                <span className="text-xs">
                  {shiftType.startTime} - {shiftType.endTime}
                </span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
