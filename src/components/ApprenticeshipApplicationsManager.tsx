import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Eye, 
  Mail, 
  Phone, 
  User, 
  Calendar, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  GraduationCap,
  Star,
  Users,
  MessageSquare,
  Filter,
  Search
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Application {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  experience_level: string;
  motivation_letter: string;
  notes?: string;
  status: string;
  applied_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  apprenticeships: {
    title: string;
    duration_weeks: number;
    price: number;
  };
  profiles?: {
    full_name: string;
  };
}

interface ApplicationStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  under_review: number;
}

const ApprenticeshipApplicationsManager = () => {
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState<ApplicationStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    under_review: 0
  });

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    filterApplications();
    calculateStats();
  }, [applications, filterStatus, searchQuery]);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('apprenticeship_applications')
        .select(`
          *,
          apprenticeships (
            title,
            duration_weeks,
            price
          ),
          profiles!apprenticeship_applications_reviewed_by_fkey (
            full_name
          )
        `)
        .order('applied_at', { ascending: false });

      if (error) {
        console.error('Error fetching applications:', error);
        return;
      }

      setApplications(data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = applications;

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter(app => app.status === filterStatus);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(app => {
        const appr = normalizeApprenticeship(app.apprenticeships);
        return (
          app.full_name.toLowerCase().includes(query) ||
          app.email.toLowerCase().includes(query) ||
          (appr.title || "").toLowerCase().includes(query) ||
          app.experience_level.toLowerCase().includes(query)
        );
      });
    }

    setFilteredApplications(filtered);
  };

  const calculateStats = () => {
    const stats = applications.reduce((acc, app) => {
      acc.total++;
      acc[app.status as keyof ApplicationStats]++;
      return acc;
    }, {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      under_review: 0
    });

    setStats(stats);
  };

  const updateApplicationStatus = async (applicationId: string, newStatus: string, notes?: string) => {
    try {
      const { error } = await supabase
        .from('apprenticeship_applications')
        .update({ 
          status: newStatus,
          reviewed_at: new Date().toISOString(),
          notes: notes || null
        })
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "Application Updated",
        description: `Application status has been updated to ${newStatus}`
      });

      fetchApplications();
      setReviewNotes("");
    } catch (error) {
      console.error('Error updating application status:', error);
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending", icon: Clock, color: "text-yellow-600" },
      under_review: { variant: "default" as const, label: "Under Review", icon: Eye, color: "text-blue-600" },
      approved: { variant: "outline" as const, label: "Approved", icon: CheckCircle, color: "text-green-600" },
      rejected: { variant: "destructive" as const, label: "Rejected", icon: XCircle, color: "text-red-600" }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const IconComponent = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center">
        <IconComponent className={`h-3 w-3 mr-1 ${config.color}`} />
        {config.label}
      </Badge>
    );
  };

  const getExperienceLabel = (level: string) => {
    const labels = {
      beginner: "Complete Beginner",
      some_experience: "Some Experience", 
      intermediate: "Intermediate",
      advanced: "Advanced"
    };
    return labels[level as keyof typeof labels] || level;
  };

  const normalizeApprenticeship = (appr: any) => {
    if (!appr) return { title: "Unknown", duration_weeks: 0, price: 0 };
    if (Array.isArray(appr)) return appr[0] || { title: "Unknown", duration_weeks: 0, price: 0 };
    return appr;
  };

  const getExperienceBadge = (level: string) => {
    const config = {
      beginner: { variant: "secondary" as const, stars: 1 },
      some_experience: { variant: "default" as const, stars: 2 },
      intermediate: { variant: "outline" as const, stars: 3 },
      advanced: { variant: "destructive" as const, stars: 4 }
    };

    const levelConfig = config[level as keyof typeof config] || config.beginner;
    
    return (
      <Badge variant={levelConfig.variant} className="flex items-center">
        <Star className="h-3 w-3 mr-1" />
        {getExperienceLabel(level)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="card-luxury">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-luxury-black/70">Total</p>
                <p className="text-2xl font-bold text-luxury-black">{stats.total}</p>
              </div>
              <Users className="h-8 w-8 text-luxury-gold" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-luxury">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-luxury">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Review</p>
                <p className="text-2xl font-bold text-blue-600">{stats.under_review}</p>
              </div>
              <Eye className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-luxury">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-luxury">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Applications Management */}
      <Card className="card-luxury">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="font-playfair text-luxury-black flex items-center">
                <GraduationCap className="h-6 w-6 mr-2 text-luxury-gold" />
                Apprenticeship Applications
              </CardTitle>
              <CardDescription className="font-inter">
                Comprehensive review and management of student applications
              </CardDescription>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-luxury-gold" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 flex-1">
              <Search className="h-4 w-4 text-luxury-gold" />
              <Input
                placeholder="Search by name, email, course, or experience level..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md"
              />
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Program Details</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Application Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApplications.map((application) => (
                  <TableRow key={application.id} className="hover:bg-luxury-cream/50">
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium flex items-center">
                          <User className="h-4 w-4 mr-2 text-luxury-gold" />
                          {application.full_name}
                        </div>
                        <div className="text-sm text-luxury-black/70 flex items-center">
                          <Mail className="h-3 w-3 mr-1" />
                          {application.email}
                        </div>
                        {application.phone && (
                          <div className="text-sm text-luxury-black/70 flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {application.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{normalizeApprenticeship(application.apprenticeships).title}</div>
                        <div className="text-sm text-luxury-black/70">
                          {normalizeApprenticeship(application.apprenticeships).duration_weeks} weeks • ₵{normalizeApprenticeship(application.apprenticeships).price}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      {getExperienceBadge(application.experience_level)}
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <Calendar className="h-4 w-4 mr-2 text-luxury-gold" />
                        {new Date(application.applied_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                        <div className="text-xs text-luxury-black/50 ml-2">
                          {new Date(application.applied_at).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      {getStatusBadge(application.status)}
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedApplication(application)}
                              className="bg-luxury-gold/10 hover:bg-luxury-gold/20"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="font-playfair text-xl">
                                Application Review: {selectedApplication?.full_name}
                              </DialogTitle>
                              <DialogDescription className="font-inter">
                                Detailed review for {selectedApplication ? normalizeApprenticeship(selectedApplication.apprenticeships).title : ""}
                              </DialogDescription>
                            </DialogHeader>
                            
                            {selectedApplication && (
                              <Tabs defaultValue="details" className="space-y-4">
                                <TabsList className="grid w-full grid-cols-3">
                                  <TabsTrigger value="details">Details</TabsTrigger>
                                  <TabsTrigger value="motivation">Motivation</TabsTrigger>
                                  <TabsTrigger value="review">Review</TabsTrigger>
                                </TabsList>

                                <TabsContent value="details" className="space-y-4">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Card>
                                      <CardHeader className="pb-3">
                                        <CardTitle className="font-inter text-base flex items-center">
                                          <User className="h-4 w-4 mr-2 text-luxury-gold" />
                                          Personal Information
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent className="space-y-3">
                                        <div className="flex justify-between">
                                          <span className="font-medium">Full Name:</span>
                                          <span>{selectedApplication.full_name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="font-medium">Email:</span>
                                          <span className="text-sm">{selectedApplication.email}</span>
                                        </div>
                                        {selectedApplication.phone && (
                                          <div className="flex justify-between">
                                            <span className="font-medium">Phone:</span>
                                            <span>{selectedApplication.phone}</span>
                                          </div>
                                        )}
                                        <div className="flex justify-between">
                                          <span className="font-medium">Experience:</span>
                                          {getExperienceBadge(selectedApplication.experience_level)}
                                        </div>
                                      </CardContent>
                                    </Card>

                                    <Card>
                                      <CardHeader className="pb-3">
                                        <CardTitle className="font-inter text-base flex items-center">
                                          <GraduationCap className="h-4 w-4 mr-2 text-luxury-gold" />
                                          Program Information
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent className="space-y-3">
                                        <div className="flex justify-between">
                                          <span className="font-medium">Course:</span>
                                          <span className="font-semibold">{normalizeApprenticeship(selectedApplication.apprenticeships).title}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="font-medium">Duration:</span>
                                          <span>{normalizeApprenticeship(selectedApplication.apprenticeships).duration_weeks} weeks</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="font-medium">Fee:</span>
                                          <span className="font-semibold text-luxury-gold">₵{normalizeApprenticeship(selectedApplication.apprenticeships).price}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="font-medium">Applied:</span>
                                          <span>{new Date(selectedApplication.applied_at).toLocaleDateString()}</span>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </div>
                                </TabsContent>

                                <TabsContent value="motivation">
                                  <Card>
                                    <CardHeader>
                                      <CardTitle className="font-inter text-base flex items-center">
                                        <FileText className="h-4 w-4 mr-2 text-luxury-gold" />
                                        Motivation Letter
                                      </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <ScrollArea className="h-64 w-full rounded-md border p-4">
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                          {selectedApplication.motivation_letter}
                                        </p>
                                      </ScrollArea>
                                    </CardContent>
                                  </Card>
                                </TabsContent>

                                <TabsContent value="review" className="space-y-4">
                                  <div className="grid grid-cols-1 gap-4">
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="font-inter text-base">Current Status</CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="flex items-center justify-between mb-4">
                                          <span>Status:</span>
                                          {getStatusBadge(selectedApplication.status)}
                                        </div>
                                        {selectedApplication.reviewed_at && (
                                          <div className="text-sm text-luxury-black/70">
                                            Reviewed on: {new Date(selectedApplication.reviewed_at).toLocaleDateString()}
                                          </div>
                                        )}
                                      </CardContent>
                                    </Card>

                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="font-inter text-base">Update Application</CardTitle>
                                      </CardHeader>
                                      <CardContent className="space-y-4">
                                        <div>
                                          <Label htmlFor="review-notes">Review Notes (Optional)</Label>
                                          <Textarea
                                            id="review-notes"
                                            placeholder="Add any notes about this application review..."
                                            value={reviewNotes}
                                            onChange={(e) => setReviewNotes(e.target.value)}
                                            rows={3}
                                          />
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                          <Button
                                            onClick={() => updateApplicationStatus(selectedApplication.id, 'under_review', reviewNotes)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white"
                                          >
                                            <Eye className="h-4 w-4 mr-2" />
                                            Mark Under Review
                                          </Button>
                                          <Button
                                            onClick={() => updateApplicationStatus(selectedApplication.id, 'approved', reviewNotes)}
                                            className="bg-green-600 hover:bg-green-700 text-white"
                                          >
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Approve Application
                                          </Button>
                                          <Button
                                            onClick={() => updateApplicationStatus(selectedApplication.id, 'rejected', reviewNotes)}
                                            className="bg-red-600 hover:bg-red-700 text-white"
                                          >
                                            <XCircle className="h-4 w-4 mr-2" />
                                            Reject Application
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>

                                    {selectedApplication.notes && (
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="font-inter text-base flex items-center">
                                            <MessageSquare className="h-4 w-4 mr-2" />
                                            Previous Notes
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <p className="text-sm leading-relaxed whitespace-pre-wrap bg-luxury-cream/50 p-3 rounded">
                                            {selectedApplication.notes}
                                          </p>
                                        </CardContent>
                                      </Card>
                                    )}
                                  </div>
                                </TabsContent>
                              </Tabs>
                            )}
                          </DialogContent>
                        </Dialog>

                        <Select
                          value={application.status}
                          onValueChange={(newStatus) => updateApplicationStatus(application.id, newStatus)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="under_review">Review</SelectItem>
                            <SelectItem value="approved">Approve</SelectItem>
                            <SelectItem value="rejected">Reject</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredApplications.length === 0 && !loading && (
            <div className="text-center py-12">
              <GraduationCap className="h-16 w-16 text-luxury-gold/50 mx-auto mb-4" />
              <h3 className="font-playfair text-xl font-semibold text-luxury-black mb-2">
                {searchQuery || filterStatus !== "all" ? "No Matching Applications" : "No Applications Yet"}
              </h3>
              <p className="font-inter text-luxury-black/70 max-w-md mx-auto">
                {searchQuery || filterStatus !== "all" 
                  ? "Try adjusting your search criteria or filters to find applications."
                  : "Student applications will appear here once people start applying for apprenticeship programs."
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ApprenticeshipApplicationsManager;