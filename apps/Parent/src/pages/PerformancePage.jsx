import React, { useState, useEffect } from 'react';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import ParentService from '../services/ParentService';
import { useParentAuth } from '../contexts/ParentAuthContext';
import { Loader2, TrendingUp, Target, Award, BarChart2 } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    LineChart, Line,
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
    PieChart, Pie, Cell,
    RadialBarChart, RadialBar
} from 'recharts';

// Colors
const COLORS = {
    primary: '#3B82F6', // Blue
    secondary: '#10B981', // Green
    warning: '#F59E0B', // Orange
    danger: '#EF4444', // Red
    purple: '#8B5CF6',
    slate: '#64748B',
    darkBg: '#0F172A',
    grid: '#E2E8F0',
    darkGrid: '#1E293B'
};

const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

// Custom Tooltip
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-[#1E293B] p-3 border border-slate-100 dark:border-slate-700 rounded-lg shadow-xl">
                <p className="font-semibold text-slate-800 dark:text-white text-sm mb-1">{label}</p>
                {payload.map((entry, index) => (
                    <p key={index} className="text-xs font-medium" style={{ color: entry.color }}>
                        {entry.name}: {entry.value}%
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

function PerformancePage() {
    const { selectedChild } = useParentAuth();
    const [loading, setLoading] = useState(true);
    const [comparisonData, setComparisonData] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [strengthsData, setStrengthsData] = useState([]);
    const [goalData, setGoalData] = useState(null);

    useEffect(() => {
        const fetchPerformanceData = async () => {
            if (!selectedChild) {
                setLoading(false);
                return;
            }
            const studentId = selectedChild.studentId;

            try {
                setLoading(true);
                const response = await ParentService.getPerformanceAnalytics(studentId);

                if (response.success && response.analytics) {
                    const { performanceVsClass, performanceTrend, subjectBalance, goalProgress } = response.analytics;

                    // Map Backend Keys to Chart Keys
                    setComparisonData(performanceVsClass.map(i => ({
                        subject: i.subject,
                        student: i.studentScore,
                        classAvg: i.classAverage
                    })) || []);

                    setTrendData(performanceTrend.map(i => ({
                        month: i.label,
                        score: i.percentage
                    })) || []);

                    setStrengthsData(subjectBalance.map(i => ({
                        subject: i.subject,
                        percentage: i.score
                    })) || []);

                    setGoalData(goalProgress || { target: 85, current: 0 });
                }
            } catch (err) {
                console.error("Error fetching performance data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPerformanceData();
    }, [selectedChild]);

    // Debug logging
    useEffect(() => {
        if (!loading) {
            console.log("Performance Data Loaded:", { comparisonData, trendData, strengthsData, goalData });
        }
    }, [loading, comparisonData, trendData, strengthsData, goalData]);

    if (loading) {
        return (
            <PageWithSidebar>
                <div className="flex flex-1 items-center justify-center min-h-[500px]">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                </div>
            </PageWithSidebar>
        );
    }

    const EmptyChartState = ({ message = "No data available" }) => (
        <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
            <BarChart2 className="w-8 h-8 mb-2 opacity-50" />
            <span className="text-sm font-medium">{message}</span>
        </div>
    );

    // Prepare data for Goal Gauge (Radial Bar Sim)
    const goalValue = goalData ? goalData.current : 0;
    const goalTarget = goalData ? goalData.target : 90;
    const radialData = [
        { name: 'Target', value: 100, fill: '#E2E8F0' }, // Track
        { name: 'Current', value: (goalValue / goalTarget) * 100, fill: COLORS.primary }
    ];

    // Safety check for goalValue
    const hasGoalData = goalData && goalData.current !== undefined;

    return (
        <PageWithSidebar>
            <div className="flex flex-1 min-w-0 h-full p-2 sm:p-4 lg:p-6 bg-[#F8FAFC] dark:bg-[#030712]">
                <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto">
                    <DashboardNavbar />

                    {/* Page Header */}
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <BarChart2 className="w-6 h-6 text-blue-600" />
                            Performance Analysis
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400">Visual insights into your child’s academic progress</p>
                    </div>

                    {/* Performance Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* Row 1: Performance vs Class Average (Full Width) */}
                        <div className="lg:col-span-2 bg-white dark:bg-[#0F172A] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    <Award className="w-5 h-5 text-purple-500" />
                                    Performance vs Class Average
                                </h3>
                            </div>
                            <div className="h-[300px] w-full">
                                {comparisonData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        {comparisonData.length <= 4 ? (
                                            // Horizontal Layout (Few data points)
                                            <BarChart layout="vertical" data={comparisonData} barGap={2} barCategoryGap="15%">
                                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={COLORS.grid} className="dark:opacity-10" />
                                                <XAxis type="number" domain={[0, 100]} hide />
                                                <YAxis dataKey="subject" type="category" axisLine={false} tickLine={false} width={100} tick={{ fill: '#64748B', fontSize: 13, fontWeight: 500 }} />
                                                <Tooltip cursor={{ fill: 'transparent' }} content={<CustomTooltip />} />
                                                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                                <Bar dataKey="student" name="Student Score" fill={COLORS.primary} radius={[0, 4, 4, 0]} barSize={32} />
                                                <Bar dataKey="classAvg" name="Class Average" fill={COLORS.slate} radius={[0, 4, 4, 0]} barSize={32} opacity={0.3} />
                                            </BarChart>
                                        ) : (
                                            // Vertical Grouped Layout (Many data points)
                                            <BarChart data={comparisonData} barGap={4} barCategoryGap="20%">
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} className="dark:opacity-10" />
                                                <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} domain={[0, 100]} />
                                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                                                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                                <Bar dataKey="student" name="Student Score" fill={COLORS.primary} radius={[4, 4, 0, 0]} barSize={28} />
                                                <Bar dataKey="classAvg" name="Class Average" fill={COLORS.slate} radius={[4, 4, 0, 0]} barSize={28} opacity={0.3} />
                                            </BarChart>
                                        )}
                                    </ResponsiveContainer>
                                ) : <EmptyChartState />}
                            </div>
                        </div>

                        {/* Row 2, Col 1: Goal Progress */}
                        <div className="bg-white dark:bg-[#0F172A] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center relative">
                            <h3 className="font-bold text-slate-800 dark:text-white w-full text-left flex items-center gap-2 absolute top-6 left-6">
                                <Target className="w-5 h-5 text-red-500" />
                                Goal Progress
                            </h3>
                            {hasGoalData ? (
                                <>
                                    <div className="h-[250px] w-full mt-8 relative flex items-center justify-center">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={[{ value: goalValue }, { value: goalTarget - goalValue }]}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={70}
                                                    outerRadius={90}
                                                    startAngle={180}
                                                    endAngle={0}
                                                    paddingAngle={0}
                                                    dataKey="value"
                                                    stroke="none"
                                                >
                                                    <Cell fill={goalValue >= goalTarget ? COLORS.secondary : COLORS.primary} cornerRadius={10} />
                                                    <Cell fill="#F1F5F9" />
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
                                            <span className="text-4xl font-bold text-slate-800 dark:text-white">{goalValue}%</span>
                                            <span className="text-sm text-slate-500">Target: {goalTarget}%</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-center text-slate-500 px-4">
                                        {goalValue >= 90 ? "Excellent! You're above the target." : "Keep pushing! You're close to the goal."}
                                    </p>
                                </>
                            ) : <div className="mt-20"><EmptyChartState /></div>}
                        </div>

                        {/* Row 2, Col 2: Score Distribution */}
                        <div className="bg-white dark:bg-[#0F172A] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                            <h3 className="font-bold text-slate-800 dark:text-white mb-6">Score Distribution</h3>
                            <div className="h-[300px] w-full">
                                {strengthsData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={strengthsData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="percentage"
                                            >
                                                {strengthsData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="none" />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend layout="vertical" verticalAlign="middle" align="right" iconType="circle" />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : <EmptyChartState />}
                            </div>
                        </div>

                    </div>


                </div>
            </div>
        </PageWithSidebar>
    );
}

export default PerformancePage;
