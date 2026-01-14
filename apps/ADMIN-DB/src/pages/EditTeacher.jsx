import { useState, useCallback, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Save, ArrowLeft, Upload, Image as ImageIcon, X, Plus, Trash2, Loader2 } from "lucide-react";
import api from "@/lib/axios";

const EditTeacher = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [profilePreview, setProfilePreview] = useState(null);

    // DATA FROM BACKEND
    const [availableClasses, setAvailableClasses] = useState([]);
    const [availableSubjects, setAvailableSubjects] = useState([]);
    const [fetchingData, setFetchingData] = useState(true);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        gender: "",
        qualification: "",
        experienceYears: "",
        assignments: [], // [{ classId, subjectId }]
        country: "India",
        state: "",
        city: "",
        isActive: true
    });

    // For UI selection before adding to assignments list
    const [currentAssignment, setCurrentAssignment] = useState({
        classId: "",
        subjectId: ""
    });

    const [errors, setErrors] = useState({});

    // Gender options matching backend enum
    const genderOptions = [
        { label: "Male", value: "MALE" },
        { label: "Female", value: "FEMALE" },
        { label: "Other", value: "OTHER" }
    ];

    // Fetch classes, subjects and teacher data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setFetchingData(true);
                const [classesRes, subjectsRes, teacherRes] = await Promise.all([
                    api.get("/admin/classes"),
                    api.get("/admin/subjects"),
                    api.get(`/admin/teachers/${id}`)
                ]);

                if (classesRes.data.success) {
                    setAvailableClasses(classesRes.data.data);
                }
                if (subjectsRes.data.success) {
                    setAvailableSubjects(subjectsRes.data.data);
                }
                if (teacherRes.data.success) {
                    const t = teacherRes.data.data;
                    setFormData({
                        name: t.name || "",
                        email: t.email || "",
                        phone: t.phone || "",
                        gender: t.gender || "",
                        qualification: t.qualification || "",
                        experienceYears: t.experienceYears || "",
                        assignments: t.assignments || [],
                        country: t.address?.country || "India",
                        state: t.address?.state || "",
                        city: t.address?.city || "",
                        isActive: t.isActive !== undefined ? t.isActive : true
                    });
                }
            } catch (error) {
                console.error("Error fetching dependencies:", error);
                toast.error("Failed to load teacher details");
                navigate("/teachers");
            } finally {
                setFetchingData(false);
                setLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

    // Handle image upload with preview
    const handleImageUpload = useCallback((event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                toast.error("File size must be less than 2MB");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    }, []);

    const removeImage = () => {
        setProfilePreview(null);
    };

    const addAssignment = () => {
        if (!currentAssignment.classId || !currentAssignment.subjectId) {
            toast.error("Please select both a class and a subject");
            return;
        }

        const exists = formData.assignments.find(
            a => a.classId === currentAssignment.classId && a.subjectId === currentAssignment.subjectId
        );

        if (exists) {
            toast.error("This assignment already exists");
            return;
        }

        setFormData(prev => ({
            ...prev,
            assignments: [...prev.assignments, { ...currentAssignment }]
        }));

        // Reset current selection
        setCurrentAssignment({ classId: "", subjectId: "" });
    };

    const removeAssignment = (index) => {
        setFormData(prev => ({
            ...prev,
            assignments: prev.assignments.filter((_, i) => i !== index)
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = "Full name is required";
        if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = "Valid email is required";
        if (!formData.phone.match(/^\d{10}$/)) newErrors.phone = "Phone must be 10 digits";
        if (!formData.gender) newErrors.gender = "Gender is required";
        if (!formData.qualification.trim()) newErrors.qualification = "Qualification is required";
        if (formData.experienceYears === "" || parseInt(formData.experienceYears) < 0) newErrors.experienceYears = "Valid experience is required";
        if (formData.assignments.length === 0) newErrors.assignments = "At least one teaching assignment is required";
        if (!formData.state.trim()) newErrors.state = "State is required";
        if (!formData.city.trim()) newErrors.city = "City is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            setDialogOpen(true);
        }
    };

    const confirmSubmit = async () => {
        try {
            setSubmitting(true);

            const payload = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                qualification: formData.qualification,
                experienceYears: parseInt(formData.experienceYears),
                gender: formData.gender,
                address: {
                    country: formData.country,
                    state: formData.state,
                    city: formData.city
                },
                isActive: formData.isActive,
                assignments: formData.assignments.map(a => ({
                    classId: a.classId,
                    subjectId: a.subjectId
                }))
            };

            const response = await api.put(`/admin/teachers/${id}`, payload);

            if (response.data.success) {
                toast.success(`Teacher ${formData.name} updated successfully!`);

                setTimeout(() => {
                    navigate("/teachers");
                }, 1500);
            } else {
                toast.error(response.data.message || "Failed to update teacher");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Error updating teacher: ${error.message}`);
        } finally {
            setSubmitting(false);
            setDialogOpen(false);
        }
    };

    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            setErrors({ ...errors, [field]: "" });
        }
    };

    const getClassName = (id) => availableClasses.find(c => c._id === id)?.name || "Class";
    const getSubjectName = (id) => availableSubjects.find(s => s._id === id)?.name || "Subject";

    if (fetchingData || loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center flex-col gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">Loading teacher data...</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 md:space-y-6">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground truncate">Edit Teacher</h1>
                    <p className="text-sm sm:text-base text-muted-foreground mt-1">
                        Update profile details for {formData.name}
                    </p>
                </div>
                <Button variant="outline" asChild className="w-full sm:w-auto">
                    <Link to="/teachers">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </Link>
                </Button>
            </div>

            <Card className="p-4 sm:p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
                    {/* Profile Picture Section */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
                            <div className="relative flex-shrink-0">
                                <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full border-4 border-muted overflow-hidden bg-muted flex items-center justify-center">
                                    {profilePreview ? (
                                        <img src={profilePreview} alt="Profile preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon className="w-10 h-10 sm:w-12 sm:h-12 text-muted-foreground" />
                                    )}
                                </div>
                                {profilePreview && (
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="destructive"
                                        className="absolute -top-1 -right-1 rounded-full w-7 h-7 sm:w-8 sm:h-8"
                                        onClick={removeImage}
                                    >
                                        <X className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </Button>
                                )}
                            </div>
                            <div className="flex-1 w-full">
                                <Label htmlFor="profilePicture" className="cursor-pointer">
                                    <div className="flex items-center gap-2 sm:gap-3 border-2 border-dashed border-muted-foreground/25 rounded-lg p-3 sm:p-4 hover:border-primary transition-colors">
                                        <Upload className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground flex-shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-xs sm:text-sm font-medium truncate">Update profile picture</p>
                                            <p className="text-xs text-muted-foreground">PNG, JPG up to 2MB</p>
                                        </div>
                                    </div>
                                </Label>
                                <Input
                                    id="profilePicture"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageUpload}
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-xl border w-full md:w-auto">
                            <div>
                                <Label className="text-sm font-semibold">Account Status</Label>
                                <p className="text-xs text-muted-foreground">{formData.isActive ? "Teacher can log in" : "Access disabled"}</p>
                            </div>
                            <Switch
                                checked={formData.isActive}
                                onCheckedChange={(val) => handleChange("isActive", val)}
                            />
                        </div>
                    </div>

                    {/* Personal Information Section */}
                    <div className="pt-4 sm:pt-6 border-t">
                        <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-3 sm:mb-4">Personal Information</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-sm">Full Name *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                    placeholder="Enter full name"
                                    className={errors.name ? "border-destructive" : ""}
                                />
                                {errors.name && <p className="text-xs sm:text-sm text-destructive">{errors.name}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm">Email *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleChange("email", e.target.value)}
                                    placeholder="Enter email address"
                                    className={errors.email ? "border-destructive" : ""}
                                />
                                {errors.email && <p className="text-xs sm:text-sm text-destructive">{errors.email}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-sm">Phone Number *</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => handleChange("phone", e.target.value)}
                                    placeholder="10 digit phone number"
                                    maxLength={10}
                                    className={errors.phone ? "border-destructive" : ""}
                                />
                                {errors.phone && <p className="text-xs sm:text-sm text-destructive">{errors.phone}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="gender" className="text-sm">Gender *</Label>
                                <Select
                                    value={formData.gender}
                                    onValueChange={(value) => handleChange("gender", value)}
                                >
                                    <SelectTrigger className={errors.gender ? "border-destructive" : ""}>
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {genderOptions.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.gender && <p className="text-xs sm:text-sm text-destructive">{errors.gender}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Professional Information Section */}
                    <div className="pt-4 sm:pt-6 border-t">
                        <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-3 sm:mb-4">Professional Information</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="qualification" className="text-sm">Qualification *</Label>
                                <Input
                                    id="qualification"
                                    value={formData.qualification}
                                    onChange={(e) => handleChange("qualification", e.target.value)}
                                    placeholder="e.g., M.Sc, B.Ed"
                                    className={errors.qualification ? "border-destructive" : ""}
                                />
                                {errors.qualification && <p className="text-xs sm:text-sm text-destructive">{errors.qualification}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="experienceYears" className="text-sm">Experience (Years) *</Label>
                                <Input
                                    id="experienceYears"
                                    type="number"
                                    min="0"
                                    value={formData.experienceYears}
                                    onChange={(e) => handleChange("experienceYears", e.target.value)}
                                    placeholder="Years of experience"
                                    className={errors.experienceYears ? "border-destructive" : ""}
                                />
                                {errors.experienceYears && <p className="text-xs sm:text-sm text-destructive">{errors.experienceYears}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Teaching Assignments Section */}
                    <div className="pt-4 sm:pt-6 border-t">
                        <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-3 sm:mb-4">Teaching Assignments</h2>
                        <div className="bg-muted/30 p-4 rounded-xl border space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-end">
                                <div className="space-y-2">
                                    <Label className="text-sm">Select Class</Label>
                                    <Select
                                        value={currentAssignment.classId}
                                        onValueChange={(val) => setCurrentAssignment(prev => ({ ...prev, classId: val }))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Class" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableClasses.map(cls => (
                                                <SelectItem key={cls._id} value={cls._id}>{cls.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm">Select Subject</Label>
                                    <Select
                                        value={currentAssignment.subjectId}
                                        onValueChange={(val) => setCurrentAssignment(prev => ({ ...prev, subjectId: val }))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Subject" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableSubjects
                                                .filter(s => !currentAssignment.classId || s.classId?._id === currentAssignment.classId || s.classId === currentAssignment.classId)
                                                .map(sub => (
                                                    <SelectItem key={sub._id} value={sub._id}>{sub.name}</SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Button
                                    type="button"
                                    onClick={addAssignment}
                                    className="w-full"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Assignment
                                </Button>
                            </div>

                            {/* Assignments List */}
                            <div className="space-y-2 pt-2">
                                <Label className="text-sm opacity-70">Added Assignments</Label>
                                {formData.assignments.length === 0 ? (
                                    <p className="text-xs text-muted-foreground italic p-4 border border-dashed rounded-lg text-center">
                                        No assignments added yet. At least one required.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-2">
                                        {formData.assignments.map((ast, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-3 bg-background border rounded-lg shadow-sm">
                                                <div className="flex gap-4 text-sm">
                                                    <span className="font-medium">{getClassName(ast.classId)}</span>
                                                    <span className="text-muted-foreground">—</span>
                                                    <span className="text-primary">{getSubjectName(ast.subjectId)}</span>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => removeAssignment(idx)}
                                                    className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {errors.assignments && <p className="text-xs text-destructive">{errors.assignments}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Location Information Section */}
                    <div className="pt-4 sm:pt-6 border-t">
                        <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-3 sm:mb-4">Location Information</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="country" className="text-sm">Country *</Label>
                                <Input
                                    id="country"
                                    value={formData.country}
                                    onChange={(e) => handleChange("country", e.target.value)}
                                    disabled
                                    className="bg-muted/50"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="state" className="text-sm">State *</Label>
                                <Input
                                    id="state"
                                    value={formData.state}
                                    onChange={(e) => handleChange("state", e.target.value)}
                                    placeholder="Enter state"
                                    className={errors.state ? "border-destructive" : ""}
                                />
                                {errors.state && <p className="text-xs sm:text-sm text-destructive">{errors.state}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="city" className="text-sm">City *</Label>
                                <Input
                                    id="city"
                                    value={formData.city}
                                    onChange={(e) => handleChange("city", e.target.value)}
                                    placeholder="Enter city"
                                    className={errors.city ? "border-destructive" : ""}
                                />
                                {errors.city && <p className="text-xs sm:text-sm text-destructive">{errors.city}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4 pt-4 sm:pt-6 border-t">
                        <Button type="button" variant="outline" asChild className="w-full sm:w-auto">
                            <Link to="/teachers">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                            <Save className="w-4 h-4 mr-2" />
                            {submitting ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </Card>

            {/* Confirmation Dialog */}
            <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <AlertDialogContent className="w-[95vw] max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-lg sm:text-xl">Confirm Update</AlertDialogTitle>
                        <AlertDialogDescription className="text-sm">
                            Are you sure you want to save changes to {formData.name}'s profile?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                        <AlertDialogCancel disabled={submitting} className="w-full sm:w-auto">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction onClick={confirmSubmit} disabled={submitting} className="w-full sm:w-auto">
                            {submitting ? "Saving..." : "Yes, Update"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default EditTeacher;
