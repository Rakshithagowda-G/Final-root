import React, { useState, useEffect } from "react";
import { useDarkMode } from "@/contexts/DarkModeContext";
import { FileText, CheckCircle, Loader2, AlertCircle, Trophy } from "lucide-react";
import { getGradeBook } from "@/lib/api";

export const GradeBook = ({ data }) => {
    const { darkMode } = useDarkMode();
    const [grades, setGrades] = useState([]);
    const [testName, setTestName] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (data) {
            // New format from Home Overview (Subject-wise)
            if (data.subjects) {
                setGrades(data.subjects);
                setTestName(data.testName);
            }
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                const searchParams = new URLSearchParams(window.location.search);
                const studentId = searchParams.get('studentId') || 'STU001';
                const response = await getGradeBook(studentId);
                // Legacy response adaptation
                if (response?.subjects) {
                    setGrades(response.subjects.map(s => ({
                        subject: s.subject,
                        marksObtained: s.marks || 0,
                        totalMarks: s.maxMarks || 100,
                        percentage: s.maxMarks ? Math.round((s.marks / s.maxMarks) * 100) : 0,
                        grade: 'N/A', // Legacy didn't return grade letter per subject
                        status: (s.marks >= (s.minMarks || 35)) ? 'PASS' : 'FAIL'
                    })));
                    setTestName(response.testName);
                }
            } catch (error) {
                console.error("Error fetching gradebook:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [data]);

    return (
        <div
            className={`rounded-[20px] p-6 w-full h-full flex flex-col ${darkMode ? 'bg-[#111c44] text-white' : 'bg-white text-slate-900'} shadow-sm`}
        >
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-50 rounded-lg">
                    <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold">{testName || 'Grade Book'}</h3>
            </div>

            <div className="flex-1 overflow-x-auto scrollbar-hide">
                {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-12">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                        <p className={darkMode ? "text-gray-400" : "text-gray-500"}>Loading grades...</p>
                    </div>
                ) : grades.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                        <AlertCircle className="w-10 h-10 text-gray-400 mb-4" />
                        <p className={darkMode ? "text-gray-400" : "text-gray-500"}>No grade data available</p>
                    </div>
                ) : (
                    <table className="w-full min-w-[700px]">
                        <thead>
                            <tr className={`text-xs uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'} border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                                <th className="pb-4 text-left font-bold pl-2">Subject</th>
                                <th className="pb-4 text-left font-bold">Marks Obtained</th>
                                <th className="pb-4 text-left font-bold">Total Marks</th>
                                <th className="pb-4 text-left font-bold w-1/4">Percentage</th>
                                <th className="pb-4 text-left font-bold">Grade</th>
                                <th className="pb-4 text-right font-bold pr-2">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {grades.map((grade, index) => {
                                const isPass = grade.status === 'PASS';

                                // Color logic for Grade Badge
                                let gradeColor = 'bg-gray-100 text-gray-600';
                                if (grade.grade?.startsWith('A')) gradeColor = 'bg-green-100 text-green-600';
                                else if (grade.grade?.startsWith('B')) gradeColor = 'bg-blue-100 text-blue-600';
                                else if (grade.grade?.startsWith('C')) gradeColor = 'bg-yellow-100 text-yellow-600';
                                else if (grade.grade === 'F') gradeColor = 'bg-red-50 text-red-400';

                                return (
                                    <tr key={index} className={`group ${index !== grades.length - 1 ? 'border-b' : ''} ${darkMode ? 'border-gray-800' : 'border-gray-50'}`}>
                                        <td className="py-5 pl-2 font-bold text-base">{grade.subject}</td>
                                        <td className="py-5 font-semibold text-base">{grade.marksObtained}</td>
                                        <td className={`py-5 text-base ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{grade.totalMarks}</td>
                                        <td className="py-5 pr-8">
                                            <div className="flex items-center gap-3">
                                                <div className={`flex-1 h-1.5 ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                                                    <div
                                                        className={`h-full rounded-full ${grade.percentage >= 80 ? 'bg-blue-500' : grade.percentage >= 60 ? 'bg-blue-400' : grade.percentage >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                                        style={{ width: `${grade.percentage}%` }}
                                                    />
                                                </div>
                                                <span className="font-bold text-sm min-w-[3rem]">{grade.percentage}%</span>
                                            </div>
                                        </td>
                                        <td className="py-5">
                                            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold ${gradeColor}`}>
                                                {grade.grade}
                                            </span>
                                        </td>
                                        <td className="py-5 text-right pr-2">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${isPass
                                                ? 'bg-green-100 text-green-600'
                                                : 'bg-red-100 text-red-600'
                                                }`}>
                                                {grade.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};
