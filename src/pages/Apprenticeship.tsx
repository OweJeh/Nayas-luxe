import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Star, CheckCircle, Calendar, Award } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";

interface Apprenticeship {
  id: string;
  title: string;
  description: string;
  duration_weeks: number;
  max_capacity: number;
  price: number;
  requirements: string;
  is_active: boolean;
}

const Apprenticeship = () => {
  const { user, profile, isSignedIn } = useAuth();
  const { toast } = useToast();
  const [apprenticeships, setApprenticeships] = useState<Apprenticeship[]>([]);

  useEffect(() => {
    fetchApprenticeships();
  }, []);

  const fetchApprenticeships = async () => {
    try {
      const { data, error } = await supabase
        .from('apprenticeships')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching apprenticeships:', error);
        return;
      }

      setApprenticeships(data || []);
    } catch (error) {
      console.error('Error fetching apprenticeships:', error);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="font-playfair text-5xl font-bold text-luxury-black mb-6">
              Apprenticeship Programs
            </h1>
            <p className="font-inter text-xl text-luxury-black/80 max-w-3xl mx-auto">
              Launch your career in luxury beauty services. Join our comprehensive training programs 
              and learn from industry experts at Naya's Luxe.
            </p>
          </div>

          {/* Course Listings */}
          {apprenticeships.length === 0 ? (
            <div className="text-center py-16">
              <Award className="h-16 w-16 text-luxury-gold/50 mx-auto mb-6" />
              <h3 className="font-playfair text-2xl font-semibold text-luxury-black mb-4">
                No Programs Available
              </h3>
              <p className="font-inter text-luxury-black/70 max-w-md mx-auto">
                We're currently developing new apprenticeship programs. Check back soon for exciting opportunities!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {apprenticeships.map((course) => (
                <Card key={course.id} className="card-luxury hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-4">
                      <Badge variant="outline" className="text-luxury-gold border-luxury-gold">
                        {course.duration_weeks} Weeks
                      </Badge>
                      <div className="text-right">
                        <div className="text-2xl font-playfair font-bold text-luxury-gold">
                          ₵{course.price}
                        </div>
                        <div className="text-sm text-luxury-black/70">Total Investment</div>
                      </div>
                    </div>
                    <CardTitle className="font-playfair text-xl text-luxury-black">
                      {course.title}
                    </CardTitle>
                    <CardDescription className="font-inter text-luxury-black/70">
                      {course.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm font-inter text-luxury-black/70">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {course.duration_weeks} weeks
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        Max {course.max_capacity} students
                      </div>
                    </div>

                    {course.requirements && (
                      <div className="bg-luxury-gold/5 p-3 rounded-lg">
                        <h5 className="font-inter font-medium text-luxury-black mb-2">Requirements:</h5>
                        <p className="text-sm font-inter text-luxury-black/70">{course.requirements}</p>
                      </div>
                    )}

                    <Button 
                      onClick={() => {
                        if (!isSignedIn) {
                          toast({
                            title: "Sign In Required",
                            description: "Please sign in to apply for apprenticeships",
                            variant: "destructive"
                          });
                          return;
                        }
                        toast({
                          title: "Application Started",
                          description: "Contact us to complete your application",
                        });
                      }}
                      className="w-full btn-luxury"
                    >
                      <Star className="h-4 w-4 mr-2" />
                      Apply Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Apprenticeship;