import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Calendar, Settings, Trophy, DollarSign, TrendingUp, Trash2, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import ApprenticeshipManager from "@/components/ApprenticeshipManager";
import ApprenticeshipApplicationsManager from "@/components/ApprenticeshipApplicationsManager";
import ServicesManager from "@/components/ServicesManager";
import LoyaltyGiftManager from "@/components/LoyaltyGiftManager";
import LoyaltyRewardsManager from "@/components/LoyaltyRewardsManager";
import { NotificationCenter } from "@/components/NotificationCenter";

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  role: string;
  loyalty_points: number;
  phone?: string;
  created_at: string;
}

interface Appointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  price: number;
  client: { full_name: string };
  services: { name: string; category: string };
}

interface AdminStats {
  totalClients: number;
  totalBookings: number;
  totalLoyaltyPoints: number;
  monthlyRevenue: number;
}

const Admin = () => {
  const { isSignedIn, isAdmin, isLoading, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState<Profile[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalClients: 0,
    totalBookings: 0,
    totalLoyaltyPoints: 0,
    monthlyRevenue: 0
  });
  const [loyaltyRate, setLoyaltyRate] = useState("50");
  const [pointsRate, setPointsRate] = useState("10");
  const [loyaltyPolicyText, setLoyaltyPolicyText] = useState("");
  const [loyaltyRewardsText, setLoyaltyRewardsText] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAddress, setContactAddress] = useState("");
  const [bookingPolicy, setBookingPolicy] = useState<string>("24-hour advance booking required. Same-day appointments subject to availability.");
  const [loading, setLoading] = useState(true);

  // Redirect to homepage on page refresh
  useEffect(() => {
    const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const isReload = navigationEntries.length > 0 && navigationEntries[0].type === 'reload';
    
    if (isReload && window.location.pathname === '/admin') {
      window.location.replace('/');
    }
  }, []);

  if (!isLoading && (!isSignedIn || !isAdmin)) {
    return <Navigate to="/" replace />;
  }

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching users:', error);
        return;
      }

      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          price,
          created_at,
          profiles!appointments_client_id_fkey (
            full_name
          ),
          services!appointments_service_id_fkey (
            name,
            category
          )
        `)
        .order('created_at', { ascending: false });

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
        created_at: item.created_at,
        client: item.profiles,
        services: item.services
      })) || [];

      setAppointments(transformedData);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchSettings = async () => {
    try {
    const { data, error } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['points_per_booking', 'points_to_currency_rate', 'contact_email', 'contact_phone', 'contact_address', 'booking_policy', 'loyalty_policy_text', 'loyalty_rewards_text']);

      if (error) {
        console.error('Error fetching settings:', error);
        return;
      }

      const settingsMap = data?.reduce((acc, setting) => {
        acc[setting.key] = setting.value;
        return acc;
      }, {} as Record<string, string>) || {};

      setLoyaltyRate(settingsMap.points_per_booking || "50");
      setPointsRate(settingsMap.points_to_currency_rate || "10");
      setContactEmail(settingsMap.contact_email || "info@nayasluxe.com");
      setContactPhone(settingsMap.contact_phone || "+233 XX XXX XXXX");
      setContactAddress(settingsMap.contact_address || "123 Beauty Boulevard, Accra, Ghana");
      setBookingPolicy(settingsMap.booking_policy || "24-hour advance booking required. Same-day appointments subject to availability.");
      setLoyaltyPolicyText(settingsMap.loyalty_policy_text || "");
      setLoyaltyRewardsText(settingsMap.loyalty_rewards_text || "");
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const calculateStats = () => {
    const totalClients = users.filter(user => user.role === 'client').length;
    const totalBookings = appointments.length;
    const totalLoyaltyPoints = users.reduce((sum, user) => sum + user.loyalty_points, 0);
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = appointments
      .filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate.getMonth() === currentMonth && 
               aptDate.getFullYear() === currentYear &&
               apt.status === 'completed';
      })
      .reduce((sum, apt) => sum + apt.price, 0);

    setStats({
      totalClients,
      totalBookings,
      totalLoyaltyPoints,
      monthlyRevenue
    });
  };

  useEffect(() => {
    if (isAdmin) {
      Promise.all([
        fetchUsers(),
        fetchAppointments(),
        fetchSettings()
      ]).then(() => {
        setLoading(false);
      });
    }
  }, [isAdmin]);

  useEffect(() => {
    if (users.length > 0 && appointments.length > 0) {
      calculateStats();
    }
  }, [users, appointments]);

  // Whether there are any newly booked appointments (pending or confirmed)
  const hasBookedAppointments = appointments.some(a => a.status === 'pending' || a.status === 'confirmed');

  const updateUserRole = async (userId: string, newRole: 'client' | 'staff' | 'admin') => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('user_id', userId);

      if (error) {
        console.error('Error updating user role:', error);
        toast({
          title: "Error",
          description: "Failed to update user role",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Role Updated",
        description: `User role has been updated to ${newRole}`
      });

      fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const updateAppointmentStatus = async (appointmentId: string, newStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: newStatus })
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

      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  };

  const deleteAppointment = async (appointmentId: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId);

      if (error) {
        console.error('Error deleting appointment:', error);
        toast({
          title: "Error",
          description: "Failed to delete appointment",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Appointment Deleted",
        description: "The appointment has been successfully deleted"
      });

      fetchAppointments();
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const updateSettings = async () => {
    try {
      const updates = [
        { key: 'points_per_booking', value: loyaltyRate },
        { key: 'points_to_currency_rate', value: pointsRate },
        { key: 'booking_policy', value: bookingPolicy },
        { key: 'loyalty_policy_text', value: loyaltyPolicyText },
        { key: 'loyalty_rewards_text', value: loyaltyRewardsText },
        { key: 'contact_email', value: contactEmail },
        { key: 'contact_phone', value: contactPhone },
        { key: 'contact_address', value: contactAddress }
      ];

      for (const update of updates) {
        // Use upsert to create or update the setting row reliably
        const { error } = await supabase
          .from('settings')
          .upsert({ key: update.key, value: update.value, updated_at: new Date().toISOString() }, { onConflict: 'key' });

        if (error) {
          console.error('Error upserting setting:', update.key, error);
          throw error;
        }
      }

      // Refresh local state after updates
      await fetchSettings();

      // Notify other open tabs/components in case realtime messages don't propagate
      try {
        localStorage.setItem('nayas-settings-updated', Date.now().toString());
      } catch (e) {
        // ignore if storage unavailable
      }

      toast({
        title: "Settings Updated",
        description: "Loyalty point settings have been updated successfully"
      });
    } catch (error) {
      console.error('Error updating settings:', error);
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending" },
      confirmed: { variant: "default" as const, label: "Confirmed" },
      completed: { variant: "outline" as const, label: "Completed" },
      cancelled: { variant: "destructive" as const, label: "Cancelled" }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    );
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      client: { variant: "secondary" as const, label: "Client" },
      staff: { variant: "default" as const, label: "Staff" },
      admin: { variant: "destructive" as const, label: "Admin" }
    };

    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.client;
    
    return (
      <Badge variant={config.variant}>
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
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar 
                  className="h-16 w-16 sm:h-20 sm:w-20 cursor-pointer ring-2 ring-luxury-gold hover:ring-4 transition-all"
                  onClick={() => navigate('/admin/profile')}
                >
                  <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "Admin"} />
                  <AvatarFallback className="bg-luxury-gold text-white text-xl">
                    <User className="h-8 w-8" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-bold text-luxury-black mb-2">
                    Welcome, {profile?.full_name || "Admin"}
                  </h1>
                  <p className="font-inter text-sm sm:text-base text-luxury-black/70">
                    Manage users, appointments, and system settings
                  </p>
                  <Button 
                    variant="link" 
                    className="h-auto p-0 text-luxury-gold hover:text-luxury-gold/80"
                    onClick={() => navigate('/admin/profile')}
                  >
                    Edit Profile
                  </Button>
                </div>
              </div>
              <div className="self-start sm:self-auto">
                <NotificationCenter />
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="card-luxury">
              <CardHeader className="pb-2">
                <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                  <Users className="h-5 w-5 mr-2 text-luxury-gold" />
                  Total Clients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-playfair font-bold text-luxury-black">
                  {stats.totalClients}
                </div>
              </CardContent>
            </Card>

            <Card className="card-luxury">
              <CardHeader className="pb-2">
                <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-luxury-gold" />
                  Total Bookings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-playfair font-bold text-luxury-black">
                  {stats.totalBookings}
                </div>
              </CardContent>
            </Card>

            <Card className="card-luxury">
              <CardHeader className="pb-2">
                <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                  <Trophy className="h-5 w-5 mr-2 text-luxury-gold" />
                  Total Points
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-playfair font-bold text-luxury-black">
                  {stats.totalLoyaltyPoints.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card className="card-luxury">
              <CardHeader className="pb-2">
                <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                  <DollarSign className="h-5 w-5 mr-2 text-luxury-gold" />
                  Monthly Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-playfair font-bold text-luxury-black">
                  ₵{stats.monthlyRevenue}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="users" className="space-y-4 sm:space-y-6">
              <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 gap-1 h-auto p-1">
              <TabsTrigger value="users" className="text-xs sm:text-sm px-2 py-2">Users</TabsTrigger>
              <TabsTrigger value="appointments" className="text-xs sm:text-sm px-2 py-2">
                <span className="inline-flex items-center gap-2">
                  <span>Appts</span>
                  {hasBookedAppointments && (
                    <span className="inline-block h-2 w-2 rounded-full bg-red-600 ring-1 ring-white" aria-hidden="true" />
                  )}
                </span>
              </TabsTrigger>
              <TabsTrigger value="services" className="text-xs sm:text-sm px-2 py-2">Services</TabsTrigger>
              <TabsTrigger value="apprenticeships" className="text-xs sm:text-sm px-2 py-2">Training</TabsTrigger>
              <TabsTrigger value="loyalty" className="text-xs sm:text-sm px-2 py-2">Loyalty</TabsTrigger>
              <TabsTrigger value="settings" className="text-xs sm:text-sm px-2 py-2">Settings</TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="font-playfair text-luxury-black">User Management</CardTitle>
                  <CardDescription className="font-inter">
                    Manage user roles and view loyalty points
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[120px]">Name</TableHead>
                          <TableHead className="min-w-[70px]">Role</TableHead>
                          <TableHead className="min-w-[80px]">Points</TableHead>
                          <TableHead className="min-w-[90px] hidden lg:table-cell">Joined</TableHead>
                          <TableHead className="min-w-[80px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">
                              {user.full_name}
                            </TableCell>
                            <TableCell>
                              {getRoleBadge(user.role)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center">
                                <Trophy className="h-4 w-4 mr-1 text-luxury-gold" />
                                {user.loyalty_points}
                              </div>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {new Date(user.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={user.role}
                                onValueChange={(newRole) => updateUserRole(user.user_id, newRole as 'client' | 'staff' | 'admin')}
                              >
                                <SelectTrigger className="w-20 sm:w-24">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="client">Client</SelectItem>
                                  <SelectItem value="staff">Staff</SelectItem>
                                  <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appointments Tab */}
            <TabsContent value="appointments">
              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="font-playfair text-luxury-black">Appointment Management</CardTitle>
                  <CardDescription className="font-inter">
                    View and manage all appointments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[100px]">Client</TableHead>
                          <TableHead className="min-w-[120px]">Service</TableHead>
                          <TableHead className="min-w-[80px] hidden sm:table-cell">Date</TableHead>
                          <TableHead className="min-w-[70px] hidden sm:table-cell">Time</TableHead>
                          <TableHead className="min-w-[80px]">Status</TableHead>
                          <TableHead className="min-w-[70px] hidden lg:table-cell">Price</TableHead>
                          <TableHead className="min-w-[80px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {appointments.map((appointment) => (
                          <TableRow key={appointment.id}>
                            <TableCell className="font-medium">
                              {appointment.client?.full_name}
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium text-sm">{appointment.services.name}</div>
                                <div className="text-xs text-luxury-black/70 capitalize">
                                  {appointment.services.category}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm">
                              {new Date(appointment.appointment_date).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm">
                              {appointment.appointment_time}
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(appointment.status)}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell font-playfair font-semibold text-luxury-gold text-sm">
                              ₵{appointment.price}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Select
                                  value={appointment.status}
                                  onValueChange={(newStatus) => updateAppointmentStatus(appointment.id, newStatus as 'pending' | 'confirmed' | 'completed' | 'cancelled')}
                                >
                                  <SelectTrigger className="w-20 sm:w-28">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="confirmed">Confirmed</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  variant="destructive"
                                  size="icon"
                                  onClick={() => deleteAppointment(appointment.id)}
                                  className="h-8 w-8"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services">
              <ServicesManager />
            </TabsContent>

            {/* Apprenticeships Tab */}
            <TabsContent value="apprenticeships">
              <Tabs defaultValue="courses" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="courses">Courses</TabsTrigger>
                  <TabsTrigger value="applications">Applications</TabsTrigger>
                </TabsList>

                <TabsContent value="courses">
                  <ApprenticeshipManager />
                </TabsContent>

                <TabsContent value="applications">
                  <ApprenticeshipApplicationsManager />
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* Loyalty Tab */}
            <TabsContent value="loyalty">
              <div className="space-y-6">
                <LoyaltyGiftManager />
                <LoyaltyRewardsManager />
              </div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <div className="space-y-6">
                <Card className="card-luxury">
                  <CardHeader>
                    <CardTitle className="font-playfair text-luxury-black">Loyalty Points Settings</CardTitle>
                    <CardDescription className="font-inter">
                      Configure loyalty points rates and rewards
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="loyalty-rate" className="font-inter font-medium">
                          Points per booking
                        </Label>
                        <Input
                          id="loyalty-rate"
                          type="number"
                          value={loyaltyRate}
                          onChange={(e) => setLoyaltyRate(e.target.value)}
                          min="1"
                          max="100"
                        />
                        <p className="text-sm text-luxury-black/70 mt-1">
                          How many points customers earn per completed booking
                        </p>
                      </div>

                      <div>
                        <Label htmlFor="points-rate" className="font-inter font-medium">
                          Points needed for 1 GHS discount
                        </Label>
                        <Input
                          id="points-rate"
                          type="number"
                          value={pointsRate}
                          onChange={(e) => setPointsRate(e.target.value)}
                          min="1"
                          max="100"
                        />
                        <p className="text-sm text-luxury-black/70 mt-1">
                          How many points equal 1 GHS in discounts
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      <div>
                        <Label htmlFor="contact-email" className="font-inter font-medium">Contact Email</Label>
                        <Input id="contact-email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                        <p className="text-sm text-luxury-black/70 mt-1">Primary contact email shown across the site</p>
                      </div>

                      <div>
                        <Label htmlFor="contact-phone" className="font-inter font-medium">Contact Phone</Label>
                        <Input id="contact-phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                        <p className="text-sm text-luxury-black/70 mt-1">Primary phone/WhatsApp number shown across the site</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <Label htmlFor="contact-address" className="font-inter font-medium">Contact Address</Label>
                      <Input id="contact-address" value={contactAddress} onChange={(e) => setContactAddress(e.target.value)} />
                      <p className="text-sm text-luxury-black/70 mt-1">Business address for public contact page</p>
                    </div>

                    <div className="mt-4">
                      <Label htmlFor="booking-policy" className="font-inter font-medium">Booking Policy</Label>
                      <Textarea id="booking-policy" value={bookingPolicy} onChange={(e) => setBookingPolicy(e.target.value)} rows={4} className="w-full" />
                      <p className="text-sm text-luxury-black/70 mt-1">This policy text will be shown on the Services page and other booking-related screens.</p>
                    </div>

                    <div className="mt-4">
                      <Label htmlFor="loyalty-policy-text" className="font-inter font-medium">Loyalty Policy Text</Label>
                      <Textarea id="loyalty-policy-text" value={loyaltyPolicyText} onChange={(e) => setLoyaltyPolicyText(e.target.value)} rows={3} className="w-full" />
                      <p className="text-sm text-luxury-black/70 mt-1">This text appears under Policies on the Services page describing how loyalty works.</p>
                    </div>

                    <div className="mt-4">
                      <Label htmlFor="loyalty-rewards-text" className="font-inter font-medium">Loyalty Rewards Display Text</Label>
                      <Textarea id="loyalty-rewards-text" value={loyaltyRewardsText} onChange={(e) => setLoyaltyRewardsText(e.target.value)} rows={3} className="w-full" />
                      <p className="text-sm text-luxury-black/70 mt-1">This exact text will be shown in loyalty info areas (services & booking pages).</p>
                    </div>

                    <div className="bg-luxury-gold/10 p-4 rounded-lg">
                      <h4 className="font-playfair font-semibold text-luxury-black mb-2">Preview</h4>
                      <div className="space-y-1 text-sm font-inter text-luxury-black/70">
                        <p>• Customer completing a booking will earn {loyaltyRate} points</p>
                        <p>• {pointsRate} points can be redeemed for ₵1 discount</p>
                        <p>• Effective reward rate: {((parseInt(loyaltyRate) / parseInt(pointsRate)) * 100).toFixed(1)}%</p>
                      </div>
                    </div>

                    <Button onClick={updateSettings} className="btn-luxury">
                      <Settings className="h-4 w-4 mr-2" />
                      Update Settings
                    </Button>
                  </CardContent>
                </Card>

                <LoyaltyGiftManager />

                {/* Dangerous Actions */}
                <Card className="card-luxury border-red-200">
                  <CardHeader>
                    <CardTitle className="font-playfair text-red-600">⚠️ Dangerous Actions</CardTitle>
                    <CardDescription className="font-inter text-red-600/80">
                      These actions cannot be undone. Use with extreme caution.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <Button 
                        variant="destructive"
                        className="w-full"
                        onClick={async () => {
                          if (confirm("Are you ABSOLUTELY sure you want to delete ALL appointments? This action cannot be undone!")) {
                            if (confirm("Last warning: This will permanently delete all booking data. Type 'DELETE' in the next prompt to confirm.")) {
                              const confirmation = prompt("Type 'DELETE' to confirm:");
                              if (confirmation === 'DELETE') {
                                try {
                                  const { error } = await supabase
                                    .from('appointments')
                                    .delete()
                                    .neq('id', 'impossible-id'); // This will delete all records
                                  
                                  if (error) throw error;
                                  
                                  toast({
                                    title: "All Appointments Deleted",
                                    description: "All appointment records have been permanently deleted."
                                  });
                                  
                                  fetchAppointments();
                                } catch (error) {
                                  console.error('Error clearing appointments:', error);
                                  toast({
                                    title: "Error",
                                    description: "Failed to delete appointments",
                                    variant: "destructive"
                                  });
                                }
                              }
                            }
                          }
                        }}
                      >
                        🗑️ Clear All Bookings
                      </Button>

                      <Button 
                        variant="destructive"
                        className="w-full bg-red-600 hover:bg-red-700"
                        onClick={async () => {
                          if (confirm("⚠️ NUCLEAR OPTION: This will delete ALL business data (users, appointments, applications). Are you sure?")) {
                            if (confirm("This will permanently destroy your entire business database. This action CANNOT be undone!")) {
                              const confirmation = prompt("Type 'RESTART BUSINESS' to confirm complete data wipe:");
                              if (confirmation === 'RESTART BUSINESS') {
                                try {
                                  // Delete all data in sequence
                                  await supabase.from('appointments').delete().neq('id', 'impossible-id');
                                  await supabase.from('apprenticeship_applications').delete().neq('id', 'impossible-id');
                                  await supabase.from('profiles').delete().neq('user_id', 'impossible-id').neq('role', 'admin');
                                  
                                  toast({
                                    title: "Business Restarted",
                                    description: "All business data has been cleared. You can start fresh."
                                  });
                                  
                                  // Refresh all data
                                  fetchUsers();
                                  fetchAppointments();
                                } catch (error) {
                                  console.error('Error restarting business:', error);
                                  toast({
                                    title: "Error",
                                    description: "Failed to restart business. Some data may remain.",
                                    variant: "destructive"
                                  });
                                }
                              }
                            }
                          }
                        }}
                      >
                        💥 Nuclear Option: Restart Entire Business
                      </Button>
                    </div>

                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="font-playfair font-semibold text-red-800 mb-2">Important Notes:</h4>
                      <ul className="text-sm font-inter text-red-700 space-y-1">
                        <li>• Clear Bookings: Removes all appointment history</li>
                        <li>• Restart Business: Deletes all users, appointments, and applications</li>
                        <li>• Admin accounts are preserved in business restart</li>
                        <li>• These actions are immediate and irreversible</li>
                        <li>• Consider downloading data backups first</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Admin;