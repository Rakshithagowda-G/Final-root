import { useState, useEffect } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Layers, Loader2, ArrowLeft, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

const CreateClass = () => {
    const [loading, setLoading] = useState(false);
    const [classes, setClasses] = useState([]);
    const [formData, setFormData] = useState({
        name: "",
        academicYear: ""
    });

    const API_URL = "http://localhost:3002/api/admin/classes";

    const fetchClasses = async () => {
        try {
            const response = await axios.get(API_URL);
            if (response.data.success) {
                setClasses(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching classes:", error);
        }
    };

    useEffect(() => {
        fetchClasses();
    }, []);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [id]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.academicYear) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setLoading(true);
            const response = await axios.post(API_URL, {
                name: formData.name,
                academicYear: formData.academicYear
            });

            if (response.data.success) {
                toast.success(`Class ${formData.name} created successfully!`);
                setFormData({ name: "", academicYear: "" });
                fetchClasses();
            } else {
                toast.error(response.data.message || "Failed to create class");
            }
        } catch (error) {
            console.error("Error creating class:", error);
            toast.error(error.response?.data?.message || "Failed to create class. Ensure backend is on port 3002.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto pb-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Class Management</h1>
                    <p className="text-muted-foreground">Create and view all academic classes</p>
                </div>
                <Button variant="outline" asChild size="sm">
                    <Link to="/">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Link>
                </Button>
            </div>

            {/* SECTION 1: CREATE CLASS FORM */}
            <Card className="p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Class Name</Label>
                            <Input
                                id="name"
                                placeholder="e.g. 8"
                                value={formData.name}
                                onChange={handleChange}
                                disabled={loading}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="academicYear">Academic Year</Label>
                            <Input
                                id="academicYear"
                                placeholder="e.g. 2025-26"
                                value={formData.academicYear}
                                onChange={handleChange}
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full md:w-auto px-10 bg-primary hover:bg-primary/90"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <Layers className="mr-2 h-4 w-4" />
                                Create Class
                            </>
                        )}
                    </Button>
                </form>
            </Card>

            {/* SECTION 2: DISPLAY CLASSES */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-semibold">Existing Classes</h2>
                </div>

                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-muted/50 text-muted-foreground uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-4 border-b">Class Name</th>
                                    <th className="px-6 py-4 border-b">Academic Year</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {classes.length > 0 ? (
                                    classes.map((cls) => (
                                        <tr key={cls._id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-6 py-4 font-medium text-foreground">{cls.name}</td>
                                            <td className="px-6 py-4">{cls.academicYear}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="2" className="px-6 py-8 text-center text-muted-foreground italic">
                                            No classes found. Create your first class above.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default CreateClass;
