import React, { useState } from 'react';
import { LineageRow } from '../types';

interface LineageTableProps {
  data: LineageRow[];
}

export const LineageTable: React.FC<LineageTableProps> = ({ data }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyForExcel = async () => {
    if (data.length === 0) return;

    // Excel handles Tab-Separated Values (TSV) best when pasting directly into cells.
    const headers = [
      "Target Column",
      "Source DB",
      "Source Schema",
      "Source Table",
      "Alias",
      "Source Column",
      "Default / Logic",
      "Filter Criteria",
      "Join Condition"
    ];

    const rows = data.map(row => {
      // Helper to sanitize cell data: remove tabs and newlines to prevent structure breakage
      const sanitize = (val: string | undefined | null) => 
        (val || '').toString().replace(/\t/g, ' ').replace(/[\r\n]+/g, ' ').trim();

      return [
        sanitize(row.targetColumn),
        sanitize(row.sourceDatabase),
        sanitize(row.sourceSchema),
        sanitize(row.sourceTable),
        sanitize(row.sourceTableAlias),
        sanitize(row.sourceColumn),
        sanitize(row.defaultValue),
        sanitize(row.filterCriteria),
        sanitize(row.joinCondition)
      ].join('\t');
    });

    const tsvContent = [headers.join('\t'), ...rows].join('\n');

    try {
      await navigator.clipboard.writeText(tsvContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      // Fallback for older browsers or restricted contexts if needed
      alert('Failed to copy to clipboard automatically. Please manually select the table content.');
    }
  };

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 border-2 border-dashed border-slate-200 rounded-lg">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-center font-medium">No data generated yet.</p>
        <p className="text-center text-sm mt-1">Run the analysis to see the lineage table.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
          Generated Lineage Map
        </h2>
        
        <div className="flex items-center space-x-3">
          <span className="text-xs font-medium px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
            {data.length} Columns Found
          </span>
          
          <button
            onClick={handleCopyForExcel}
            className={`
              flex items-center space-x-1 px-3 py-1.5 rounded text-xs font-medium transition-all shadow-sm border
              ${copied 
                ? 'bg-green-50 text-green-700 border-green-200 ring-1 ring-green-500' 
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100'
              }
            `}
            title="Copy table content to clipboard (Tab-Separated for Excel)"
          >
            {copied ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Copied!</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                </svg>
                <span>Copy for Excel</span>
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className="flex-grow overflow-auto custom-scrollbar rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap bg-slate-50 border-b border-slate-200">Target Column</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap bg-slate-50 border-b border-slate-200">Source DB</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap bg-slate-50 border-b border-slate-200">Source Schema</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap bg-slate-50 border-b border-slate-200">Source Table</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap bg-slate-50 border-b border-slate-200">Alias</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap bg-slate-50 border-b border-slate-200">Source Column</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50 border-b border-slate-200 min-w-[150px]">Default / Logic</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50 border-b border-slate-200 min-w-[200px]">Filter Criteria</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50 border-b border-slate-200 min-w-[200px]">Join Condition</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200 text-xs text-slate-700">
            {data.map((row, idx) => (
              <tr key={`${row.targetColumn}-${idx}`} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-indigo-700 whitespace-nowrap select-all">{row.targetColumn}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-500">{row.sourceDatabase}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-500">{row.sourceSchema}</td>
                <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                   {row.sourceTable === 'VARIABLE' ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                      VARIABLE
                    </span>
                  ) : row.sourceTable === 'LITERAL' ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                      LITERAL
                    </span>
                  ) : (
                    row.sourceTable
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">{row.sourceTableAlias}</td>
                <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                  {(row.sourceColumn && (row.sourceColumn.startsWith('$') || row.sourceColumn.includes('{'))) ? (
                     <code className="text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded border border-indigo-100">{row.sourceColumn}</code>
                  ) : (
                     row.sourceColumn
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600 font-mono text-[11px] leading-tight">
                  {row.defaultValue ? (
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 block max-w-xs break-words" title={row.defaultValue}>{row.defaultValue}</span>
                  ) : '-'}
                </td>
                <td className="px-4 py-3 text-slate-600 font-mono text-[11px] leading-tight max-w-xs" title={row.filterCriteria}>
                  {row.filterCriteria ? (
                      <div className="line-clamp-3 hover:line-clamp-none cursor-help">{row.filterCriteria}</div>
                  ) : '-'}
                </td>
                <td className="px-4 py-3 text-slate-600 font-mono text-[11px] leading-tight max-w-xs" title={row.joinCondition}>
                  {row.joinCondition ? (
                      <div className="line-clamp-3 hover:line-clamp-none cursor-help">{row.joinCondition}</div>
                  ) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};