import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Mail,
    Phone,
    User,
    Clock,
    MessageSquare,
    Filter,
    CheckCircle2,
    Clock3,
    Loader2,
    ExternalLink
} from "lucide-react";
import { toast } from "sonner";
import api from "../lib/axios";

const ContactRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [detailDialogOpen, setDetailDialogOpen] = useState(false);
    const [filterStatus, setFilterStatus] = useState("");
    const [updating, setUpdating] = useState(false);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const url = filterStatus
                ? `/admin/contact-requests?status=${filterStatus}`
                : '/admin/contact-requests';
            const response = await api.get(url);
            if (response.data.success) {
                setRequests(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching contact requests:", error);
            toast.error("Failed to load contact requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [filterStatus]);

    const handleUpdateStatus = async (id, newStatus) => {
        setUpdating(true);
        try {
            const response = await api.patch(`/admin/contact-requests/${id}`, {
                status: newStatus
            });
            if (response.data.success) {
                toast.success("Status updated successfully");
                fetchRequests();
                if (selectedRequest && selectedRequest._id === id) {
                    setSelectedRequest({ ...selectedRequest, status: newStatus });
                }
            }
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Failed to update status");
        } finally {
            setUpdating(false);
        }
    };

    const openDetails = (request) => {
        setSelectedRequest(request);
        setDetailDialogOpen(true);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'new':
                return <Badge className="bg-blue-500 text-white hover:bg-blue-600">New</Badge>;
            case 'contacted':
                return <Badge className="bg-purple-500 text-white hover:bg-purple-600">Contacted</Badge>;
            case 'in-progress':
                return <Badge className="bg-orange-500 text-white hover:bg-orange-600">In Progress</Badge>;
            case 'closed':
                return <Badge className="bg-green-500 text-white hover:bg-green-600">Closed</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-foreground">Contact Requests</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage inquiries from the landing page
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <select
                        className="bg-background border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="">All Status</option>
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="in-progress">In Progress</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                    <p className="text-muted-foreground">Loading requests...</p>
                </div>
            ) : requests.length === 0 ? (
                <Card className="p-12 text-center">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <Mail className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold">No requests found</h3>
                    <p className="text-muted-foreground mt-2">
                        No contact submissions match your criteria at this time.
                    </p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {requests.map((request) => (
                        <Card
                            key={request._id}
                            className={`p-6 hover:shadow-lg transition-all cursor-pointer border-t-4 ${request.status === 'new' ? 'border-t-blue-500 shadow-blue-500/5' : 'border-t-transparent'
                                }`}
                            onClick={() => openDetails(request)}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                        <User className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-foreground line-clamp-1">
                                            {request.firstName} {request.lastName}
                                        </h3>
                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(request.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                {getStatusBadge(request.status)}
                            </div>

                            <div className="space-y-2.5 mb-6">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="w-4 h-4 flex-shrink-0" />
                                    <span className="truncate">{request.email}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Phone className="w-4 h-4 flex-shrink-0" />
                                    <span>{request.phone}</span>
                                </div>
                                <div className="flex items-start gap-2 text-sm text-muted-foreground mt-4">
                                    <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <p className="line-clamp-2 italic">"{request.message}"</p>
                                </div>
                            </div>

                            <div className="pt-4 border-t flex justify-between items-center">
                                <Button variant="ghost" size="sm" className="text-xs h-8">
                                    View Details
                                </Button>
                                {request.status === 'new' && (
                                    <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-200">
                                        Action Required
                                    </Badge>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Detail Dialog */}
            <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                            <User className="w-6 h-6 text-primary" />
                            Contact Request Details
                        </DialogTitle>
                    </DialogHeader>

                    {selectedRequest && (
                        <div className="space-y-6 py-4">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground font-medium">Name</p>
                                    <p className="text-lg font-bold">{selectedRequest.firstName} {selectedRequest.lastName}</p>
                                </div>
                                <div className="space-y-1 text-right">
                                    <p className="text-sm text-muted-foreground font-medium">Status</p>
                                    <div className="flex justify-end mt-1">
                                        {getStatusBadge(selectedRequest.status)}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/40 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-background flex items-center justify-center shadow-sm">
                                        <Mail className="w-4 h-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Email Address</p>
                                        <p className="text-sm font-medium">{selectedRequest.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-background flex items-center justify-center shadow-sm">
                                        <Phone className="w-4 h-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Phone Number</p>
                                        <p className="text-sm font-medium">{selectedRequest.phone}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-background flex items-center justify-center shadow-sm">
                                        <Clock3 className="w-4 h-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Submitted Date</p>
                                        <p className="text-sm font-medium">{new Date(selectedRequest.createdAt).toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-background flex items-center justify-center shadow-sm">
                                        <ExternalLink className="w-4 h-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Source</p>
                                        <p className="text-sm font-medium">{selectedRequest.source}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-sm font-bold flex items-center gap-2">
                                    <MessageSquare className="w-4 h-4 text-primary" />
                                    Message
                                </p>
                                <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl italic text-foreground/90 leading-relaxed">
                                    "{selectedRequest.message}"
                                </div>
                            </div>

                            <div className="pt-4 border-t">
                                <p className="text-sm font-bold mb-4">Update Status</p>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    {[
                                        { val: 'new', label: 'New', color: 'hover:bg-blue-50 border-blue-200' },
                                        { val: 'contacted', label: 'Contacted', color: 'hover:bg-purple-50 border-purple-200' },
                                        { val: 'in-progress', label: 'In-Progress', color: 'hover:bg-orange-50 border-orange-200' },
                                        { val: 'closed', label: 'Closed', color: 'hover:bg-green-50 border-green-200' }
                                    ].map((s) => (
                                        <Button
                                            key={s.val}
                                            variant={selectedRequest.status === s.val ? "default" : "outline"}
                                            className={`h-9 text-xs font-semibold ${selectedRequest.status !== s.val ? s.color : ''}`}
                                            onClick={() => handleUpdateStatus(selectedRequest._id, s.val)}
                                            disabled={updating}
                                        >
                                            {updating && selectedRequest.status === s.val && <Loader2 className="w-3 h-3 animate-spin mr-1" />}
                                            {s.label}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setDetailDialogOpen(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ContactRequests;
