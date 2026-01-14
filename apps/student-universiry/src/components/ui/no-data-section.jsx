import React from 'react';
import { Info } from 'lucide-react';
import { useDarkMode } from '@/contexts/DarkModeContext';

export const NoDataSection = ({ title }) => {
    const { darkMode } = useDarkMode();

    return (
        <div className={`w-full h-full min-h-[250px] rounded-[20px] p-6 flex flex-col ${darkMode ? 'bg-[#111c44] text-white' : 'bg-white text-slate-900'} shadow-sm`}>
            <h3 className="text-xl font-bold mb-4">{title}</h3>
            <div className={`flex-1 flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed ${darkMode ? 'border-gray-800 bg-gray-900/20' : 'border-slate-100 bg-slate-50/50'}`}>
                <Info className={`w-10 h-10 mb-3 ${darkMode ? 'text-gray-700' : 'text-slate-300'}`} />
                <p className={`text-base font-medium text-center ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>
                    No data available yet. Please check back later.
                </p>
            </div>
        </div>
    );
};
