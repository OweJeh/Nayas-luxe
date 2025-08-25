import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Users, Calendar, CheckCircle, XCircle, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Apprenticeship {
  id: string;
  title: string;
  description: string;
  duration_weeks: number;
  max_capacity: number;
  price: number;
  requirements: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Application {
  id: string;
  apprenticeship_id: string;
  applicant_id: string;
  full_name: string;
  email: string;
  phone: string;
  motivation_letter: string;
  experience_level: string;
  status: string;
  applied_at: string;
  reviewed_at: string;
  reviewed_by: string;
  notes: string;
  apprenticeships: {
    title: string;
  };
}

const ApprenticeshipManager = () => {
  const { toast } = useToast();
  const [apprenticeships, setApprenticeships] = useState<Apprenticeship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [editingCourse, setEditingCourse] = useState<string | null>(null);
  const [newCourse, setNewCourse] = useState({
    title: "",
    description: "",
    duration_weeks: 12,
    max_capacity: 10,
    price: 0,
    requirements: ""
  });

  useEffect(() => {
    fetchApprenticeships();
    fetchApplications();
  }, []);

  const fetchApprenticeships = async () => {
    try {
      const { data, error } = await supabase
        .from('apprenticeships')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching apprenticeships:', error);
        return;
      }

      setApprenticeships(data || []);
    } catch (error) {
      console.error('Error fetching apprenticeships:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('apprenticeship_applications')
        .select(`
          *,
          apprenticeships (title)
        `)
        .order('applied_at', { ascending: false });

      if (error) {
        console.error('Error fetching applications:', error);
        return;
      }

      setApplications(data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const createCourse = async () => {
    if (!newCourse.title || !newCourse.description || newCourse.price <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('apprenticeships')
        .insert([newCourse]);

      if (error) {
        console.error('Error creating course:', error);
        toast({
          title: "Error",
          description: "Failed to create apprenticeship course",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Course Created",
        description: `${newCourse.title} has been added successfully`
      });

      setNewCourse({
        title: "",
        description: "",
        duration_weeks: 12,
        max_capacity: 10,
        price: 0,
        requirements: ""
      });
      setIsAddingCourse(false);
      fetchApprenticeships();
    } catch (error) {
      console.error('Error creating course:', error);
    }
  };

  const toggleCourseStatus = async (courseId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('apprenticeships')
        .update({ is_active: !isActive })
        .eq('id', courseId);

      if (error) {
        console.error('Error updating course status:', error);
        toast({
          title: "Error",
          description: "Failed to update course status",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Status Updated",
        description: `Course has been ${!isActive ? 'activated' : 'deactivated'}`
      });

      fetchApprenticeships();
    } catch (error) {
      console.error('Error updating course status:', error);
    }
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

      if (error) {
        console.error('Error updating application status:', error);
        toast({
          title: "Error",
          description: "Failed to update application status",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Application Updated",
        description: `Application has been ${newStatus}`
      });

      fetchApplications();
    } catch (error) {
      console.error('Error updating application status:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending", icon: Clock },
      approved: { variant: "default" as const, label: "Approved", icon: CheckCircle },
      rejected: { variant: "destructive" as const, label: "Rejected", icon: XCircle },
      completed: { variant: "outline" as const, label: "Completed", icon: CheckCircle }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const IconComponent = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center">
        <IconComponent className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  return (
    <Tabs defaultValue="courses" className="space-y-6">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="courses">Courses</TabsTrigger>
        <TabsTrigger value="applications">Applications</TabsTrigger>
      </TabsList>

      {/* Courses Tab */}
      <TabsContent value="courses">
        <Card className="card-luxury">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="font-playfair text-luxury-black">Apprenticeship Courses</CardTitle>
                <CardDescription className="font-inter">
                  Manage available apprenticeship programs
                </CardDescription>
              </div>
              <Button 
                onClick={() => setIsAddingCourse(true)}
                className="btn-luxury"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Course
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isAddingCourse && (
              <div className="mb-6 p-4 border border-luxury-gold/20 rounded-lg bg-luxury-gold/5">
                <h4 className="font-playfair font-semibold text-luxury-black mb-4">Add New Course</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Course Title</Label>
                    <Input
                      id="title"
                      value={newCourse.title}
                      onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                      placeholder="e.g., Advanced Nail Art"
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Price (₵)</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      value={newCourse.price || ''}
                      onChange={(e) => setNewCourse({ ...newCourse, price: parseInt(e.target.value) || 0 })}
                      placeholder="Course fee in cedis"
                    />
                  </div>
                  <div>
                    <Label htmlFor="duration">Duration (weeks)</Label>
                    <Input
                      id="duration"
                      type="number"
                      min="1"
                      value={newCourse.duration_weeks}
                      onChange={(e) => setNewCourse({ ...newCourse, duration_weeks: parseInt(e.target.value) || 12 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="capacity">Max Capacity</Label>
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      value={newCourse.max_capacity}
                      onChange={(e) => setNewCourse({ ...newCourse, max_capacity: parseInt(e.target.value) || 10 })}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newCourse.description}
                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                    placeholder="Course description and what students will learn"
                    rows={3}
                  />
                </div>
                <div className="mt-4">
                  <Label htmlFor="requirements">Requirements</Label>
                  <Textarea
                    id="requirements"
                    value={newCourse.requirements}
                    onChange={(e) => setNewCourse({ ...newCourse, requirements: e.target.value })}
                    placeholder="Prerequisites and requirements for the course"
                    rows={2}
                  />
                </div>
                <div className="mt-4 flex space-x-2">
                  <Button onClick={createCourse} className="btn-luxury">
                    Create Course
                  </Button>
                  <Button onClick={() => setIsAddingCourse(false)} variant="outline">
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apprenticeships.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{course.title}</div>
                          <div className="text-sm text-luxury-black/70">
                            {course.description?.substring(0, 50)}...
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{course.duration_weeks} weeks</TableCell>
                      <TableCell>{course.max_capacity} students</TableCell>
                      <TableCell className="font-playfair font-semibold text-luxury-gold">
                        ₵{course.price}
                      </TableCell>
                      <TableCell>
                        <Badge variant={course.is_active ? "default" : "secondary"}>
                          {course.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleCourseStatus(course.id, course.is_active)}
                            className="bg-white border-luxury-gold/20"
                          >
                            {course.is_active ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {apprenticeships.length === 0 && (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
                <p className="font-inter text-luxury-black/70">No apprenticeship courses created yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Applications Tab */}
      <TabsContent value="applications">
        <Card className="card-luxury">
          <CardHeader>
            <CardTitle className="font-playfair text-luxury-black">Application Management</CardTitle>
            <CardDescription className="font-inter">
              Review and manage apprenticeship applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Course</TableHead>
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
                          {application.phone && (
                            <div className="text-sm text-luxury-black/70">{application.phone}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{application.apprenticeships?.title}</TableCell>
                      <TableCell className="capitalize">{application.experience_level}</TableCell>
                      <TableCell>
                        {new Date(application.applied_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(application.status)}
                      </TableCell>
                      <TableCell>
                        {application.status === 'pending' && (
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateApplicationStatus(application.id, 'approved')}
                              className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Approve
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateApplicationStatus(application.id, 'rejected')}
                              className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {applications.length === 0 && (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
                <p className="font-inter text-luxury-black/70">No applications received yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};

export default ApprenticeshipManager;