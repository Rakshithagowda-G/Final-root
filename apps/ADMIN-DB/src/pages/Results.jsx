import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, CheckCircle2, XCircle, TrendingUp, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import api from "@/lib/axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const Results = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null); // This will be the class object
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({ lower: true, upper: false });

  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);

  // Fetch classes on mount
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        setLoadingClasses(true);
        const response = await api.get("/admin/classes");
        if (response.data.success) {
          setClasses(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching classes:", error);
        toast.error("Failed to load classes");
      } finally {
        setLoadingClasses(false);
      }
    };
    fetchClasses();
  }, []);

  // Sort and group classes
  const sortedClasses = useMemo(() => {
    return [...classes].sort((a, b) => {
      const numA = parseInt(a.name.match(/\d+/)?.[0] || 0);
      const numB = parseInt(b.name.match(/\d+/)?.[0] || 0);
      return numA - numB;
    });
  }, [classes]);

  const lowerClasses = sortedClasses.filter(cls => {
    const num = parseInt(cls.name.match(/\d+/)?.[0] || 0);
    return num >= 1 && num <= 5;
  });
  const upperClasses = sortedClasses.filter(cls => {
    const num = parseInt(cls.name.match(/\d+/)?.[0] || 0);
    return num >= 6;
  });

  // Fetch results when class is selected
  const fetchResults = async (classObj) => {
    try {
      setLoadingResults(true);
      const response = await api.get(`/admin/results/class/${classObj._id}`);
      if (response.data.success) {
        setResults(response.data.students);
        setSummary(response.data.summary);
      }
    } catch (error) {
      console.error("Error fetching results:", error);
      toast.error("Failed to load results for " + classObj.name);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleClassSelect = (cls) => {
    setSelectedClass(cls);
    fetchResults(cls);
  };

  const toggleGroup = (group) => {
    setExpandedGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  const handleRowClick = (student) => {
    // Note: Detail view might need a separate API if needed, 
    // for now we only have general summary from this API.
    // If the requirement said "subject-wise", we'd need more.
    // Given the prompt only mentioned "totalPercentage" and "result",
    // and the original mock had subjects, I'll check if I should fetch student details.
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-4 md:space-y-6 p-4 md:p-6 bg-background">
      {/* Header - Responsive */}
      <div className="mb-4 md:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2 text-foreground flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-primary" />
          Class-wise Examination Results
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          Analyze real-time student performance and pass statistics by grade level.
        </p>
      </div>

      <Card className="p-4 sm:p-5 md:p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm">
        {/* Class Selector - Responsive */}
        <div className="mb-6">
          <Label htmlFor="classSelect" className="text-foreground mb-2 block text-sm font-semibold">
            Select Class Grade
          </Label>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                id="classSelect"
                disabled={loadingClasses}
                className="bg-background border border-border text-foreground w-full sm:w-auto sm:min-w-[280px] md:min-w-[320px] h-10 sm:h-12 px-4 py-2 rounded-lg flex items-center justify-between text-sm hover:border-primary/50 transition-all disabled:opacity-50 shadow-sm"
              >
                <span className="truncate">
                  {loadingClasses ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      Discovering Classes...
                    </span>
                  ) : (
                    selectedClass?.name || "Choose a grade level"
                  )}
                </span>
                <ChevronDown className="w-4 h-4 text-muted-foreground ml-2" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-[var(--radix-dropdown-menu-trigger-width)] sm:w-[280px] md:w-[320px] max-h-80 overflow-y-auto p-2"
            >
              <div className="py-1">
                <DropdownMenuItem
                  className="cursor-pointer p-2 hover:bg-primary/5 rounded-md text-sm mb-1"
                  onClick={() => toggleGroup('lower')}
                  onSelect={(e) => e.preventDefault()}
                >
                  <span className="flex items-center justify-between w-full font-bold text-primary/80">
                    <span>Lower Primary (1st-5th)</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedGroups.lower ? 'rotate-180' : ''}`} />
                  </span>
                </DropdownMenuItem>
                {expandedGroups.lower && (
                  <div className="pl-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                    {lowerClasses.length > 0 ? lowerClasses.map((cls) => (
                      <DropdownMenuItem
                        key={cls._id}
                        className="cursor-pointer p-2 pl-4 rounded-md hover:bg-primary/10 text-sm"
                        onClick={() => handleClassSelect(cls)}
                      >
                        {cls.name}
                      </DropdownMenuItem>
                    )) : (
                      <div className="p-2 text-[10px] text-muted-foreground italic pl-4">No data</div>
                    )}
                  </div>
                )}
              </div>

              <DropdownMenuSeparator className="my-2" />

              <div className="py-1">
                <DropdownMenuItem
                  className="cursor-pointer p-2 hover:bg-primary/5 rounded-md text-sm mb-1"
                  onClick={() => toggleGroup('upper')}
                  onSelect={(e) => e.preventDefault()}
                >
                  <span className="flex items-center justify-between w-full font-bold text-primary/80">
                    <span>Middle & University (6th+)</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedGroups.upper ? 'rotate-180' : ''}`} />
                  </span>
                </DropdownMenuItem>
                {expandedGroups.upper && (
                  <div className="pl-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                    {upperClasses.length > 0 ? upperClasses.map((cls) => (
                      <DropdownMenuItem
                        key={cls._id}
                        className="cursor-pointer p-2 pl-4 rounded-md hover:bg-primary/10 text-sm"
                        onClick={() => handleClassSelect(cls)}
                      >
                        {cls.name}
                      </DropdownMenuItem>
                    )) : (
                      <div className="p-2 text-[10px] text-muted-foreground italic pl-4">No data</div>
                    )}
                  </div>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Global Loading for Results */}
        {loadingResults && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground animate-pulse font-medium">Computing performance statistics...</p>
          </div>
        )}

        {/* Summary Stats Cards - Responsive Grid */}
        {!loadingResults && selectedClass && summary && (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-8">
            <Card className="p-4 sm:p-6 hover:shadow-md transition-all border-l-4 border-l-primary bg-primary/5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-primary/70 uppercase tracking-widest mb-1">Students</p>
                  <p className="text-3xl font-black text-foreground">{summary.totalStudents}</p>
                </div>
                <div className="p-3 rounded-xl bg-primary/10 text-primary">
                  <Users className="w-6 h-6" />
                </div>
              </div>
            </Card>

            <Card className="p-4 sm:p-6 hover:shadow-md transition-all border-l-4 border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-emerald-600/70 uppercase tracking-widest mb-1">Passed</p>
                  <p className="text-3xl font-black text-foreground">{summary.passedStudents}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-800/30">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </div>
            </Card>

            <Card className="p-4 sm:p-6 hover:shadow-md transition-all border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-900/10 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-blue-600/70 uppercase tracking-widest mb-1">Success Rate</p>
                  <p className="text-3xl font-black text-foreground">{summary.passPercentage}%</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-800/30">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Results Table - Responsive */}
        {!loadingResults && selectedClass && results.length > 0 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-primary/10 overflow-hidden shadow-sm bg-background/50">
              <div className="overflow-x-auto">
                <Table className="min-w-[700px]">
                  <TableHeader>
                    <TableRow className="bg-primary/5 hover:bg-primary/5 border-primary/10">
                      <TableHead className="font-bold text-primary uppercase text-[10px] tracking-wider py-4">Student ID</TableHead>
                      <TableHead className="font-bold text-primary uppercase text-[10px] tracking-wider py-4">Full Name</TableHead>
                      <TableHead className="font-bold text-primary uppercase text-[10px] tracking-wider py-4">Class Level</TableHead>
                      <TableHead className="font-bold text-primary uppercase text-[10px] tracking-wider py-4">Total Marks %</TableHead>
                      <TableHead className="text-center font-bold text-primary uppercase text-[10px] tracking-wider py-4">Final Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((student) => {
                      const passed = student.result === "Pass";
                      return (
                        <TableRow
                          key={student.studentId}
                          className="cursor-pointer hover:bg-primary/5 transition-colors group border-primary/5"
                          onClick={() => handleRowClick(student)}
                        >
                          <TableCell className="font-mono text-xs font-bold text-primary/70">{student.studentId}</TableCell>
                          <TableCell className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm">{student.name}</TableCell>
                          <TableCell className="text-muted-foreground text-xs">{student.class}</TableCell>
                          <TableCell className="font-black text-foreground text-sm">{student.totalPercentage}%</TableCell>
                          <TableCell className="text-center">
                            <Badge
                              className={`text-[10px] font-bold px-3 py-1 rounded-full border shadow-sm ${passed
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                : student.result === "N/A"
                                  ? "bg-gray-500/10 text-gray-500 border-gray-500/20"
                                  : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                }`}
                            >
                              {student.result}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
            <p className="text-xs text-center text-muted-foreground italic">
              Click on any row to view performance visualization.
            </p>
          </div>
        ) : !loadingResults && selectedClass ? (
          <div className="text-center py-24 border-2 border-dashed rounded-2xl bg-muted/20 border-primary/10">
            <XCircle className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-muted-foreground">No Published Results</h3>
            <p className="text-sm text-muted-foreground/60 mt-2 max-w-sm mx-auto">
              We couldn't find any published examination results for <span className="text-primary font-bold">{selectedClass.name}</span>. Results appear here once teachers finalize scores.
            </p>
          </div>
        ) : !loadingResults && (
          <div className="text-center py-24 border-2 border-dashed rounded-2xl bg-primary/5 border-primary/10">
            <TrendingUp className="w-16 h-16 text-primary/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground/80">Select Grade Level</h3>
            <p className="text-sm text-muted-foreground/70 mt-2">
              Please choose a class grade from the dropdown menu above to analyze student performance metrics.
            </p>
          </div>
        )}
      </Card>

      {/* Student Detail Dialog - Responsive */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] max-w-lg p-0 border-none shadow-2xl bg-card overflow-visible">
          <div className="bg-primary/5 p-6 border-b border-primary/10 rounded-t-lg">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-foreground">
                Performance Scorecard
              </DialogTitle>
              <p className="text-sm text-muted-foreground font-medium">
                Analysis for <span className="text-primary font-bold">{selectedStudent?.name}</span>
              </p>
            </DialogHeader>
          </div>

          <div className="p-6 sm:px-8 sm:py-8 space-y-8 overflow-y-auto max-h-[70vh]">
            {selectedStudent && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-muted/30 rounded-xl border border-border">
                    <p className="text-[10px] text-primary/60 uppercase font-black tracking-widest mb-1">Student ID</p>
                    <p className="text-sm font-bold text-foreground">{selectedStudent.studentId}</p>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-xl border border-border">
                    <p className="text-[10px] text-primary/60 uppercase font-black tracking-widest mb-1">Grade Level</p>
                    <p className="text-sm font-bold text-foreground">{selectedStudent.class}</p>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center py-10 bg-gradient-to-b from-primary/5 to-transparent rounded-3xl border border-primary/5 overflow-visible">
                  <div className="relative mb-8 w-full max-w-[240px] h-[240px] sm:max-w-[260px] sm:h-[260px] flex items-center justify-center overflow-visible">
                    <svg className="w-full h-full transform -rotate-90 overflow-visible" viewBox="0 0 160 160">
                      <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-muted/20" />
                      <circle
                        cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="12" fill="transparent"
                        strokeDasharray={452.4}
                        strokeDashoffset={452.4 - (452.4 * selectedStudent.totalPercentage) / 100}
                        strokeLinecap="round"
                        className={`transition-all duration-1000 ${selectedStudent.result === "Pass" ? "text-emerald-500" : "text-rose-500"}`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl sm:text-5xl font-black text-foreground">{selectedStudent.totalPercentage}%</span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Achievement</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-muted-foreground">Final Outcome:</span>
                    <Badge className={`px-6 py-1.5 text-xs font-black shadow-lg uppercase tracking-wider ${selectedStudent.result === "Pass"
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                      : "bg-rose-500 hover:bg-rose-600 text-white"
                      }`}>
                      {selectedStudent.result}
                    </Badge>
                  </div>
                </div>

                <div className="bg-muted p-5 rounded-xl flex items-start gap-4">
                  <TrendingUp className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed font-medium">
                    This scorecard displays the cumulative percentage from the most recently published examination group. Subject-wise details are available in the academic records section.
                  </p>
                </div>
              </>
            )}
          </div>
          <div className="p-4 sm:px-8 bg-muted/50 flex justify-end border-t border-border">
            <button
              onClick={() => setIsDialogOpen(false)}
              className="px-8 py-2.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-all shadow-md active:scale-95 uppercase tracking-wider"
            >
              Close Record
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Results;
