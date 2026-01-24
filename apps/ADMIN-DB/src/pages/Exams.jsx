import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import api from "@/lib/axios";
import { ClipboardList, Plus, Calendar, Clock, BookOpen, Users, Upload, Loader2, Trash2, Pencil } from "lucide-react";

const Exams = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editingExamId, setEditingExamId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        unitTestName: "",
        unitTestOrder: 1,
        description: "",
        startTime: "",
        endTime: "",
        totalMarks: "",
        classId: "",
        subjectId: "",
        teacherId: "",
        questionPaperUrl: "",
        file: null
    });

    useEffect(() => {
        fetchExams();
        fetchInitialData();
    }, []);

    const fetchExams = async () => {
        try {
            setLoading(true);
            const res = await api.get("/admin/exams");
            if (res.data.success) {
                setExams(res.data.data);
            }
        } catch (error) {
            toast.error("Failed to fetch exams");
        } finally {
            setLoading(false);
        }
    };

    const fetchInitialData = async () => {
        try {
            const [classesRes, subjectsRes, teachersRes] = await Promise.all([
                api.get("/admin/classes"),
                api.get("/admin/subjects"),
                api.get("/admin/teachers")
            ]);
            setClasses(classesRes.data.data);
            setSubjects(subjectsRes.data.data);
            setTeachers(teachersRes.data.data);
        } catch (error) {
            console.error("Error fetching initial data", error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, file: e.target.files[0] });
    };

    const handleEdit = (exam) => {
        setEditMode(true);
        setEditingExamId(exam._id);
        setFormData({
            title: exam.title || "",
            unitTestName: exam.unitTestName || "",
            unitTestOrder: exam.unitTestOrder || 1,
            description: exam.description || "",
            startTime: exam.startTime ? new Date(exam.startTime).toISOString().slice(0, 16) : "",
            endTime: exam.endTime ? new Date(exam.endTime).toISOString().slice(0, 16) : "",
            totalMarks: exam.totalMarks || "",
            classId: exam.classId?._id || exam.classId || "",
            subjectId: exam.subjectId?._id || exam.subjectId || "",
            teacherId: exam.teacherId?._id || exam.teacherId || "",
            questionPaperUrl: exam.questionPaperUrl || "",
            file: null
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditMode(false);
        setEditingExamId(null);
        setFormData({
            title: "",
            unitTestName: "",
            unitTestOrder: 1,
            description: "",
            startTime: "",
            endTime: "",
            totalMarks: "",
            classId: "",
            subjectId: "",
            teacherId: "",
            questionPaperUrl: "",
            file: null
        });
    };

    const handleDelete = async (examId) => {
        if (!window.confirm("Are you sure you want to delete this exam?")) return;
        try {
            const res = await api.delete(`/admin/exams/${examId}`);
            if (res.data.success) {
                toast.success("Exam deleted successfully");
                fetchExams();
            }
        } catch (error) {
            toast.error("Failed to delete exam");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.unitTestName || !formData.startTime || !formData.endTime || !formData.classId || !formData.subjectId) {
            toast.error("Please fill all required fields");
            return;
        }

        try {
            setIsSubmitting(true);

            const examData = {
                ...formData,
                totalMarks: Number(formData.totalMarks),
                unitTestOrder: Number(formData.unitTestOrder)
            };
            delete examData.file;
            delete examData.questionPaperUrl;

            const res = editMode
                ? await api.put(`/admin/exams/${editingExamId}`, examData)
                : await api.post("/admin/exams", examData);

            if (res.data.success) {
                toast.success(editMode ? "Exam updated successfully!" : "Exam scheduled successfully! Teacher notified for question paper.");
                fetchExams();
                handleCancelEdit();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save exam");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStatusUpdate = async (examId, status) => {
        try {
            const res = await api.patch(`/admin/exams/${examId}/status`, { status });
            if (res.data.success) {
                toast.success(`Exam ${status === 'SCHEDULED' ? 'Approved' : 'Rejected'}`);
                fetchExams();
            }
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Exam Management</h2>
                    <p className="text-muted-foreground">Schedule and manage time-bound exams.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Schedule Form */}
                <Card className="lg:col-span-1 p-6 h-fit">
                    <div className="flex items-center gap-2 mb-6 text-primary">
                        {editMode ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        <h3 className="font-semibold text-lg">{editMode ? "Update Exam" : "Schedule New Exam"}</h3>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Exam Title *</Label>
                            <Input
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="Final Exam - Mathematics"
                                required
                            />
                        </div>

                        {/* Test Group Field */}
                        <div className="space-y-2">
                            <Label htmlFor="unitTestName">Test Group / Unit Name (New) *</Label>
                            <Input
                                id="unitTestName"
                                name="unitTestName"
                                value={formData.unitTestName}
                                onChange={handleInputChange}
                                placeholder="e.g. Unit Test 1"
                                list="testGroups"
                                required
                            />
                            <datalist id="testGroups">
                                {[...new Set(exams.map(e => e.unitTestName || e.title))].filter(Boolean).map((g, i) => (
                                    <option key={i} value={g} />
                                ))}
                            </datalist>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="unitTestOrder">Group Order</Label>
                            <Input
                                id="unitTestOrder"
                                name="unitTestOrder"
                                type="number"
                                value={formData.unitTestOrder}
                                onChange={handleInputChange}
                                placeholder="1"
                            />
                        </div>


                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="classId">Class *</Label>
                                <select
                                    id="classId"
                                    name="classId"
                                    value={formData.classId}
                                    onChange={handleInputChange}
                                    className="w-full h-10 px-3 py-2 bg-background border border-input rounded-md text-sm ring-offset-background outline-none focus:ring-2 focus:ring-primary/20"
                                    required
                                >
                                    <option value="">Select Class</option>
                                    {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="subjectId">Subject *</Label>
                                <select
                                    id="subjectId"
                                    name="subjectId"
                                    value={formData.subjectId}
                                    onChange={handleInputChange}
                                    className="w-full h-10 px-3 py-2 bg-background border border-input rounded-md text-sm ring-offset-background outline-none focus:ring-2 focus:ring-primary/20"
                                    required
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.filter(s => s.classId?._id === formData.classId || s.classId === formData.classId).map(s => (
                                        <option key={s._id} value={s._id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="teacherId">Assign Teacher (for Evaluation)</Label>
                            <select
                                id="teacherId"
                                name="teacherId"
                                value={formData.teacherId}
                                onChange={handleInputChange}
                                className="w-full h-10 px-3 py-2 bg-background border border-input rounded-md text-sm ring-offset-background outline-none focus:ring-2 focus:ring-primary/20"
                            >
                                <option value="">Select Teacher</option>
                                {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 relative">
                                <Label htmlFor="startTime">Start Time *</Label>
                                <Input
                                    id="startTime"
                                    name="startTime"
                                    type="datetime-local"
                                    className="h-11"
                                    value={formData.startTime}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="space-y-2 relative">
                                <Label htmlFor="endTime">End Time *</Label>
                                <Input
                                    id="endTime"
                                    name="endTime"
                                    type="datetime-local"
                                    className="h-11"
                                    value={formData.endTime}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="totalMarks">Total Marks *</Label>
                            <Input
                                id="totalMarks"
                                name="totalMarks"
                                type="number"
                                value={formData.totalMarks}
                                onChange={handleInputChange}
                                placeholder="100"
                                required
                            />
                        </div>

                        <div className="flex gap-2 pt-2">
                            {editMode && (
                                <Button type="button" variant="outline" className="flex-1" onClick={handleCancelEdit}>
                                    Cancel
                                </Button>
                            )}
                            <Button type="submit" className="flex-[2]" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {editMode ? "Updating..." : "Scheduling..."}</>
                                ) : (
                                    editMode ? "Update Exam" : "Schedule Exam"
                                )}
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* Exams List */}
                <div className="lg:col-span-2 space-y-4">
                    <Card className="p-6">
                        <div className="flex items-center gap-2 mb-6 text-primary">
                            <ClipboardList className="w-5 h-5" />
                            <h3 className="font-semibold text-lg">Scheduled Exams</h3>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                <p className="text-muted-foreground">Loading exams...</p>
                            </div>
                        ) : exams.length === 0 ? (
                            <div className="text-center py-20 text-muted-foreground">
                                <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p>No exams scheduled yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {exams.map((exam) => (
                                    <div key={exam._id} className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow group">
                                        <div className="flex justify-between items-start">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h4 className="font-bold text-lg">{exam.title}</h4>
                                                    <Badge className={
                                                        exam.status === 'QUESTION_PENDING' ? 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-200' :
                                                            exam.status === 'QUESTION_UPLOADED' ? 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-200' :
                                                                exam.status === 'SCHEDULED' ? 'bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-200' :
                                                                    'bg-slate-500/10 text-slate-600 border-slate-200'
                                                    }>
                                                        {exam.status.replace('_', ' ')}
                                                    </Badge>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-1">
                                                    <div className="flex items-center gap-1">
                                                        <Users className="w-4 h-4" />
                                                        {exam.classId?.name}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <BookOpen className="w-4 h-4" />
                                                        {exam.subjectId?.name}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        {new Date(exam.startTime).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-primary hover:bg-primary/10 h-8 w-8"
                                                        onClick={() => handleEdit(exam)}
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-destructive hover:bg-destructive/10 h-8 w-8"
                                                        onClick={() => handleDelete(exam._id)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                                {exam.status === 'QUESTION_UPLOADED' && (
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="default"
                                                            className="bg-green-600 hover:bg-green-700 h-8"
                                                            onClick={() => handleStatusUpdate(exam._id, 'SCHEDULED')}
                                                        >
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="text-red-600 border-red-200 hover:bg-red-50 h-8"
                                                            onClick={() => handleStatusUpdate(exam._id, 'QUESTION_PENDING')}
                                                        >
                                                            Reject
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-4 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <p className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">Duration</p>
                                                <p className="font-medium flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {new Date(exam.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(exam.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">Marks</p>
                                                <p className="font-medium">{exam.totalMarks} Marks</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">Teacher</p>
                                                <p className="font-medium truncate">{exam.teacherId?.name || "Unassigned"}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">Question Paper</p>
                                                {exam.questionPaperUrl ? (
                                                    <a href={exam.questionPaperUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 font-bold">
                                                        <Upload className="w-3.5 h-3.5" /> View PDF
                                                    </a>
                                                ) : (
                                                    <p className="text-muted-foreground italic">Waiting for upload...</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Exams;
