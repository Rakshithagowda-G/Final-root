import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/axios";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Users,
  Loader2,
  Plus,
  Mail,
  Phone,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

const Teachers = () => {
  const navigate = useNavigate();
  const { admin } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/teachers");
      if (response.data.success) {
        setTeachers(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching teachers:", error);
      toast.error(error.response?.data?.message || "Failed to load teachers list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const filteredTeachers = teachers.filter((teacher) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      teacher.name.toLowerCase().includes(searchLower) ||
      teacher.email.toLowerCase().includes(searchLower) ||
      (teacher.teacherId && teacher.teacherId.toLowerCase().includes(searchLower))
    );
  });

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Teachers
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse and manage all teaching staff and their assignments
          </p>
        </div>
        {admin?.role?.toUpperCase() === 'ADMIN' && (
          <Button
            onClick={() => navigate("/add-teacher")}
            className="w-full md:w-auto bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2 h-11 px-6 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span className="font-bold tracking-tight">Add Teacher</span>
          </Button>
        )}
      </div>

      <Card className="p-4 overflow-hidden border-none shadow-sm bg-card/50 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-10 w-full bg-background/50 border-primary/10 focus:border-primary"
            />
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-lg border border-primary/10">
            <span className="text-sm font-medium text-primary">Found:</span>
            <span className="text-sm font-bold">{filteredTeachers.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground animate-pulse">Loading teacher directory...</p>
          </div>
        ) : filteredTeachers.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed rounded-xl">
            <Users className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-muted-foreground">No teachers found</h3>
            <p className="text-sm text-muted-foreground/60 mt-1">
              {searchTerm ? "Try adjusting your search terms" : "Start by adding your first teacher"}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-primary/5 overflow-hidden bg-background/30 shadow-inner overflow-x-auto">
            <Table>
              <TableHeader className="bg-primary/5">
                <TableRow className="hover:bg-transparent border-primary/10">
                  <TableHead className="font-bold text-primary">Teacher Name</TableHead>
                  <TableHead className="font-bold text-primary">Contact Info</TableHead>
                  <TableHead className="font-bold text-primary">Professional</TableHead>
                  <TableHead className="font-bold text-primary">Teaching Assignments</TableHead>
                  <TableHead className="font-bold text-primary text-center">Status</TableHead>
                  <TableHead className="font-bold text-primary text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTeachers.map((teacher) => (
                  <TableRow
                    key={teacher._id}
                    className="hover:bg-primary/5 transition-colors group border-primary/5"
                  >
                    <TableCell className="min-w-[180px]">
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {teacher.name}
                        </span>
                        <span className="text-xs text-muted-foreground font-mono">
                          {teacher.teacherId || "ID Pending"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[200px]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="w-3.5 h-3.5 text-primary/60" />
                          <span className="truncate max-w-[150px]">{teacher.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="w-3.5 h-3.5 text-primary/60" />
                          <span>{teacher.phone}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[150px]">
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-foreground">
                          {teacher.qualification}
                        </div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                          Exp: {teacher.experienceYears} Years
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[250px]">
                      {teacher.assignments && teacher.assignments.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {teacher.assignments.map((ast, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="text-[10px] py-0 px-2 border-primary/20 bg-primary/5 text-primary flex items-center gap-1"
                            >
                              <BookOpen className="w-2.5 h-2.5" />
                              {ast.class} — {ast.subject}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-muted-foreground italic">No assignments</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={teacher.isActive ? "default" : "secondary"}
                        className={teacher.isActive ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20" : "bg-gray-500/10 text-gray-500 border-gray-500/20"}
                      >
                        {teacher.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/edit-teacher/${teacher._id}`)}
                        className="text-primary hover:text-primary/80 hover:bg-primary/10"
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div >
  );
};

export default Teachers;
