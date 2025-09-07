import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Clock, MapPin, Phone, Star, Trophy, Gift, Sparkles, Crown, Zap, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { NotificationCenter } from "@/components/NotificationCenter";
import { PointsHistory } from "@/components/PointsHistory";

interface Appointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  price: number;
  notes?: string;
  services: {
    name: string;
    category: string;
  };
}

interface LoyaltyReward {
  id: string;
  title: string;
  description: string;
  points_required: number;
  category: string;
  icon: string;
  is_active: boolean;
}

// Dynamic component for loyalty rewards loaded from database
const DynamicLoyaltyRewards = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        const { data, error } = await supabase
          .from('loyalty_rewards')
          .select('*')
          .eq('is_active', true)
          .order('points_required', { ascending: true });

        if (error) {
          console.error('Error fetching rewards:', error);
          return;
        }

        setRewards(data || []);
      } catch (error) {
        console.error('Error fetching rewards:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRewards();
  }, []);

  const getIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      gift: Gift,
      star: Star,
      sparkles: Sparkles,
      crown: Crown,
      trophy: Trophy,
      zap: Zap
    };
    return iconMap[iconName] || Gift;
  };

  const handleRedeem = async (reward: LoyaltyReward) => {
    if ((profile?.loyalty_points || 0) >= reward.points_required) {
      try {
        // Update points
        await supabase
          .from('profiles')
          .update({ loyalty_points: (profile?.loyalty_points || 0) - reward.points_required })
          .eq('user_id', user?.id);
        
        // Record redemption history
        await supabase
          .from('points_redemption_history')
          .insert({
            user_id: user?.id,
            points_redeemed: reward.points_required,
            reward_description: reward.title
          });
        
        toast({
          title: "Points Redeemed! 🎉",
          description: `${reward.title} credited! Contact us to use it.`,
        });
        window.location.reload();
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to redeem points. Please try again.",
          variant: "destructive"
        });
      }
    } else {
      toast({
        title: "Insufficient Points",
        description: `You need ${reward.points_required} points for ${reward.title}`,
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="bg-luxury-gold/10 p-3 rounded-lg">
          <p className="text-sm font-inter text-luxury-black/70">
            Available: <span className="font-semibold text-luxury-gold">{profile?.loyalty_points || 0} points</span>
          </p>
        </div>
        <div className="animate-pulse space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-luxury-gold/10 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-luxury-gold/10 p-3 rounded-lg">
        <p className="text-sm font-inter text-luxury-black/70">
          Available: <span className="font-semibold text-luxury-gold">{profile?.loyalty_points || 0} points</span>
        </p>
      </div>
      
      {rewards.length === 0 ? (
        <p className="text-sm font-inter text-luxury-black/70 text-center py-4">
          No rewards available at the moment.
        </p>
      ) : (
        rewards.map((reward, index) => {
          const IconComponent = getIconComponent(reward.icon);
          const canRedeem = (profile?.loyalty_points || 0) >= reward.points_required;
          
          return (
            <Button
              key={reward.id}
              variant={index === 0 && canRedeem ? "default" : "outline"}
              className={index === 0 && canRedeem ? "w-full btn-luxury" : "w-full"}
              onClick={() => handleRedeem(reward)}
              disabled={!canRedeem}
            >
              <IconComponent className="h-4 w-4 mr-2" />
              Redeem {reward.points_required} pts → {reward.title}
            </Button>
          );
        })
      )}
    </div>
  );
};

const Dashboard = () => {
  const { user, profile, isSignedIn, isLoading } = useAuth();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  // Redirect if not signed in or on page refresh
  if (!isLoading && !isSignedIn) {
    return <Navigate to="/" replace />;
  }

  const fetchAppointments = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          price,
          notes,
          services (
            name,
            category
          )
        `)
        .eq('client_id', user.id)
        .order('appointment_date', { ascending: true });

      if (error) {
        console.error('Error fetching appointments:', error);
        return;
      }

      setAppointments(data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const cancelAppointment = async (appointmentId: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', appointmentId);

      if (error) {
        console.error('Error cancelling appointment:', error);
        toast({
          title: "Error",
          description: "Failed to cancel appointment",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Appointment Cancelled",
        description: "Your appointment has been cancelled successfully."
      });

      fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
    }
  };

  const clearAppointmentHistory = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('client_id', user.id)
        .in('status', ['completed', 'cancelled']);

      if (error) {
        console.error('Error clearing appointment history:', error);
        toast({
          title: "Error",
          description: "Failed to clear appointment history",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "History Cleared",
        description: "Your appointment history has been cleared successfully."
      });

      fetchAppointments();
    } catch (error) {
      console.error('Error clearing appointment history:', error);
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

  const getLoyaltyTier = (points: number) => {
    if (points >= 1000) return { name: "VIP", color: "text-purple-600", icon: Trophy };
    if (points >= 500) return { name: "Gold", color: "text-yellow-600", icon: Trophy };
    if (points >= 250) return { name: "Silver", color: "text-gray-600", icon: Star };
    return { name: "Bronze", color: "text-amber-700", icon: Star };
  };

  if (isLoading || loadingAppointments) {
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

  const tier = getLoyaltyTier(profile?.loyalty_points || 0);
  const TierIcon = tier.icon;
  const upcomingAppointments = appointments.filter(apt => 
    apt.status === 'confirmed' || apt.status === 'pending'
  );
  const pastAppointments = appointments.filter(apt => 
    apt.status === 'completed' || apt.status === 'cancelled'
  );

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-playfair text-4xl font-bold text-luxury-black mb-2">
                  Welcome back, {profile?.full_name?.split(' ')[0]}!
                </h1>
                <p className="font-inter text-luxury-black/70">
                  Manage your appointments and track your loyalty points
                </p>
              </div>
              <NotificationCenter />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile & Loyalty Points */}
            <div className="lg:col-span-1 space-y-6">
              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="font-playfair text-luxury-black flex items-center">
                    <TierIcon className={`h-6 w-6 mr-3 ${tier.color}`} />
                    {tier.name} Member
                  </CardTitle>
                  <CardDescription className="font-inter">
                    Your loyalty status and rewards
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-playfair font-bold text-luxury-gold mb-1">
                      {profile?.loyalty_points || 0}
                    </div>
                    <p className="text-sm font-inter text-luxury-black/70">Loyalty Points</p>
                  </div>
                  
                  <div className="space-y-2 text-sm font-inter text-luxury-black/70">
                    <div className="flex justify-between">
                      <span>Total Appointments:</span>
                      <span>{appointments.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Completed:</span>
                      <span>{appointments.filter(apt => apt.status === 'completed').length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Member Since:</span>
                      <span>{new Date(profile?.created_at || '').getFullYear()}</span>
                    </div>
                  </div>

                  <div className="bg-luxury-gold/10 p-4 rounded-lg">
                    <p className="text-sm font-inter text-luxury-black">
                      <strong>Next Tier:</strong> {profile?.loyalty_points && profile.loyalty_points >= 1000 ? 'Max tier reached!' : `${Math.max(0, ((profile?.loyalty_points || 0) < 250 ? 250 : (profile?.loyalty_points || 0) < 500 ? 500 : 1000) - (profile?.loyalty_points || 0))} more points`}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="font-playfair text-luxury-black">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full btn-luxury" onClick={() => window.location.href = '/services'}>
                    <Calendar className="h-4 w-4 mr-2" />
                    Book New Appointment
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => window.location.href = '/contact'}>
                    <Phone className="h-4 w-4 mr-2" />
                    Contact Us
                  </Button>
                </CardContent>
              </Card>

              {/* Loyalty Points Redemption */}
              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="font-playfair text-luxury-black flex items-center">
                    <Trophy className="h-5 w-5 mr-2 text-luxury-gold" />
                    Redeem Points
                  </CardTitle>
                  <CardDescription className="font-inter">
                    Use your loyalty points for rewards
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DynamicLoyaltyRewards />
                </CardContent>
              </Card>
            </div>

            {/* Appointments */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upcoming Appointments */}
              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="font-playfair text-luxury-black">Upcoming Appointments</CardTitle>
                  <CardDescription className="font-inter">
                    Your scheduled appointments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {upcomingAppointments.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 mx-auto mb-4 text-luxury-gold/50" />
                      <p className="font-inter text-luxury-black/70 mb-4">
                        No upcoming appointments
                      </p>
                      <Button className="btn-luxury" onClick={() => window.location.href = '/services'}>
                        Book Your First Appointment
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {upcomingAppointments.map((appointment) => (
                        <div key={appointment.id} className="border border-luxury-gold/20 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-playfair font-semibold text-luxury-black">
                                {appointment.services.name}
                              </h4>
                              <p className="text-sm font-inter text-luxury-black/70 capitalize">
                                {appointment.services.category}
                              </p>
                            </div>
                            {getStatusBadge(appointment.status)}
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm font-inter text-luxury-black/70 mb-3">
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {new Date(appointment.appointment_date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {appointment.appointment_time}
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="font-playfair font-semibold text-luxury-gold">
                              ₵{appointment.price}
                            </span>
                            {appointment.status === 'pending' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => cancelAppointment(appointment.id)}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Points Redemption History */}
              <PointsHistory />

              {/* Past Appointments */}
              {pastAppointments.length > 0 && (
                <Card className="card-luxury">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="font-playfair text-luxury-black">Appointment History</CardTitle>
                        <CardDescription className="font-inter">
                          Your past appointments
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearAppointmentHistory}
                        className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Clear History
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Service</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pastAppointments.slice(0, 10).map((appointment) => (
                            <TableRow key={appointment.id}>
                              <TableCell className="font-medium">
                                {appointment.services.name}
                              </TableCell>
                              <TableCell>
                                {new Date(appointment.appointment_date).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                {getStatusBadge(appointment.status)}
                              </TableCell>
                              <TableCell className="font-playfair font-semibold text-luxury-gold">
                                ₵{appointment.price}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;