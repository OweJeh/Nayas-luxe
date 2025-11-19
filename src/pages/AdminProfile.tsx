import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar, Clock, Crown, Mail, Phone, User, Gift, Award, Upload, Save, Edit } from "lucide-react";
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
  const { isSignedIn, isAdmin, isLoading, profile, user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [giftForm, setGiftForm] = useState<LoyaltyGift>({ user_id: "", points: 0, reason: "" });
  const [isGifting, setIsGifting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Redirect if not admin
  if (!isLoading && (!isSignedIn || !isAdmin)) {
    return <Navigate to="/" replace />;
  }

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
    }
  }, [profile]);

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      
      if (!event.target.files || event.target.files.length === 0) {
        return;
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user?.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', user?.id);

      if (updateError) throw updateError;

      await refreshProfile();

      toast({
        title: "Avatar Updated",
        description: "Your profile photo has been updated successfully"
      });
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload avatar",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);

      const { error } = await supabase
        .from('profiles')
        .update({ 
          full_name: fullName,
          phone: phone 
        })
        .eq('user_id', user?.id);

      if (error) throw error;

      await refreshProfile();

      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully"
      });

      setDialogOpen(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update profile",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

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
              <CardHeader className="border-b border-luxury-gold/20">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-playfair text-2xl text-luxury-black">
                    Admin Profile
                  </CardTitle>
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-luxury-gold hover:bg-luxury-gold/90">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle className="font-playfair text-2xl">Edit Profile</DialogTitle>
                        <DialogDescription>
                          Update your profile information and avatar
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-6 py-4">
                        {/* Avatar Upload */}
                        <div className="flex flex-col items-center gap-4">
                          <Avatar className="h-32 w-32">
                            <AvatarImage src={profile?.avatar_url} alt={profile?.full_name} />
                            <AvatarFallback className="bg-luxury-gold text-white text-3xl">
                              {profile?.full_name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <Label
                            htmlFor="avatar-upload"
                            className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-luxury-gold hover:bg-luxury-gold/90 text-white rounded-md transition-colors"
                          >
                            <Upload className="h-4 w-4" />
                            {uploading ? "Uploading..." : "Upload Photo"}
                          </Label>
                          <Input
                            id="avatar-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleAvatarUpload}
                            disabled={uploading}
                          />
                        </div>

                        {/* Full Name */}
                        <div className="space-y-2">
                          <Label htmlFor="fullName" className="text-luxury-black">
                            Full Name
                          </Label>
                          <Input
                            id="fullName"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="bg-white"
                          />
                        </div>

                        {/* Phone */}
                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-luxury-black">
                            Phone
                          </Label>
                          <Input
                            id="phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Enter phone number"
                            className="bg-white"
                          />
                        </div>

                        {/* Save Button */}
                        <div className="flex justify-end gap-3 pt-4">
                          <Button
                            variant="outline"
                            onClick={() => setDialogOpen(false)}
                            disabled={saving}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleSaveProfile}
                            disabled={saving}
                            className="bg-luxury-gold hover:bg-luxury-gold/90"
                          >
                            <Save className="h-4 w-4 mr-2" />
                            {saving ? "Saving..." : "Save Changes"}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              
              <CardContent className="pt-6 space-y-4">
                {/* Avatar Display - Non-clickable */}
                <div className="flex flex-col items-center gap-4 p-6 bg-luxury-cream/50 rounded-lg">
                  <Avatar className="h-32 w-32">
                    <AvatarImage src={profile?.avatar_url} alt={profile?.full_name} />
                    <AvatarFallback className="bg-luxury-gold text-white text-3xl">
                      {profile?.full_name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Full Name */}
                <div className="flex items-center gap-3 p-3 bg-luxury-gold/5 rounded-lg">
                  <User className="h-5 w-5 text-luxury-gold" />
                  <div className="flex-1">
                    <p className="text-sm text-luxury-black/60 mb-1">Full Name</p>
                    <p className="font-inter text-luxury-black">{profile?.full_name}</p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-3 p-3 bg-luxury-gold/5 rounded-lg">
                  <Mail className="h-5 w-5 text-luxury-gold" />
                  <div className="flex-1">
                    <p className="text-sm text-luxury-black/60">Email</p>
                    <p className="font-inter text-luxury-black">{user?.email}</p>
                  </div>
                </div>
                
                {/* Phone */}
                <div className="flex items-center gap-3 p-3 bg-luxury-gold/5 rounded-lg">
                  <Phone className="h-5 w-5 text-luxury-gold" />
                  <div className="flex-1">
                    <p className="text-sm text-luxury-black/60 mb-1">Phone</p>
                    <p className="font-inter text-luxury-black">{profile?.phone || "Not set"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-luxury-gold/5 rounded-lg">
                  <Calendar className="h-5 w-5 text-luxury-gold" />
                  <div className="flex-1">
                    <p className="text-sm text-luxury-black/60">Admin Since</p>
                    <p className="font-inter text-luxury-black">
                      {new Date(profile?.created_at || '').toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-luxury-gold/10 rounded-lg">
                  <Award className="h-5 w-5 text-luxury-gold" />
                  <div className="flex-1">
                    <p className="text-sm text-luxury-black/60">Loyalty Points</p>
                    <p className="font-inter text-luxury-black font-semibold">
                      {profile?.loyalty_points || 0} Points
                    </p>
                  </div>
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