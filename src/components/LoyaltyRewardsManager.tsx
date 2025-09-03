import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Gift, Star, Sparkles, Crown, Trophy, Zap } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface LoyaltyReward {
  id: string;
  title: string;
  description: string;
  points_required: number;
  category: string;
  icon: string;
  is_active: boolean;
  created_at: string;
}

const iconOptions = [
  { value: "gift", label: "Gift", icon: Gift },
  { value: "star", label: "Star", icon: Star },
  { value: "sparkles", label: "Sparkles", icon: Sparkles },
  { value: "crown", label: "Crown", icon: Crown },
  { value: "trophy", label: "Trophy", icon: Trophy },
  { value: "zap", label: "Zap", icon: Zap }
];

const LoyaltyRewardsManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<LoyaltyReward | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    points_required: '',
    category: 'discount',
    icon: 'gift',
    is_active: true
  });

  const fetchRewards = async () => {
    try {
      const { data, error } = await supabase
        .from('loyalty_rewards')
        .select('*')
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

  useEffect(() => {
    fetchRewards();
  }, []);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      points_required: '',
      category: 'discount',
      icon: 'gift',
      is_active: true
    });
    setEditingReward(null);
  };

  const handleEdit = (reward: LoyaltyReward) => {
    setEditingReward(reward);
    setFormData({
      title: reward.title,
      description: reward.description || '',
      points_required: reward.points_required.toString(),
      category: reward.category,
      icon: reward.icon,
      is_active: reward.is_active
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;

    try {
      const rewardData = {
        title: formData.title,
        description: formData.description,
        points_required: parseInt(formData.points_required),
        category: formData.category,
        icon: formData.icon,
        is_active: formData.is_active,
        created_by: user.id
      };

      if (editingReward) {
        const { error } = await supabase
          .from('loyalty_rewards')
          .update(rewardData)
          .eq('id', editingReward.id);

        if (error) throw error;

        toast({
          title: "Reward Updated",
          description: "The loyalty reward has been updated successfully."
        });
      } else {
        const { error } = await supabase
          .from('loyalty_rewards')
          .insert([rewardData]);

        if (error) throw error;

        toast({
          title: "Reward Created",
          description: "New loyalty reward has been created successfully."
        });
      }

      setDialogOpen(false);
      resetForm();
      fetchRewards();
    } catch (error) {
      console.error('Error saving reward:', error);
      toast({
        title: "Error",
        description: "Failed to save reward. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (rewardId: string) => {
    if (!confirm('Are you sure you want to delete this reward?')) return;

    try {
      const { error } = await supabase
        .from('loyalty_rewards')
        .delete()
        .eq('id', rewardId);

      if (error) throw error;

      toast({
        title: "Reward Deleted",
        description: "The loyalty reward has been deleted successfully."
      });

      fetchRewards();
    } catch (error) {
      console.error('Error deleting reward:', error);
      toast({
        title: "Error",
        description: "Failed to delete reward. Please try again.",
        variant: "destructive"
      });
    }
  };

  const toggleRewardStatus = async (rewardId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('loyalty_rewards')
        .update({ is_active: !isActive })
        .eq('id', rewardId);

      if (error) throw error;

      fetchRewards();
    } catch (error) {
      console.error('Error updating reward status:', error);
      toast({
        title: "Error",
        description: "Failed to update reward status.",
        variant: "destructive"
      });
    }
  };

  const getIconComponent = (iconName: string) => {
    const iconOption = iconOptions.find(option => option.value === iconName);
    return iconOption ? iconOption.icon : Gift;
  };

  if (loading) {
    return (
      <Card className="card-luxury">
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-gold"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-luxury">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-playfair text-luxury-black">
              Loyalty Rewards Management
            </CardTitle>
            <CardDescription className="font-inter">
              Create and manage loyalty rewards that customers can redeem
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="btn-luxury" 
                onClick={() => {
                  resetForm();
                  setDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Reward
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="font-playfair">
                  {editingReward ? 'Edit Reward' : 'Create New Reward'}
                </DialogTitle>
                <DialogDescription className="font-inter">
                  {editingReward ? 'Update the reward details' : 'Add a new loyalty reward for customers'}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title" className="font-inter font-medium">
                    Title *
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., ₵10 Service Discount"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="font-inter font-medium">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the reward..."
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="points_required" className="font-inter font-medium">
                      Points Required *
                    </Label>
                    <Input
                      id="points_required"
                      type="number"
                      value={formData.points_required}
                      onChange={(e) => setFormData({ ...formData, points_required: e.target.value })}
                      placeholder="100"
                      min="1"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="category" className="font-inter font-medium">
                      Category *
                    </Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="discount">Discount</SelectItem>
                        <SelectItem value="service">Service</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                        <SelectItem value="perk">Perk</SelectItem>
                        <SelectItem value="special">Special</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="icon" className="font-inter font-medium">
                    Icon *
                  </Label>
                  <Select 
                    value={formData.icon} 
                    onValueChange={(value) => setFormData({ ...formData, icon: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {iconOptions.map((option) => {
                        const IconComponent = option.icon;
                        return (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center">
                              <IconComponent className="h-4 w-4 mr-2" />
                              {option.label}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label htmlFor="is_active" className="font-inter font-medium">
                    Active
                  </Label>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="btn-luxury">
                    {editingReward ? 'Update' : 'Create'} Reward
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent>
        {rewards.length === 0 ? (
          <div className="text-center py-8">
            <Gift className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
            <p className="font-inter text-luxury-black/70">
              No loyalty rewards created yet. Add your first reward to get started.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-inter">Reward</TableHead>
                <TableHead className="font-inter">Points</TableHead>
                <TableHead className="font-inter">Category</TableHead>
                <TableHead className="font-inter">Status</TableHead>
                <TableHead className="font-inter">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rewards.map((reward) => {
                const IconComponent = getIconComponent(reward.icon);
                return (
                  <TableRow key={reward.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-luxury-gold/20 rounded-full flex items-center justify-center">
                          <IconComponent className="h-4 w-4 text-luxury-gold" />
                        </div>
                        <div>
                          <div className="font-inter font-medium text-luxury-black">
                            {reward.title}
                          </div>
                          {reward.description && (
                            <div className="font-inter text-sm text-luxury-black/70">
                              {reward.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-inter font-medium">
                      {reward.points_required}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {reward.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={reward.is_active}
                          onCheckedChange={() => toggleRewardStatus(reward.id, reward.is_active)}
                        />
                        <span className={`text-sm font-inter ${reward.is_active ? 'text-green-600' : 'text-red-600'}`}>
                          {reward.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(reward)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(reward.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default LoyaltyRewardsManager;