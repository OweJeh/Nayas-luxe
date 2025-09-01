import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Gift, Users, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  loyalty_points: number;
  role: string;
}

const LoyaltyGiftManager = () => {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [giftPoints, setGiftPoints] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'client')
        .order('full_name', { ascending: true });

      if (error) {
        console.error('Error fetching profiles:', error);
        return;
      }

      setProfiles(data || []);
    } catch (error) {
      console.error('Error fetching profiles:', error);
    }
  };

  const handleGiftPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUser || !giftPoints) {
      toast({
        title: "Missing Information",
        description: "Please select a user and enter points to gift.",
        variant: "destructive"
      });
      return;
    }

    const points = parseInt(giftPoints);
    if (points <= 0 || points > 1000) {
      toast({
        title: "Invalid Points",
        description: "Points must be between 1 and 1000.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const selectedProfile = profiles.find(p => p.user_id === selectedUser);
      if (!selectedProfile) return;

      const { error } = await supabase
        .from('profiles')
        .update({ 
          loyalty_points: selectedProfile.loyalty_points + points 
        })
        .eq('user_id', selectedUser);

      if (error) throw error;

      toast({
        title: "Points Gifted! 🎉",
        description: `Successfully gifted ${points} points to ${selectedProfile.full_name}${reason ? ` for: ${reason}` : ''}`
      });

      // Reset form
      setSelectedUser("");
      setGiftPoints("");
      setReason("");
      
      // Refresh profiles to show updated points
      fetchProfiles();
    } catch (error) {
      console.error('Error gifting points:', error);
      toast({
        title: "Error",
        description: "Failed to gift points. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Gift Points Form */}
      <Card className="card-luxury">
        <CardHeader>
          <CardTitle className="font-playfair text-luxury-black flex items-center">
            <Gift className="h-5 w-5 mr-2 text-luxury-gold" />
            Gift Loyalty Points
          </CardTitle>
          <CardDescription className="font-inter">
            Award loyalty points to customers for special occasions or exceptional service
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGiftPoints} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="user-select" className="font-inter font-medium">Select Customer</Label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a customer..." />
                  </SelectTrigger>
                  <SelectContent>
                    {profiles.map((profile) => (
                      <SelectItem key={profile.user_id} value={profile.user_id}>
                        <div className="flex items-center justify-between w-full">
                          <span>{profile.full_name}</span>
                          <span className="text-sm text-luxury-gold ml-2">
                            {profile.loyalty_points} pts
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="gift-points" className="font-inter font-medium">Points to Gift</Label>
                <Input
                  id="gift-points"
                  type="number"
                  value={giftPoints}
                  onChange={(e) => setGiftPoints(e.target.value)}
                  placeholder="e.g., 50"
                  min="1"
                  max="1000"
                  required
                />
                <p className="text-xs text-luxury-black/60 mt-1">Max 1000 points per gift</p>
              </div>
            </div>

            <div>
              <Label htmlFor="reason" className="font-inter font-medium">Reason (Optional)</Label>
              <Input
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Birthday bonus, Exceptional feedback, Special event"
                maxLength={100}
              />
            </div>

            <Button 
              type="submit" 
              className="btn-luxury"
              disabled={loading || !selectedUser || !giftPoints}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Gifting Points...
                </>
              ) : (
                <>
                  <Trophy className="h-4 w-4 mr-2" />
                  Gift Points
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Customer Points Overview */}
      <Card className="card-luxury">
        <CardHeader>
          <CardTitle className="font-playfair text-luxury-black flex items-center">
            <Users className="h-5 w-5 mr-2 text-luxury-gold" />
            Customer Points Overview
          </CardTitle>
          <CardDescription className="font-inter">
            View all customer loyalty point balances
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Current Points</TableHead>
                  <TableHead>Tier Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profiles.map((profile) => {
                  const getTier = (points: number) => {
                    if (points >= 1000) return { name: "VIP", color: "text-purple-600" };
                    if (points >= 500) return { name: "Gold", color: "text-yellow-600" };
                    if (points >= 250) return { name: "Silver", color: "text-gray-600" };
                    return { name: "Bronze", color: "text-amber-700" };
                  };

                  const tier = getTier(profile.loyalty_points);

                  return (
                    <TableRow key={profile.id}>
                      <TableCell className="font-medium">
                        {profile.full_name}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Trophy className="h-4 w-4 mr-2 text-luxury-gold" />
                          <span className="font-semibold text-luxury-gold">
                            {profile.loyalty_points}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`font-medium ${tier.color}`}>
                          {tier.name}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {profiles.length === 0 && (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
                <p className="font-inter text-luxury-black/70">
                  No customers found
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoyaltyGiftManager;