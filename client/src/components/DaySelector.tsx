import { CAMP_DAYS, dayLabel } from '../lib/constants';

interface DaySelectorProps {
  value: number;
  onChange: (day: number) => void;
  className?: string;
}

export default function DaySelector({ value, onChange, className = '' }: DaySelectorProps) {
  return (
    <div className={className}>
      <label className="block text-sm text-blue-200 mb-2">День табору</label>
      <div className="flex flex-wrap gap-2">
        {CAMP_DAYS.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => onChange(day)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              value === day
                ? 'bg-blue-600 text-white'
                : 'bg-white/10 hover:bg-white/20 text-blue-100'
            }`}
          >
            {dayLabel(day)}
          </button>
        ))}
      </div>
    </div>
  );
}
