import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  ExternalLink,
  Plus
} from "lucide-react";
import { toast } from "sonner";

const Students = () => {
  const navigate = useNavigate();
  const { admin } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE = "http://localhost:3002/api/admin";

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/students`);
      if (response.data.success) {
        setStudents(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to load students list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      student.name.toLowerCase().includes(searchLower) ||
      student.studentId.toLowerCase().includes(searchLower)
    );
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Students
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse and manage all registered students
          </p>
        </div>
        {admin?.role?.toUpperCase() === 'ADMIN' && (
          <Button
            onClick={() => navigate("/add-student")}
            className="w-full md:w-auto bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2 h-11 px-6 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span className="font-bold tracking-tight">Add Student</span>
          </Button>
        )}
      </div>

      <Card className="p-4 overflow-hidden border-none shadow-sm bg-card/50 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or student ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-10 w-full bg-background/50 border-primary/10 focus:border-primary"
            />
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-lg border border-primary/10">
            <span className="text-sm font-medium text-primary">Found:</span>
            <span className="text-sm font-bold">{filteredStudents.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground animate-pulse">Loading student directory...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed rounded-xl">
            <Users className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-muted-foreground">No students found</h3>
            <p className="text-sm text-muted-foreground/60 mt-1">
              {searchTerm ? "Try adjusting your search terms" : "Start by adding your first student"}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-primary/5 overflow-hidden bg-background/30 shadow-inner">
            <Table>
              <TableHeader className="bg-primary/5">
                <TableRow className="hover:bg-transparent border-primary/10">
                  <TableHead className="w-[120px] font-bold text-primary">ID</TableHead>
                  <TableHead className="font-bold text-primary">Name</TableHead>
                  <TableHead className="font-bold text-primary">Class</TableHead>
                  <TableHead className="font-bold text-primary">Parent Name</TableHead>
                  <TableHead className="font-bold text-primary">Parent Email</TableHead>
                  <TableHead className="font-bold text-primary">Joined Date</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow
                    key={student._id}
                    className="cursor-pointer hover:bg-primary/5 transition-colors group border-primary/5"
                    onClick={() => navigate(`/admin/students/${student._id}`)}
                  >
                    <TableCell className="font-mono text-xs font-semibold text-primary/70">
                      {student.studentId}
                    </TableCell>
                    <TableCell className="font-medium group-hover:text-primary transition-colors">
                      {student.name}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                        {student.className}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground italic">
                      {student.parentName}
                    </TableCell>
                    <TableCell className="text-muted-foreground underline decoration-primary/20 underline-offset-4">
                      {student.parentEmail}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDate(student.createdAt)}
                    </TableCell>
                    <TableCell>
                      <ExternalLink className="w-4 h-4 text-primary/20 group-hover:text-primary transition-colors" />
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

export default Students;
