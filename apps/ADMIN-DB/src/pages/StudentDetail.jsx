import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    GraduationCap,
    Calendar,
    MapPin,
    ShieldCheck,
    Loader2,
    Info
} from "lucide-react";
import { toast } from "sonner";

const StudentDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const API_BASE = "http://localhost:3002/api/admin";

    const fetchStudentDetails = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE}/students/${id}`);
            if (response.data.success) {
                setData(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching student details:", error);
            toast.error("Failed to load student details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudentDetails();
    }, [id]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse font-medium">Fetching complete profile data...</p>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="p-6 text-center">
                <p className="text-muted-foreground">Student not found.</p>
                <Button variant="link" onClick={() => navigate("/admin/students")}>Back to list</Button>
            </div>
        );
    }

    const { student, parent, profile } = data;

    const FormSection = ({ title, icon: Icon, children }) => (
        <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-primary/10">
                <Icon className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-lg text-foreground">{title}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {children}
            </div>
        </div>
    );

    const FormField = ({ label, value, icon: Icon, type = "text" }) => (
        <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                {label}
            </Label>
            <div className="relative group">
                {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40 group-hover:text-primary transition-colors" />}
                <Input
                    readOnly
                    value={value || "N/A"}
                    type={type}
                    className={`bg-muted/30 border-primary/5 focus:ring-0 cursor-default font-medium ${Icon ? 'pl-10' : ''}`}
                />
            </div>
        </div>
    );

    return (
        <div className="p-4 md:p-8 space-y-8 max-w-6xl mx-auto">
            {/* Header Info */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="flex items-center gap-6">
                    <div className="w-24 h-24 rounded-2xl bg-primary/5 border-2 border-primary/10 flex items-center justify-center shadow-inner overflow-hidden">
                        {profile.profileImageUrl ? (
                            <img src={profile.profileImageUrl} alt={student.name} className="w-full h-full object-cover" />
                        ) : (
                            <User className="w-10 h-10 text-primary/20" />
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => navigate("/admin/students")}
                                className="w-8 h-8 rounded-full -ml-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                            <span className="text-xs font-bold text-primary uppercase tracking-widest">{student.studentId}</span>
                        </div>
                        <h1 className="text-3xl font-black text-foreground tracking-tight">{student.name}</h1>
                        <p className="text-muted-foreground flex items-center gap-2 mt-1">
                            <GraduationCap className="w-4 h-4" />
                            {student.class?.name} • Academic Year {student.class?.academicYear}
                        </p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" className="h-11 px-6 border-primary/10 hover:bg-primary/5">
                        Print Profile
                    </Button>
                    <Button className="h-11 px-8 shadow-lg shadow-primary/20">
                        Edit Information
                    </Button>
                </div>
            </div>

            <Card className="p-6 md:p-10 border-none shadow-2xl bg-card/60 backdrop-blur-md rounded-[2rem] space-y-12 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />

                {/* Section 1: Personal Info */}
                <FormSection title="Student Personal Information" icon={User}>
                    <FormField label="Full Name" value={student.name} icon={User} />
                    <FormField label="Student Email" value={student.email} icon={Mail} />
                    <FormField label="Phone Number" value={student.phone} icon={Phone} />
                    <FormField label="Gender" value={profile.gender} />
                    <FormField label="Date of Birth" value={profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : ""} icon={Calendar} />
                    <FormField label="Student ID" value={student.studentId} icon={ShieldCheck} />
                </FormSection>

                {/* Section 2: Guardian Info */}
                <FormSection title="Parent / Guardian Information" icon={ShieldCheck}>
                    <FormField label="Guardian Name" value={parent.name} icon={User} />
                    <FormField label="Guardian Email" value={parent.email} icon={Mail} />
                    <FormField label="Guardian Phone" value={parent.phone} icon={Phone} />
                    <div className="bg-primary/5 p-4 rounded-xl flex items-start gap-3 border border-primary/10">
                        <Info className="w-5 h-5 text-primary flex-shrink-0" />
                        <div>
                            <p className="text-xs font-bold text-primary uppercase mb-1">Emergency Notice</p>
                            <p className="text-xs text-muted-foreground">This guardian is marked as the primary emergency contact for {student.name}.</p>
                        </div>
                    </div>
                </FormSection>

                {/* Section 3: Address & Location */}
                <FormSection title="Residential Details" icon={MapPin}>
                    <div className="md:col-span-2">
                        <FormField label="Full Address" value={profile.address?.fullAddress} icon={MapPin} />
                    </div>
                    <FormField label="City" value={profile.address?.city} />
                    <FormField label="State" value={profile.address?.state} />
                    <FormField label="Pincode" value={profile.address?.pincode} />
                    <FormField label="Country" value={profile.address?.country} />
                </FormSection>
            </Card>
        </div>
    );
};

export default StudentDetail;
