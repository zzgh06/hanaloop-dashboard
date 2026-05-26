'use client';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export default function Select({
  options,
  value,
  onChange,
  label,
  error,
  placeholder,
  disabled,
  className = '',
  id,
}: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-gray-300">
          {label}
        </label>
      )}
      <select
        id={selectId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`
          w-full rounded-md px-3 py-2 text-sm text-white
          bg-[#1e2433] border border-[#252d3d]
          focus:outline-none focus:border-[#22c55e] focus:ring-1 focus:ring-[#22c55e]
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? 'border-[#ef4444]' : ''}
          ${className}
        `}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#161b27]">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-[#ef4444]">{error}</p>}
    </div>
  );
}
