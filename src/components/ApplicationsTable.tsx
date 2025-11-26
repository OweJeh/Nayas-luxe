import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Mail, Phone, User, Calendar, FileText, Trash2 } from "lucide-react";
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
  apprenticeships: {
    title: string;
  };
}

const ApplicationsTable = () => {
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('apprenticeship_applications')
        .select(`
          *,
          apprenticeships (
            title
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

  const updateApplicationStatus = async (applicationId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('apprenticeship_applications')
        .update({ 
          status: newStatus,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Application status has been updated to ${newStatus}`
      });

      fetchApplications();
    } catch (error) {
      console.error('Error updating application status:', error);
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive"
      });
    }
  };

  const deleteApplication = async (applicationId: string) => {
    if (!confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('apprenticeship_applications')
        .delete()
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "Application Deleted",
        description: "The application has been deleted successfully"
      });

      fetchApplications();
    } catch (error) {
      console.error('Error deleting application:', error);
      toast({
        title: "Error",
        description: "Failed to delete application",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending" },
      under_review: { variant: "default" as const, label: "Under Review" },
      accepted: { variant: "outline" as const, label: "Accepted" },
      rejected: { variant: "destructive" as const, label: "Rejected" }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <Badge variant={config.variant}>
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
    if (!appr) return { title: "Unknown" };
    if (Array.isArray(appr)) return appr[0] || { title: "Unknown" };
    return appr;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Applicant</TableHead>
              <TableHead>Program</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead>Applied</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((application) => (
              <TableRow key={application.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{application.full_name}</div>
                    <div className="text-sm text-luxury-black/70">{application.email}</div>
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  {normalizeApprenticeship(application.apprenticeships).title}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {getExperienceLabel(application.experience_level)}
                  </Badge>
                </TableCell>
                <TableCell>
                  {new Date(application.applied_at).toLocaleDateString()}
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
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="font-playfair">
                            Application Details
                          </DialogTitle>
                          <DialogDescription className="font-inter">
                            Review application for {normalizeApprenticeship(application.apprenticeships).title}
                          </DialogDescription>
                        </DialogHeader>
                        
                        {selectedApplication && (
                          <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="font-inter text-base flex items-center">
                                    <User className="h-4 w-4 mr-2" />
                                    Personal Information
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                  <div>
                                    <span className="font-medium">Name:</span> {selectedApplication.full_name}
                                  </div>
                                  <div className="flex items-center">
                                    <Mail className="h-4 w-4 mr-2 text-luxury-gold" />
                                    {selectedApplication.email}
                                  </div>
                                  {selectedApplication.phone && (
                                    <div className="flex items-center">
                                      <Phone className="h-4 w-4 mr-2 text-luxury-gold" />
                                      {selectedApplication.phone}
                                    </div>
                                  )}
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="font-inter text-base flex items-center">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Application Details
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                  <div>
                                    <span className="font-medium">Program:</span> {normalizeApprenticeship(selectedApplication.apprenticeships).title}
                                  </div>
                                  <div>
                                    <span className="font-medium">Experience:</span> {getExperienceLabel(selectedApplication.experience_level)}
                                  </div>
                                  <div>
                                    <span className="font-medium">Applied:</span> {new Date(selectedApplication.applied_at).toLocaleDateString()}
                                  </div>
                                  <div>
                                    <span className="font-medium">Status:</span> {getStatusBadge(selectedApplication.status)}
                                  </div>
                                </CardContent>
                              </Card>
                            </div>

                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="font-inter text-base flex items-center">
                                  <FileText className="h-4 w-4 mr-2" />
                                  Motivation Letter
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                  {selectedApplication.motivation_letter}
                                </p>
                              </CardContent>
                            </Card>

                            {selectedApplication.notes && (
                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="font-inter text-base">
                                    Additional Notes
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                    {selectedApplication.notes}
                                  </p>
                                </CardContent>
                              </Card>
                            )}

                            <div className="flex justify-center pt-4">
                              <Select
                                value={selectedApplication.status}
                                onValueChange={(newStatus) => {
                                  updateApplicationStatus(selectedApplication.id, newStatus);
                                  setSelectedApplication({ ...selectedApplication, status: newStatus });
                                }}
                              >
                                <SelectTrigger className="w-48">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="under_review">Under Review</SelectItem>
                                  <SelectItem value="accepted">Accepted</SelectItem>
                                  <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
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
                        <SelectItem value="accepted">Accept</SelectItem>
                        <SelectItem value="rejected">Reject</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteApplication(application.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {applications.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
            <h3 className="font-playfair text-xl font-semibold text-luxury-black mb-2">
              No Applications Yet
            </h3>
            <p className="font-inter text-luxury-black/70">
              Applications will appear here once people start applying for apprenticeships
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default ApplicationsTable;