import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, BookOpen, Users, Plus, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";

const Timetable = () => {
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(true);
    const [timetableEntries, setTimetableEntries] = useState([]);

    const [formData, setFormData] = useState({
        classId: "",
        subjectId: "",
        teacherId: "",
        date: "",
        startTime: "",
        endTime: "",
        mode: "OFFLINE",
        room: "",
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setFetchingData(true);
                const [classesRes, subjectsRes, timetableRes] = await Promise.all([
                    api.get("/admin/classes"),
                    api.get("/admin/subjects"),
                    api.get("/admin/timetable"),
                ]);

                if (classesRes.data.success) setClasses(classesRes.data.data);
                if (subjectsRes.data.success) setSubjects(subjectsRes.data.data);
                if (timetableRes.data.success) setTimetableEntries(timetableRes.data.data);
            } catch (error) {
                console.error("Error fetching data:", error);
                toast.error("Failed to load necessary data");
            } finally {
                setFetchingData(false);
            }
        };

        fetchData();
    }, []);

    const filteredSubjects = subjects.filter(
        (sub) => sub.classId?._id === formData.classId
    );

    // Auto-select subject if only one is available for the class
    useEffect(() => {
        if (filteredSubjects.length === 1 && formData.classId) {
            setFormData(prev => ({ ...prev, subjectId: filteredSubjects[0]._id }));
        } else if (formData.classId && !filteredSubjects.some(s => s._id === formData.subjectId)) {
            setFormData(prev => ({ ...prev, subjectId: "" }));
        }
    }, [formData.classId, subjects]);

    // Fetch teachers based on class and subject
    useEffect(() => {
        const fetchTeachers = async () => {
            if (formData.classId && formData.subjectId) {
                try {
                    const response = await api.get("/admin/teachers/by-class-subject", {
                        params: {
                            classId: formData.classId,
                            subjectId: formData.subjectId
                        }
                    });
                    if (response.data.success) {
                        setTeachers(response.data.data);
                        // Reset teacher if not in new list
                        if (!response.data.data.some(t => t._id === formData.teacherId)) {
                            setFormData(prev => ({ ...prev, teacherId: "" }));
                        }
                    }
                } catch (error) {
                    console.error("Error fetching filtered teachers:", error);
                    setTeachers([]);
                    setFormData(prev => ({ ...prev, teacherId: "" }));
                }
            } else {
                setTeachers([]);
                setFormData(prev => ({ ...prev, teacherId: "" }));
            }
        };

        fetchTeachers();
    }, [formData.classId, formData.subjectId]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name, value) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await api.post("/admin/timetable", formData);
            if (response.data.success) {
                toast.success("Timetable entry created successfully");
                setFormData({
                    classId: "",
                    subjectId: "",
                    teacherId: "",
                    date: "",
                    startTime: "",
                    endTime: "",
                    mode: "OFFLINE",
                    room: "",
                });
                // Refresh timetable list
                const timetableRes = await api.get("/admin/timetable");
                if (timetableRes.data.success) setTimetableEntries(timetableRes.data.data);
            }
        } catch (error) {
            console.error("Error creating timetable:", error);
            const msg = error.response?.data?.message || "Failed to create timetable entry";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    if (fetchingData) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-lg font-medium">Loading Timetable Data...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-extrabold tracking-tight text-foreground">Timetable Management</h2>
                <p className="text-muted-foreground">Schedule classes and manage academic sessions for students and teachers.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Creation Form */}
                <Card className="p-6 xl:col-span-1 shadow-sm border-primary/10">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Plus className="w-5 h-5 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold">Schedule New Class</h3>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Class</Label>
                            <Select
                                value={formData.classId}
                                onValueChange={(val) => handleSelectChange("classId", val)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select class" />
                                </SelectTrigger>
                                <SelectContent>
                                    {classes.map((cls) => (
                                        <SelectItem key={cls._id} value={cls._id}>
                                            {cls.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Subject</Label>
                            <Select
                                value={formData.subjectId}
                                onValueChange={(val) => handleSelectChange("subjectId", val)}
                                disabled={!formData.classId}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder={formData.classId ? "Select subject" : "Select class first"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {filteredSubjects.map((sub) => (
                                        <SelectItem key={sub._id} value={sub._id}>
                                            {sub.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Teacher</Label>
                            <Select
                                value={formData.teacherId}
                                onValueChange={(val) => handleSelectChange("teacherId", val)}
                                disabled={!formData.classId || !formData.subjectId}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder={
                                        !formData.classId ? "Select class first" :
                                            !formData.subjectId ? "Select subject first" :
                                                teachers.length === 0 ? "No assigned teachers found" :
                                                    "Select teacher"
                                    } />
                                </SelectTrigger>
                                <SelectContent>
                                    {teachers.map((teacher) => (
                                        <SelectItem key={teacher._id} value={teacher._id}>
                                            {teacher.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Start Time</Label>
                                <Input
                                    type="time"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>End Time</Label>
                                <Input
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Mode</Label>
                                <Select value={formData.mode} onValueChange={(val) => handleSelectChange("mode", val)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="OFFLINE">Offline</SelectItem>
                                        <SelectItem value="ONLINE">Online</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Room / Link</Label>
                                <Input
                                    placeholder="Room 101 or Zoom Link"
                                    name="room"
                                    value={formData.room}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full mt-6" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Scheduling...
                                </>
                            ) : (
                                "Schedule Session"
                            )}
                        </Button>
                    </form>
                </Card>

                {/* Timetable List */}
                <Card className="p-6 xl:col-span-2 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-secondary/10 rounded-lg">
                                <Calendar className="w-5 h-5 text-secondary" />
                            </div>
                            <h3 className="text-xl font-bold">Planned Sessions</h3>
                        </div>
                        <Badge variant="outline" className="text-xs">
                            Total {timetableEntries.length} entries
                        </Badge>
                    </div>

                    <div className="rounded-md border border-border overflow-hidden">
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow>
                                    <TableHead>Class & Subject</TableHead>
                                    <TableHead>Teacher</TableHead>
                                    <TableHead>Date & Time</TableHead>
                                    <TableHead>Venue</TableHead>
                                    <TableHead className="text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {timetableEntries.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                                            No sessions scheduled yet.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    timetableEntries.map((entry) => (
                                        <TableRow key={entry._id} className="hover:bg-muted/30 transition-colors">
                                            <TableCell>
                                                <div className="font-semibold">{entry.classId?.name}</div>
                                                <div className="text-sm text-muted-foreground flex items-center gap-1">
                                                    <BookOpen className="w-3 h-3" /> {entry.subjectId?.name}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Users className="w-4 h-4 text-muted-foreground" />
                                                    <span>{entry.teacherId?.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium">{new Date(entry.date).toLocaleDateString()}</div>
                                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> {entry.startTime} - {entry.endTime}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={entry.mode === 'ONLINE' ? 'secondary' : 'outline'} className="font-normal">
                                                    {entry.mode}
                                                </Badge>
                                                <div className="text-xs mt-1 truncate max-w-[120px]" title={entry.room}>
                                                    {entry.room || "N/A"}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Badge className={`${entry.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700' :
                                                    entry.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                        'bg-red-100 text-red-700'
                                                    } border-none shadow-none`}>
                                                    {entry.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Timetable;
