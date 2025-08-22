import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Trophy, Gift, Sparkles, Crown, Zap } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Reward {
  id: string;
  title: string;
  description: string;
  points: number;
  icon: React.ComponentType<any>;
  category: string;
}

const SupabaseLoyaltyPointsSection = () => {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [selectedReward, setSelectedReward] = useState<string | null>(null);
  const [pointsRate, setPointsRate] = useState(10);

  useEffect(() => {
    const fetchPointsRate = async () => {
      try {
        const { data, error } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'points_to_currency_rate')
          .single();

        if (error) {
          console.error('Error fetching points rate:', error);
          return;
        }

        setPointsRate(parseInt(data?.value || '10'));
      } catch (error) {
        console.error('Error fetching points rate:', error);
      }
    };

    fetchPointsRate();
  }, []);

  const rewards: Reward[] = [
    {
      id: "discount-50",
      title: "₵5 Service Discount",
      description: "Get ₵5 off any service",
      points: 50,
      icon: Gift,
      category: "Discount"
    },
    {
      id: "discount-100",
      title: "₵10 Service Discount",
      description: "Get ₵10 off any service",
      points: 100,
      icon: Star,
      category: "Discount"
    },
    {
      id: "discount-200",
      title: "₵20 Service Discount",
      description: "Get ₵20 off any service",
      points: 200,
      icon: Sparkles,
      category: "Discount"
    },
    {
      id: "free-consultation",
      title: "Free Consultation",
      description: "Complimentary beauty consultation",
      points: 150,
      icon: Crown,
      category: "Service"
    },
    {
      id: "priority-booking",
      title: "Priority Booking",
      description: "Skip the queue for your next appointment",
      points: 75,
      icon: Zap,
      category: "Perk"
    },
    {
      id: "birthday-special",
      title: "Birthday Special",
      description: "Free birthday makeover session",
      points: 300,
      icon: Trophy,
      category: "Special"
    }
  ];

  const handleRedeem = async (reward: Reward) => {
    if (!profile) return;

    if (profile.loyalty_points < reward.points) {
      toast({
        title: "Insufficient Points",
        description: `You need ${reward.points - profile.loyalty_points} more points to redeem this reward.`,
        variant: "destructive",
      });
      return;
    }

    setSelectedReward(reward.id);

    try {
      // Deduct points from profile
      const { error } = await supabase
        .from('profiles')
        .update({ 
          loyalty_points: profile.loyalty_points - reward.points 
        })
        .eq('user_id', profile.user_id);

      if (error) {
        console.error('Error redeeming reward:', error);
        toast({
          title: "Redemption Failed",
          description: "Failed to redeem reward. Please try again.",
          variant: "destructive",
        });
        setSelectedReward(null);
        return;
      }

      toast({
        title: "Reward Redeemed! 🎉",
        description: `You've successfully redeemed ${reward.title}. We'll contact you with details.`,
      });

      // Refresh profile to get updated points
      await refreshProfile();
    } catch (error) {
      console.error('Error redeeming reward:', error);
      toast({
        title: "Redemption Failed",
        description: "An error occurred while redeeming your reward.",
        variant: "destructive",
      });
    } finally {
      setSelectedReward(null);
    }
  };

  const getTierInfo = (points: number) => {
    if (points >= 1000) return { name: "VIP", color: "text-purple-600", bgColor: "bg-purple-100" };
    if (points >= 500) return { name: "Gold", color: "text-yellow-600", bgColor: "bg-yellow-100" };
    if (points >= 250) return { name: "Silver", color: "text-gray-600", bgColor: "bg-gray-100" };
    return { name: "Bronze", color: "text-amber-700", bgColor: "bg-amber-100" };
  };

  if (!profile) return null;

  const tier = getTierInfo(profile.loyalty_points);

  return (
    <section className="py-20 bg-gradient-to-b from-luxury-cream to-luxury-gold/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-luxury-black mb-6 animate-fade-in-up">
            Your Loyalty Rewards
          </h2>
          <p className="font-inter text-lg text-luxury-black/70 max-w-2xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Redeem your points for exclusive discounts and special services
          </p>
        </div>

        {/* Current Points Display */}
        <div className="max-w-md mx-auto mb-12">
          <Card className="card-luxury text-center animate-fade-in-up" style={{animationDelay: '0.4s'}}>
            <CardHeader>
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${tier.bgColor} flex items-center justify-center`}>
                <Trophy className={`h-8 w-8 ${tier.color}`} />
              </div>
              <CardTitle className="font-playfair text-2xl text-luxury-black">
                {tier.name} Member
              </CardTitle>
              <CardDescription className="font-inter">
                You have earned loyalty points through your visits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-playfair font-bold text-luxury-gold mb-2">
                {profile.loyalty_points}
              </div>
              <p className="font-inter text-luxury-black/70">Available Points</p>
            </CardContent>
          </Card>
        </div>

        {/* Rewards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {rewards.map((reward, index) => {
            const Icon = reward.icon;
            const canRedeem = profile.loyalty_points >= reward.points;
            const isRedeeming = selectedReward === reward.id;

            return (
              <Card 
                key={reward.id} 
                className={`card-luxury hover-lift ${canRedeem ? '' : 'opacity-75'} animate-fade-in-up`}
                style={{animationDelay: `${index * 0.1 + 0.6}s`}}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-12 h-12 mx-auto mb-3 rounded-full ${canRedeem ? 'bg-luxury-gold/20' : 'bg-gray-100'} flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 ${canRedeem ? 'text-luxury-gold' : 'text-gray-400'}`} />
                  </div>
                  <Badge variant="outline" className="mb-2">
                    {reward.category}
                  </Badge>
                  <CardTitle className="font-playfair text-lg text-luxury-black">
                    {reward.title}
                  </CardTitle>
                  <CardDescription className="font-inter text-sm">
                    {reward.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="pt-4 border-t border-luxury-gold/20">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Star className="h-4 w-4 text-luxury-gold" />
                      <span className="font-playfair font-semibold text-luxury-black">
                        {reward.points} points
                      </span>
                    </div>
                    {canRedeem && (
                      <Badge variant="secondary" className="text-green-600">
                        Available
                      </Badge>
                    )}
                  </div>
                  
                  <Button 
                    onClick={() => handleRedeem(reward)}
                    disabled={!canRedeem || isRedeeming}
                    className={`w-full ${canRedeem ? 'btn-luxury hover-glow' : ''}`}
                    variant={canRedeem ? "default" : "secondary"}
                  >
                    {isRedeeming ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Redeeming...
                      </>
                    ) : canRedeem ? (
                      "Redeem Now"
                    ) : (
                      `Need ${reward.points - profile.loyalty_points} more points`
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* How to Earn More Points */}
        <Card className="card-luxury max-w-4xl mx-auto animate-fade-in-up" style={{animationDelay: '1.2s'}}>
          <CardHeader className="text-center">
            <CardTitle className="font-playfair text-2xl text-luxury-black mb-4">
              How to Earn More Points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="w-12 h-12 bg-luxury-gold/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="h-6 w-6 text-luxury-gold" />
                </div>
                <h4 className="font-inter font-semibold text-luxury-black mb-2">Book Services</h4>
                <p className="font-inter text-sm text-luxury-black/70">
                  Earn {pointsRate} points for every ₵100 spent on our services
                </p>
              </div>
              
              <div>
                <div className="w-12 h-12 bg-luxury-gold/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Star className="h-6 w-6 text-luxury-gold" />
                </div>
                <h4 className="font-inter font-semibold text-luxury-black mb-2">Complete Visits</h4>
                <p className="font-inter text-sm text-luxury-black/70">
                  Points are automatically added when your appointment is completed
                </p>
              </div>
              
              <div>
                <div className="w-12 h-12 bg-luxury-gold/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Gift className="h-6 w-6 text-luxury-gold" />
                </div>
                <h4 className="font-inter font-semibold text-luxury-black mb-2">Special Offers</h4>
                <p className="font-inter text-sm text-luxury-black/70">
                  Watch for bonus point promotions and special events
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default SupabaseLoyaltyPointsSection;