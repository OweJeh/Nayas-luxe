import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Crown, Mail, Phone, User, Gift, Award } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";

interface LoyaltyGift {
  user_id: string;
  points: number;
  reason: string;
}

const AdminProfile = () => {
  const { isSignedIn, isAdmin, isLoading, profile, user } = useAuth();
  const { toast } = useToast();
  const [giftForm, setGiftForm] = useState<LoyaltyGift>({ user_id: "", points: 0, reason: "" });
  const [isGifting, setIsGifting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);

  // Redirect if not admin
  if (!isLoading && (!isSignedIn || !isAdmin)) {
    return <Navigate to="/" replace />;
  }

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'client')
        .order('full_name');

      if (error) {
        console.error('Error fetching users:', error);
        return;
      }

      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const giftLoyaltyPoints = async () => {
    if (!giftForm.user_id || giftForm.points <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please select a user and enter a valid points amount",
        variant: "destructive"
      });
      return;
    }

    setIsGifting(true);
    try {
      // First get current points
      const { data: currentUser, error: fetchError } = await supabase
        .from('profiles')
        .select('loyalty_points')
        .eq('user_id', giftForm.user_id)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      // Update with new points total
      const { error } = await supabase
        .from('profiles')
        .update({
          loyalty_points: (currentUser.loyalty_points || 0) + giftForm.points
        })
        .eq('user_id', giftForm.user_id);

      if (error) {
        console.error('Error gifting points:', error);
        toast({
          title: "Error",
          description: "Failed to gift loyalty points",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Points Gifted! 🎁",
        description: `Successfully gifted ${giftForm.points} points${giftForm.reason ? ` for: ${giftForm.reason}` : ''}`
      });

      setGiftForm({ user_id: "", points: 0, reason: "" });
      fetchUsers(); // Refresh user data
    } catch (error) {
      console.error('Error gifting points:', error);
      toast({
        title: "Error",
        description: "Failed to gift loyalty points",
        variant: "destructive"
      });
    } finally {
      setIsGifting(false);
    }
  };

  if (isLoading) {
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
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center mb-4">
              <Crown className="h-12 w-12 text-luxury-gold mr-4" />
              <div>
                <h1 className="font-playfair text-4xl font-bold text-luxury-black">
                  Welcome back, {profile?.full_name?.split(' ')[0]}! ✨
                </h1>
                <p className="font-inter text-luxury-black/70 mt-2">
                  Admin Control Center - Manage your luxury beauty empire
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Admin Profile Info */}
            <Card className="card-luxury">
              <CardHeader className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
                      <Crown className="h-10 w-10 text-white" />
                    </div>
                    <Badge className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-red-600 text-white">
                      Admin
                    </Badge>
                  </div>
                </div>
                <CardTitle className="font-playfair text-2xl text-luxury-black">
                  {profile?.full_name}
                </CardTitle>
                <CardDescription className="font-inter text-luxury-black/70">
                  System Administrator
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-luxury-gold/5 rounded-lg">
                  <Mail className="h-5 w-5 text-luxury-gold" />
                  <span className="font-inter text-luxury-black">{user?.email}</span>
                </div>
                
                {profile?.phone && (
                  <div className="flex items-center space-x-3 p-3 bg-luxury-gold/5 rounded-lg">
                    <Phone className="h-5 w-5 text-luxury-gold" />
                    <span className="font-inter text-luxury-black">{profile.phone}</span>
                  </div>
                )}

                <div className="flex items-center space-x-3 p-3 bg-luxury-gold/5 rounded-lg">
                  <Calendar className="h-5 w-5 text-luxury-gold" />
                  <span className="font-inter text-luxury-black">
                    Admin since {new Date(profile?.created_at || '').toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-luxury-gold/10 rounded-lg">
                  <Award className="h-5 w-5 text-luxury-gold" />
                  <span className="font-inter text-luxury-black font-semibold">
                    {profile?.loyalty_points || 0} Loyalty Points
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Gift Loyalty Points */}
            <Card className="card-luxury">
              <CardHeader>
                <CardTitle className="font-playfair text-luxury-black flex items-center">
                  <Gift className="h-6 w-6 mr-2 text-luxury-gold" />
                  Gift Loyalty Points
                </CardTitle>
                <CardDescription className="font-inter">
                  Reward customers with bonus loyalty points
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="user-select" className="font-inter font-medium">
                    Select Customer
                  </Label>
                  <select
                    id="user-select"
                    value={giftForm.user_id}
                    onChange={(e) => setGiftForm({ ...giftForm, user_id: e.target.value })}
                    className="w-full mt-1 p-3 border border-luxury-gold/20 rounded-lg bg-white"
                  >
                    <option value="">Choose a customer...</option>
                    {users.map((user) => (
                      <option key={user.user_id} value={user.user_id}>
                        {user.full_name} ({user.loyalty_points} points)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="points" className="font-inter font-medium">
                    Points to Gift
                  </Label>
                  <Input
                    id="points"
                    type="number"
                    min="1"
                    value={giftForm.points || ''}
                    onChange={(e) => setGiftForm({ ...giftForm, points: parseInt(e.target.value) || 0 })}
                    placeholder="Enter points amount"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="reason" className="font-inter font-medium">
                    Reason (Optional)
                  </Label>
                  <Input
                    id="reason"
                    value={giftForm.reason}
                    onChange={(e) => setGiftForm({ ...giftForm, reason: e.target.value })}
                    placeholder="e.g., Birthday bonus, Special promotion"
                    className="mt-1"
                  />
                </div>

                <Button 
                  onClick={giftLoyaltyPoints} 
                  disabled={isGifting}
                  className="btn-luxury w-full"
                >
                  {isGifting ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Gifting Points...
                    </>
                  ) : (
                    <>
                      <Gift className="h-4 w-4 mr-2" />
                      Gift Points
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mt-8">
            <Card className="card-luxury">
              <CardHeader>
                <CardTitle className="font-playfair text-luxury-black">
                  Quick Actions
                </CardTitle>
                <CardDescription className="font-inter">
                  Access admin tools and management features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    variant="outline"
                    className="p-6 h-auto flex flex-col items-center space-y-2 border-luxury-gold/20 hover:border-luxury-gold hover:bg-luxury-gold/5"
                    onClick={() => window.location.href = '/admin'}
                  >
                    <User className="h-8 w-8 text-luxury-gold" />
                    <span className="font-inter font-medium">Full Admin Panel</span>
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="p-6 h-auto flex flex-col items-center space-y-2 border-luxury-gold/20 hover:border-luxury-gold hover:bg-luxury-gold/5"
                    onClick={() => window.location.href = '/admin#appointments'}
                  >
                    <Calendar className="h-8 w-8 text-luxury-gold" />
                    <span className="font-inter font-medium">Manage Bookings</span>
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="p-6 h-auto flex flex-col items-center space-y-2 border-luxury-gold/20 hover:border-luxury-gold hover:bg-luxury-gold/5"
                    onClick={() => window.location.href = '/admin#settings'}
                  >
                    <Award className="h-8 w-8 text-luxury-gold" />
                    <span className="font-inter font-medium">Loyalty Settings</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminProfile;