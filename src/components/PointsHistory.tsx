import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, History, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { useToast } from "@/hooks/use-toast";

interface RedemptionHistory {
  id: string;
  points_redeemed: number;
  reward_description: string;
  redeemed_at: string;
}

export const PointsHistory = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [history, setHistory] = useState<RedemptionHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const fetchHistory = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('points_redemption_history')
        .select('*')
        .eq('user_id', user.id)
        .order('redeemed_at', { ascending: false });

      if (error) {
        console.error('Error fetching redemption history:', error);
        return;
      }

      setHistory(data || []);
    } catch (error) {
      console.error('Error fetching redemption history:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('points_redemption_history')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('Error clearing redemption history:', error);
        toast({
          title: "Error",
          description: "Failed to clear history",
          variant: "destructive"
        });
        return;
      }

      setHistory([]);
      toast({
        title: "History Cleared",
        description: "Your redemption history has been cleared successfully."
      });
    } catch (error) {
      console.error('Error clearing redemption history:', error);
    }
  };

  if (loading) {
    return (
      <Card className="card-luxury">
        <CardHeader>
          <CardTitle className="font-playfair text-luxury-black flex items-center">
            <History className="h-5 w-5 mr-2 text-luxury-gold" />
            Redemption History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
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
            <CardTitle className="font-playfair text-luxury-black flex items-center">
              <History className="h-5 w-5 mr-2 text-luxury-gold" />
              Redemption History
            </CardTitle>
            <CardDescription className="font-inter">
              Your past points redemptions
            </CardDescription>
          </div>
          {history.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearHistory}
              className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear History
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <div className="text-center py-8">
            <Trophy className="h-12 w-12 mx-auto mb-4 text-luxury-gold/50" />
            <p className="font-inter text-luxury-black/70">
              No redemptions yet. Start earning points to unlock rewards!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reward</TableHead>
                  <TableHead>Points Used</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.reward_description}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-semibold">
                        -{item.points_redeemed} pts
                      </Badge>
                    </TableCell>
                    <TableCell className="text-luxury-black/70">
                      {new Date(item.redeemed_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};