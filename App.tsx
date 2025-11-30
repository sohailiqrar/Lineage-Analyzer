import React, { useState } from 'react';
import { SqlInput } from './components/SqlInput';
import { LineageTable } from './components/LineageTable';
import { analyzeSqlLineage } from './services/geminiService';
import { LineageRow, AnalysisStatus } from './types';
import { DEFAULT_SQL } from './constants';

const App: React.FC = () => {
  const [sqlCode, setSqlCode] = useState<string>(DEFAULT_SQL);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [data, setData] = useState<LineageRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!sqlCode.trim()) return;

    setStatus(AnalysisStatus.LOADING);
    setError(null);
    setData([]);

    try {
      const result = await analyzeSqlLineage(sqlCode);
      setData(result.lineage);
      setStatus(AnalysisStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setStatus(AnalysisStatus.ERROR);
      setError(err.message || "An unexpected error occurred during analysis.");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="flex-none bg-indigo-600 shadow-md z-20">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            <h1 className="text-xl font-bold text-white tracking-tight">Snowflake <span className="text-indigo-200">Lineage Analyzer</span></h1>
          </div>
          
          <div className="flex items-center space-x-4">
             <div className="hidden md:flex text-indigo-200 text-xs items-center space-x-1">
                <span className="bg-indigo-700 px-2 py-1 rounded">Powered by Gemini 2.5 Flash</span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Panel: Input */}
        <div className="w-full md:w-1/3 flex flex-col border-r border-slate-200 bg-white z-10 shadow-lg md:shadow-none">
          <div className="flex-grow p-4 overflow-hidden">
            <SqlInput 
              value={sqlCode} 
              onChange={setSqlCode} 
              disabled={status === AnalysisStatus.LOADING} 
            />
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex-none">
             {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded border border-red-200">
                  <strong>Error:</strong> {error}
                </div>
             )}
            
            <button
              onClick={handleAnalyze}
              disabled={status === AnalysisStatus.LOADING || !sqlCode.trim()}
              className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-all
                ${status === AnalysisStatus.LOADING 
                  ? 'bg-indigo-400 cursor-wait' 
                  : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                }`}
            >
              {status === AnalysisStatus.LOADING ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing Lineage...
                </>
              ) : (
                'Generate Lineage Report'
              )}
            </button>
          </div>
        </div>

        {/* Right Panel: Output */}
        <div className="w-full md:w-2/3 bg-slate-50 p-4 md:p-6 overflow-hidden flex flex-col">
            <LineageTable data={data} />
        </div>

      </main>
    </div>
  );
};

export default App;