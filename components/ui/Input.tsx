'use client';

import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-300">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`
          w-full rounded-md px-3 py-2 text-sm text-white
          bg-[#1e2433] border border-[#252d3d]
          placeholder:text-gray-500
          focus:outline-none focus:border-[#22c55e] focus:ring-1 focus:ring-[#22c55e]
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]' : ''}
          ${className}
        `}
        {...props}
      />
      {error && <p className="text-xs text-[#ef4444]">{error}</p>}
    </div>
  );
}
