import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Gift, Crown, Sparkles, ChevronRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const LoyaltyPointsSection = () => {
  const { user, updateLoyaltyPoints } = useAuth();
  const { toast } = useToast();
  const [selectedReward, setSelectedReward] = useState<string | null>(null);

  if (!user) return null;

  const rewards = [
    {
      id: 'discount-10',
      title: '10% Service Discount',
      description: 'Get 10% off any single service',
      points: 100,
      icon: Gift,
      type: 'discount'
    },
    {
      id: 'free-touch-up',
      title: 'Free Makeup Touch-up',
      description: 'Complimentary makeup touch-up service',
      points: 150,
      icon: Sparkles,
      type: 'service'
    },
    {
      id: 'discount-20',
      title: '20% Service Discount',
      description: 'Get 20% off any single service',
      points: 200,
      icon: Crown,
      type: 'discount'
    },
    {
      id: 'free-lash-lift',
      title: 'Free Lash Lift',
      description: 'Complimentary lash lift treatment',
      points: 300,
      icon: Star,
      type: 'service'
    },
    {
      id: 'vip-package',
      title: 'VIP Beauty Package',
      description: 'Full makeup + lash + nail service package',
      points: 500,
      icon: Crown,
      type: 'package'
    }
  ];

  const handleRedeem = (reward: typeof rewards[0]) => {
    if (user.loyaltyPoints >= reward.points) {
      updateLoyaltyPoints(-reward.points);
      toast({
        title: "Reward Redeemed! 🎉",
        description: `You've successfully redeemed ${reward.title}. We'll contact you to schedule your reward.`,
      });
      setSelectedReward(null);
    } else {
      toast({
        title: "Insufficient Points",
        description: `You need ${reward.points - user.loyaltyPoints} more points to redeem this reward.`,
        variant: "destructive",
      });
    }
  };

  const getTierInfo = (points: number) => {
    if (points >= 500) return { tier: 'VIP', color: 'text-purple-600', bgColor: 'bg-purple-100' };
    if (points >= 300) return { tier: 'Gold', color: 'text-luxury-gold', bgColor: 'bg-luxury-gold/20' };
    if (points >= 150) return { tier: 'Silver', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    return { tier: 'Bronze', color: 'text-amber-600', bgColor: 'bg-amber-100' };
  };

  const tierInfo = getTierInfo(user.loyaltyPoints);

  return (
    <section className="py-16 bg-luxury-cream">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-luxury-black mb-4 animate-fade-in-up">
            Your Loyalty Rewards
          </h2>
          <p className="font-inter text-lg text-luxury-black/70 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Thank you for being a valued member, {user.name}!
          </p>
        </div>

        {/* Points Summary */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="card-luxury text-center animate-fade-in-up" style={{animationDelay: '0.4s'}}>
            <CardContent className="pt-8 pb-6">
              <div className="flex items-center justify-center space-x-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Star className="h-8 w-8 text-luxury-gold fill-current" />
                  <span className="font-playfair text-4xl font-bold text-luxury-gold">
                    {user.loyaltyPoints}
                  </span>
                </div>
                <Badge className={`${tierInfo.bgColor} ${tierInfo.color} border-0 text-lg px-4 py-2 font-inter font-semibold`}>
                  {tierInfo.tier} Member
                </Badge>
              </div>
              <p className="font-inter text-luxury-black/70 mb-4">
                Points Available for Redemption
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-luxury-gold">Earn Points</div>
                  <div className="text-luxury-black/60">₵1 = 1 Point</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-luxury-gold">Next Tier</div>
                  <div className="text-luxury-black/60">
                    {user.loyaltyPoints >= 500 ? 'Max Tier Reached!' : `${500 - user.loyaltyPoints} points to VIP`}
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-luxury-gold">Member Since</div>
                  <div className="text-luxury-black/60">Today</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Rewards Grid */}
        <div className="max-w-6xl mx-auto">
          <h3 className="font-playfair text-2xl font-bold text-luxury-black mb-8 text-center">
            Available Rewards
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards.map((reward, index) => {
              const IconComponent = reward.icon;
              const canAfford = user.loyaltyPoints >= reward.points;
              
              return (
                <Card 
                  key={reward.id} 
                  className={`card-luxury hover-lift transition-all duration-300 ${
                    !canAfford ? 'opacity-60' : 'cursor-pointer hover:border-luxury-gold/40'
                  }`}
                  style={{animationDelay: `${0.6 + index * 0.1}s`}}
                >
                  <CardHeader className="text-center">
                    <div className="mx-auto mb-4 p-3 bg-luxury-gold/20 rounded-full w-fit">
                      <IconComponent className="h-8 w-8 text-luxury-gold" />
                    </div>
                    <CardTitle className="font-playfair text-lg text-luxury-black">
                      {reward.title}
                    </CardTitle>
                    <CardDescription className="font-inter">
                      {reward.description}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="text-center">
                    <div className="flex items-center justify-center space-x-2 mb-4">
                      <Star className="h-4 w-4 text-luxury-gold fill-current" />
                      <span className="font-playfair text-xl font-bold text-luxury-gold">
                        {reward.points}
                      </span>
                      <span className="font-inter text-sm text-luxury-black/60">points</span>
                    </div>
                    
                    <Button 
                      className={`w-full ${canAfford ? 'btn-luxury' : 'opacity-50 cursor-not-allowed'}`}
                      onClick={() => canAfford && handleRedeem(reward)}
                      disabled={!canAfford}
                    >
                      {canAfford ? 'Redeem Now' : 'Insufficient Points'}
                      {canAfford && <ChevronRight className="ml-2 h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* How to Earn More */}
        <div className="max-w-4xl mx-auto mt-12">
          <Card className="card-luxury bg-luxury-gold/10 animate-fade-in-up" style={{animationDelay: '1.2s'}}>
            <CardHeader className="text-center">
              <CardTitle className="font-playfair text-xl text-luxury-black">
                How to Earn More Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-luxury-gold rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">1</span>
                    </div>
                    <span className="font-inter text-luxury-black/80">Book and complete services</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-luxury-gold rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">2</span>
                    </div>
                    <span className="font-inter text-luxury-black/80">Refer friends (50 bonus points)</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-luxury-gold rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">3</span>
                    </div>
                    <span className="font-inter text-luxury-black/80">Leave reviews (25 bonus points)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-luxury-gold rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">4</span>
                    </div>
                    <span className="font-inter text-luxury-black/80">Birthday bonus (100 points)</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default LoyaltyPointsSection;