import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Users, Star, CheckCircle, XCircle, User } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { NotificationCenter } from "@/components/NotificationCenter";

interface Appointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  price: number;
  client: { full_name: string };
  services: { name: string; category: string };
}

interface StaffStats {
  assignedBookings: number;
  completedToday: number;
  pendingApprovals: number;
}

const StaffDashboard = () => {
  const { isSignedIn, isStaff, isLoading, profile } = useAuth();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<StaffStats>({
    assignedBookings: 0,
    completedToday: 0,
    pendingApprovals: 0
  });
  const [loading, setLoading] = useState(true);

  // Redirect if not staff or on page refresh
  if (!isLoading && (!isSignedIn || !isStaff)) {
    return <Navigate to="/" replace />;
  }

  useEffect(() => {
    if (isStaff) {
      fetchAppointments();
    }
  }, [isStaff]);

  const fetchAppointments = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          price,
          staff_id,
          profiles!appointments_client_id_fkey (
            full_name
          ),
          services!appointments_service_id_fkey (
            name,
            category
          )
        `)
        .or(`staff_id.eq.${userData.user.id},staff_id.is.null`)
        .order('appointment_date', { ascending: true });

      if (error) {
        console.error('Error fetching appointments:', error);
        return;
      }

      // Transform the data to match the expected interface
      const transformedData = data?.map(item => ({
        id: item.id,
        appointment_date: item.appointment_date,
        appointment_time: item.appointment_time,
        status: item.status,
        price: item.price,
        client: item.profiles,
        services: item.services
      })) || [];

      setAppointments(transformedData);
      calculateStats(transformedData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setLoading(false);
    }
  };

  const calculateStats = (appointments: Appointment[]) => {
    const today = new Date().toISOString().split('T')[0];
    
    const assignedBookings = appointments.length;
    const completedToday = appointments.filter(apt => 
      apt.appointment_date === today && apt.status === 'completed'
    ).length;
    const pendingApprovals = appointments.filter(apt => 
      apt.status === 'pending'
    ).length;

    setStats({
      assignedBookings,
      completedToday,
      pendingApprovals
    });
  };

  const updateAppointmentStatus = async (appointmentId: string, newStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled') => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      // Get the current appointment to check if it's assigned
      const { data: appointment } = await supabase
        .from('appointments')
        .select('staff_id')
        .eq('id', appointmentId)
        .single();

      // If unassigned, assign to current staff member
      const updateData: any = { status: newStatus };
      if (!appointment?.staff_id) {
        updateData.staff_id = userData.user.id;
      }

      const { error } = await supabase
        .from('appointments')
        .update(updateData)
        .eq('id', appointmentId);

      if (error) {
        console.error('Error updating appointment status:', error);
        toast({
          title: "Error",
          description: "Failed to update appointment status",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Status Updated",
        description: `Appointment status has been updated to ${newStatus}`
      });

      fetchAppointments(); // Refresh data
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending", icon: Clock },
      confirmed: { variant: "default" as const, label: "Confirmed", icon: CheckCircle },
      completed: { variant: "outline" as const, label: "Completed", icon: CheckCircle },
      cancelled: { variant: "destructive" as const, label: "Cancelled", icon: XCircle }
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

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-luxury-cream">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-playfair text-4xl font-bold text-luxury-black mb-2">
                  Welcome, {profile?.full_name?.split(' ')[0]}! 👋
                </h1>
                <p className="font-inter text-luxury-black/70">
                  Staff Dashboard - Manage bookings and provide excellent service
                </p>
              </div>
              <NotificationCenter />
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="card-luxury">
              <CardHeader className="pb-2">
                <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                  My Bookings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-playfair font-bold text-luxury-black">
                  {stats.assignedBookings}
                </div>
                <p className="text-sm text-luxury-black/70">Total assigned</p>
              </CardContent>
            </Card>

            <Card className="card-luxury">
              <CardHeader className="pb-2">
                <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                  Completed Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-playfair font-bold text-luxury-black">
                  {stats.completedToday}
                </div>
                <p className="text-sm text-luxury-black/70">Services completed</p>
              </CardContent>
            </Card>

            <Card className="card-luxury">
              <CardHeader className="pb-2">
                <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-orange-600" />
                  Pending Approval
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-playfair font-bold text-luxury-black">
                  {stats.pendingApprovals}
                </div>
                <p className="text-sm text-luxury-black/70">Awaiting confirmation</p>
              </CardContent>
            </Card>
          </div>

          {/* Appointments Management */}
          <Card className="card-luxury">
            <CardHeader>
              <CardTitle className="font-playfair text-luxury-black">Appointment Management</CardTitle>
              <CardDescription className="font-inter">
                Approve bookings, update status, and manage customer appointments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-2 text-luxury-gold" />
                            {appointment.client?.full_name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{appointment.services.name}</div>
                            <div className="text-sm text-luxury-black/70 capitalize">
                              {appointment.services.category}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(appointment.appointment_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {appointment.appointment_time}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(appointment.status)}
                        </TableCell>
                        <TableCell className="font-playfair font-semibold text-luxury-gold">
                          ₵{appointment.price}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={appointment.status}
                            onValueChange={(newStatus) => updateAppointmentStatus(appointment.id, newStatus as 'pending' | 'confirmed' | 'completed' | 'cancelled')}
                          >
                            <SelectTrigger className="w-32 bg-white border-luxury-gold/20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white border border-luxury-gold/20">
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {appointments.length === 0 && (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
                  <p className="font-inter text-luxury-black/70">No appointments assigned yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default StaffDashboard;