import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Users, UserCircle, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import ParentDetailDialog from "@/components/ParentDetailDialog";

const Parents = () => {
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedParent, setSelectedParent] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedGroups, setExpandedGroups] = useState({});

  // Extract unique classes from parents' children (numerical sort)
  const classes = Array.from(
    new Set(
      parents.length > 0
        ? parents.flatMap((parent) =>
          parent.children.map((child) => child.class)
        )
        : []
    )
  ).sort((a, b) => {
    const numA = parseInt(a.match(/\d+/)?.[0] || 0);
    const numB = parseInt(b.match(/\d+/)?.[0] || 0);
    return numA - numB;
  });

  const toggleGroup = (group) => {
    setExpandedGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  const lowerClasses = classes.filter(cls => {
    const num = parseInt(cls.match(/\d+/)?.[0] || 0);
    return num >= 1 && num <= 5;
  });

  const upperClasses = classes.filter(cls => {
    const num = parseInt(cls.match(/\d+/)?.[0] || 0);
    return num >= 6;
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [parentsRes, studentsRes] = await Promise.all([
          api.get("/admin/parents"),
          api.get("/admin/students")
        ]);

        if (parentsRes.data.success) {
          setParents(parentsRes.data.parents);
        }

        if (studentsRes.data.success) {
          setStudents(studentsRes.data.data);
        }

      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load data from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter parents by selected class
  const filteredParents =
    selectedClass === ""
      ? parents
      : parents.filter((parent) =>
        parent.children.some((child) => child.class === selectedClass)
      );

  const handleCardClick = (parent) => {
    setSelectedParent(parent);
    setDetailDialogOpen(true);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header Section - Responsive */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground truncate">Parents</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            View and manage parent information
          </p>
        </div>

        {/* Right Side Controls - Responsive */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          {/* Class Filter Dropdown - Responsive */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center gap-2 h-10 sm:h-12 w-full sm:w-48 md:w-60 justify-between text-sm"
              >
                <span className="truncate">{selectedClass === "" ? "All Classes" : selectedClass}</span>
                <ChevronDown className="w-4 h-4 flex-shrink-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[var(--radix-dropdown-menu-trigger-width)] sm:w-60 max-h-80 overflow-y-auto p-1">
              <DropdownMenuItem onClick={() => setSelectedClass("")} className="text-sm">
                All Classes
              </DropdownMenuItem>
              <DropdownMenuSeparator />

              <div className="py-1">
                <DropdownMenuItem
                  className="cursor-pointer p-2 hover:bg-accent text-sm"
                  onClick={() => toggleGroup('lower')}
                  onSelect={(e) => e.preventDefault()}
                >
                  <span className="flex items-center justify-between w-full font-medium">
                    <span>Classes 1-5</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedGroups.lower ? 'rotate-180' : ''}`} />
                  </span>
                </DropdownMenuItem>
                {expandedGroups.lower && lowerClasses.length > 0 && (
                  <div className="pl-4 sm:pl-6 space-y-0.5 animate-in slide-in-from-top-2 duration-200">
                    {lowerClasses.map((cls) => (
                      <DropdownMenuItem
                        key={cls}
                        className="cursor-pointer p-1 pl-3 -mx-1 hover:bg-accent text-sm"
                        onClick={() => setSelectedClass(cls)}
                      >
                        {cls}
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </div>

              <DropdownMenuSeparator />

              <div className="py-1">
                <DropdownMenuItem
                  className="cursor-pointer p-2 hover:bg-accent text-sm"
                  onClick={() => toggleGroup('upper')}
                  onSelect={(e) => e.preventDefault()}
                >
                  <span className="flex items-center justify-between w-full font-medium">
                    <span>Classes 6-12</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedGroups.upper ? 'rotate-180' : ''}`} />
                  </span>
                </DropdownMenuItem>
                {expandedGroups.upper && upperClasses.length > 0 && (
                  <div className="pl-4 sm:pl-6 space-y-0.5 animate-in slide-in-from-top-2 duration-200">
                    {upperClasses.map((cls) => (
                      <DropdownMenuItem
                        key={cls}
                        className="cursor-pointer p-1 pl-3 -mx-1 hover:bg-accent text-sm"
                        onClick={() => setSelectedClass(cls)}
                      >
                        {cls}
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Total Parents Box - Responsive */}
          <div className="flex items-center justify-between bg-primary/10 border border-primary/20 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl w-full sm:w-auto sm:min-w-[180px] md:min-w-[192px] h-10 sm:h-12">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="text-left flex-1 sm:flex-none">
                <p className="text-xs uppercase tracking-wide text-primary/70">
                  Total Parents
                </p>
                <p className="text-lg sm:text-xl font-bold text-primary">
                  {filteredParents.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading / Error States - Responsive */}
      {loading && (
        <div className="text-center py-6 sm:py-8">
          <p className="text-sm sm:text-base text-muted-foreground">Loading parents...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-6 sm:py-8">
          <p className="text-sm sm:text-base text-destructive">Error loading parents: {error}</p>
        </div>
      )}

      {/* Parent Cards - Responsive */}
      {!loading && !error && (
        <>
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
            Showing {filteredParents.length} parent
            {filteredParents.length !== 1 ? "s" : ""}{" "}
            {selectedClass === ""
              ? "across all classes"
              : `in ${selectedClass}`}
          </p>

          {filteredParents.length === 0 ? (
            <Card className="p-8 sm:p-12 text-center">
              <p className="text-sm sm:text-base text-muted-foreground">
                No parents found for this class.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
              {filteredParents.map((parent) => (
                <Card
                  key={parent.id}
                  className="p-4 sm:p-5 md:p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleCardClick(parent)}
                >
                  <div className="space-y-3 sm:space-y-4">
                    {/* Parent Header - Responsive */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-primary/20 flex-shrink-0">
                          {parent.profilePicture ? (
                            <img
                              src={parent.profilePicture}
                              alt={parent.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                              <UserCircle className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                            {parent.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            {parent.children.length}{" "}
                            {parent.children.length === 1 ? "child" : "children"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Contact Info - Responsive */}
                    <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span className="truncate">{parent.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span>{parent.phone}</span>
                      </div>
                    </div>

                    {/* Children List - Responsive */}
                    <div className="pt-3 sm:pt-4 border-t border-border">
                      <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1.5 sm:mb-2">
                        Children
                      </p>
                      <div className="space-y-1">
                        {parent.children.map((child, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="text-xs sm:text-sm text-foreground truncate">
                              {child.name}
                            </span>
                            <Badge variant="secondary" className="text-xs flex-shrink-0">
                              {child.class}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <ParentDetailDialog
        parent={selectedParent}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        allStudents={students}
      />
    </div>
  );
};

export default Parents;
