import React from 'react';

interface SqlInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

export const SqlInput: React.FC<SqlInputProps> = ({ value, onChange, disabled }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-2">
        <label htmlFor="sql-input" className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
          Source SQL Code
        </label>
        <span className="text-xs text-slate-500">Paste your Snowflake SQL here</span>
      </div>
      <div className="relative flex-grow">
        <textarea
          id="sql-input"
          className="w-full h-96 md:h-full p-4 font-mono text-sm bg-slate-900 text-slate-50 rounded-lg shadow-inner focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none custom-scrollbar border border-slate-700"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="PASTE SQL HERE..."
          spellCheck={false}
        />
      </div>
    </div>
  );
};