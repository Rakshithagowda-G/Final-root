import React, { useState, useEffect } from 'react';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import { getLatestStudentResult, getAllStudentResults } from '../lib/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Download, Search, FileText, Trophy, AlertCircle, Loader2, TrendingUp, Calendar, CheckCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ResultPage = () => {
    const { darkMode } = useDarkMode();
    const [latestResult, setLatestResult] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('dashboard'); // 'dashboard' or 'history'

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        setLoading(true);
        try {
            const latest = await getLatestStudentResult();
            if (latest.success) setLatestResult(latest.data);

            const all = await getAllStudentResults();
            if (all.success) setHistory(all.data);
        } catch (error) {
            console.error("Failed to fetch results", error);
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = () => {
        if (!latestResult) return;

        const doc = new jsPDF();

        // Title
        doc.setFontSize(22);
        doc.setTextColor(40, 40, 40);
        doc.text("Student Result Report", 14, 20);

        // Meta Info
        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text(`Exam Title: ${latestResult.unitTestName}`, 14, 30);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 36);
        doc.text(`Overall Percentage: ${latestResult.overall.percentage.toFixed(2)}%`, 14, 42);
        doc.text(`Status: ${latestResult.overall.result}`, 14, 48);

        // Table
        const tableColumn = ["Subject", "Marks Obtained", "Total Marks", "Percentage", "Grade", "Status"];
        const tableRows = [];

        latestResult.subjects.forEach(subject => {
            const subjectData = [
                subject.subject,
                subject.marksObtained,
                subject.totalMarks,
                `${subject.percentage.toFixed(1)}%`,
                subject.grade,
                subject.status
            ];
            tableRows.push(subjectData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 55,
            theme: 'grid',
            headStyles: { fillColor: [66, 133, 244] }
        });

        doc.save(`result_${latestResult.unitTestName.replace(/\s+/g, '_')}.pdf`);
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

    // Top 3 Subjects Logic
    const topSubjects = latestResult
        ? [...latestResult.subjects].sort((a, b) => b.percentage - a.percentage).slice(0, 3)
        : [];

    return (
        <PageWithSidebar>
            <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-slate-950 text-white' : 'bg-gray-50 text-slate-900'}`}>
                <div className={`${darkMode ? 'bg-slate-900 border-b border-slate-800' : 'bg-white border-b border-gray-100'} px-6 py-4`}>
                    <DashboardNavbar />
                </div>

                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto space-y-8">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight">Academic Results</h1>
                                <p className={`mt-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                    Track your performance and download report cards.
                                </p>
                            </div>
                            <div className="flex bg-slate-100 p-1 rounded-xl dark:bg-slate-900">
                                <button
                                    onClick={() => setView('dashboard')}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'dashboard' ? 'bg-white shadow text-slate-900 dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Latest Result
                                </button>
                                <button
                                    onClick={() => setView('history')}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'history' ? 'bg-white shadow text-slate-900 dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Result History
                                </button>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                                <p className="text-slate-400">Fetching academic records...</p>
                            </div>
                        ) : !latestResult && view === 'dashboard' ? (
                            <div className={`text-center py-20 rounded-3xl border-2 border-dashed ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                                <AlertCircle className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                                <h3 className="text-xl font-bold text-slate-500">No Results Available</h3>
                                <p className="text-slate-400">Once your exams are evaluated and published, they will appear here.</p>
                            </div>
                        ) : view === 'dashboard' ? (
                            <div className="space-y-6">
                                {/* Result Overview Card */}
                                <div className={`p-6 md:p-8 rounded-[2rem] shadow-sm border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 pb-8 border-b border-light">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <h2 className="text-2xl font-bold">{latestResult.unitTestName}</h2>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${latestResult.overall.result === 'PASS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {latestResult.overall.result}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-500 flex items-center gap-2">
                                                <Calendar size={14} /> Published on {new Date(latestResult.publishedAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <button
                                            onClick={downloadPDF}
                                            className="px-6 py-3 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-lg"
                                        >
                                            <Download size={18} /> Download Marksheet
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        {/* Donut Chart - Marks Distribution */}
                                        <div className={`p-6 rounded-2xl ${darkMode ? 'bg-slate-950 border border-slate-800' : 'bg-slate-50 border border-slate-100'}`}>
                                            <h3 className="text-sm font-bold uppercase text-slate-400 mb-4 tracking-wider">Marks Distribution</h3>
                                            <div className="h-64">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={latestResult.subjects}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={60}
                                                            outerRadius={80}
                                                            paddingAngle={5}
                                                            dataKey="marksObtained"
                                                            nameKey="subject"
                                                        >
                                                            {latestResult.subjects.map((entry, index) => (
                                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                            ))}
                                                        </Pie>
                                                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>

                                        {/* Main Stats */}
                                        <div className="lg:col-span-2 space-y-6">
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <div className={`p-4 rounded-2xl ${darkMode ? 'bg-slate-800' : 'bg-blue-50 text-blue-700'}`}>
                                                    <p className="text-xs font-bold uppercase opacity-70 mb-1">Total Score</p>
                                                    <p className="text-2xl font-black">{latestResult.overall.totalObtained} <span className="text-sm text-slate-400">/ {latestResult.overall.totalMax}</span></p>
                                                </div>
                                                <div className={`p-4 rounded-2xl ${darkMode ? 'bg-slate-800' : 'bg-purple-50 text-purple-700'}`}>
                                                    <p className="text-xs font-bold uppercase opacity-70 mb-1">Percentage</p>
                                                    <p className="text-2xl font-black">{latestResult.overall.percentage.toFixed(1)}%</p>
                                                </div>
                                                <div className={`p-4 rounded-2xl ${darkMode ? 'bg-slate-800' : 'bg-orange-50 text-orange-700'}`}>
                                                    <p className="text-xs font-bold uppercase opacity-70 mb-1">Grade Awarded</p>
                                                    <p className="text-2xl font-black">{latestResult.overall.grade}</p>
                                                </div>
                                                <div className={`p-4 rounded-2xl ${darkMode ? 'bg-slate-800' : 'bg-emerald-50 text-emerald-700'}`}>
                                                    <p className="text-xs font-bold uppercase opacity-70 mb-1">Subjects Passed</p>
                                                    <p className="text-2xl font-black">{latestResult.subjects.filter(s => s.status === 'PASS').length} <span className="text-sm text-slate-400">/ {latestResult.subjects.length}</span></p>
                                                </div>
                                            </div>

                                            {/* Top Performers */}
                                            <div>
                                                <h3 className="text-sm font-bold uppercase text-slate-400 mb-4 tracking-wider">Top Performance</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    {topSubjects.map((sub, idx) => (
                                                        <div key={idx} className={`p-4 rounded-2xl border flex items-center gap-3 ${darkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-white'}`}>
                                                            <div className={`p-2 rounded-full ${idx === 0 ? 'bg-yellow-100 text-yellow-600' : idx === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-100 text-orange-600'}`}>
                                                                <Trophy size={16} />
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-sm">{sub.subject}</p>
                                                                <p className="text-xs text-slate-500">{sub.marksObtained} Marks ({sub.grade})</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Detailed Table */}
                                    <div className="mt-8 overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-800">
                                        <table className="w-full text-left border-collapse">
                                            <thead className={`text-xs font-bold uppercase tracking-wider ${darkMode ? 'bg-slate-800 text-slate-400' : 'bg-gray-50 text-slate-500'}`}>
                                                <tr>
                                                    <th className="px-6 py-4">Subject</th>
                                                    <th className="px-6 py-4">Marks Obtained</th>
                                                    <th className="px-6 py-4">Total Marks</th>
                                                    <th className="px-6 py-4">Percentage</th>
                                                    <th className="px-6 py-4">Grade</th>
                                                    <th className="px-6 py-4 text-right">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-gray-100'}`}>
                                                {latestResult.subjects.map((subject, idx) => (
                                                    <tr key={idx} className={`${darkMode ? 'hover:bg-slate-800/50' : 'hover:bg-gray-50'} transition-colors`}>
                                                        <td className="px-6 py-4 font-bold">{subject.subject}</td>
                                                        <td className="px-6 py-4 font-semibold">{subject.marksObtained}</td>
                                                        <td className="px-6 py-4 text-slate-500">{subject.totalMarks}</td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${subject.percentage}%` }}></div>
                                                                </div>
                                                                <span className="text-xs font-bold">{subject.percentage.toFixed(0)}%</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${subject.grade.startsWith('A') ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                                {subject.grade}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${subject.status === 'PASS' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                                {subject.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* History View */
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {history.length === 0 ? (
                                    <div className="col-span-full text-center py-20 text-slate-400">
                                        No past records found.
                                    </div>
                                ) : history.map((res, idx) => (
                                    <div key={idx} className={`p-6 rounded-3xl border shadow-sm hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl dark:bg-slate-800 dark:text-blue-400">
                                                <TrendingUp size={24} />
                                            </div>
                                            <span className="text-xs font-bold text-slate-400">{new Date(res.date).getFullYear()}</span>
                                        </div>
                                        <h3 className="text-lg font-bold mb-1">{res.unitTestName}</h3>
                                        <p className="text-slate-500 text-xs font-medium mb-6">Published on {new Date(res.date).toLocaleDateString()}</p>

                                        <div className="flex items-end gap-2 mb-2">
                                            <span className="text-4xl font-black">{res.percentage.toFixed(1)}%</span>
                                            <span className="text-sm font-bold text-slate-400 mb-1">Score</span>
                                        </div>
                                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-800">
                                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${res.percentage}%` }}></div>
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-sm">
                                            <span className="font-bold text-slate-500">Grade Awarded</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{res.grade}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PageWithSidebar>
    );
};

export default ResultPage;
