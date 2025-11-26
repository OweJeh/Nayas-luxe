import { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Clock, 
  Sparkles, 
  CheckCircle, 
  ArrowLeft, 
  ArrowRight, 
  Palette,
  Eye,
  Scissors,
  Droplet,
  Heart
} from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import useSiteSettings from "@/hooks/useSiteSettings";

interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  price_min: number;
  price_max: number;
  duration_minutes: number;
}

interface ServiceCategory {
  name: string;
  displayName: string;
  icon: React.ComponentType<any>;
  color: string;
  description: string;
}

const TwoStepBookingForm = () => {
  const { user, profile, isSignedIn } = useAuth();
  const { toast } = useToast();
  const { settings } = useSiteSettings();
  const { service: routeService } = useParams();
  
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedService, setSelectedService] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingServices, setLoadingServices] = useState(true);
  const [pointsRate, setPointsRate] = useState<number>(10); // points needed for 1 GHS
  const [pointsPerBooking, setPointsPerBooking] = useState<number>(50);
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);

  // Redirect to auth if not signed in
  if (!isSignedIn) {
    return <Navigate to="/auth" replace />;
  }

  const categories: ServiceCategory[] = [
    {
      name: "makeup",
      displayName: "Makeup Artistry",
      icon: Palette,
      color: "from-pink-400 to-rose-500",
      description: "Professional makeup for all occasions"
    },
    {
      name: "lashes",
      displayName: "Lash Extensions",
      icon: Eye,
      color: "from-purple-400 to-pink-500",
      description: "Beautiful lash enhancements and treatments"
    },
    {
      name: "nails",
      displayName: "Nail Artistry",
      icon: Sparkles,
      color: "from-luxury-gold to-yellow-500",
      description: "Stunning nail art and manicures"
    },
    {
      name: "hair",
      displayName: "Hair Styling",
      icon: Scissors,
      color: "from-blue-400 to-indigo-500",
      description: "Expert hair braiding and styling"
    },
    {
      name: "skincare",
      displayName: "Skincare & Spa",
      icon: Droplet,
      color: "from-green-400 to-emerald-500",
      description: "Rejuvenating skincare treatments"
    },
    {
      name: "spa",
      displayName: "Wellness & Spa",
      icon: Heart,
      color: "from-teal-400 to-cyan-500",
      description: "Relaxing spa and wellness services"
    }
  ];

  const timeSlots = [
    "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
    "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
  ];

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true });

      if (error) {
        console.error('Error fetching services:', error);
        return;
      }

      setServices(data || []);

      // Auto-select category based on route parameter
      if (routeService) {
        const categoryMap: Record<string, string> = {
          'makeup': 'makeup',
          'lashes': 'lashes', 
          'nails': 'nails',
          'hair': 'hair',
          'skincare': 'skincare',
          'spa': 'spa'
        };

        const mappedCategory = categoryMap[routeService];
        if (mappedCategory && categories.find(c => c.name === mappedCategory)) {
          setSelectedCategory(mappedCategory);
          setStep(2); // Jump to step 2 if category is pre-selected
        }
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoadingServices(false);
    }
  };

  useEffect(() => {
    fetchServices();

    // Keep services list in sync so price updates propagate to booking UI immediately
    const channel = supabase
      .channel('booking_services_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'services' },
        () => {
          fetchServices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [routeService]);

  // fetch points -> currency rate from settings
  useEffect(() => {
    // Read loyalty settings from global site settings hook
    if (settings) {
      const ptsRate = parseInt(settings.points_to_currency_rate || '', 10);
      if (!isNaN(ptsRate) && ptsRate > 0) setPointsRate(ptsRate);

      const ptsPer = parseInt(settings.points_per_booking || '', 10);
      if (!isNaN(ptsPer) && ptsPer > 0) setPointsPerBooking(ptsPer);
    }
  }, [settings]);

  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setSelectedService(""); // Reset service selection
    setStep(2);
  };

  const handleBackToCategories = () => {
    setStep(1);
    setSelectedService("");
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !profile) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to book an appointment.",
        variant: "destructive"
      });
      return;
    }

    if (!selectedService || !selectedDate || !selectedTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const service = services.find(s => s.id === selectedService);
      if (!service) {
        throw new Error("Service not found");
      }

      // Calculate discounted price at booking time (service discount)
      const discount = service.discount_percentage || 0;
      const discountedPrice = Math.round(service.price_min * (1 - discount / 100));

      // Apply points redemption if opted in
      let finalPrice = discountedPrice;
      const pointsRedeemed = usePoints ? Math.max(0, Math.floor(pointsToRedeem)) : 0;
      let currencyDiscountFromPoints = 0;
      if (pointsRedeemed > 0) {
        // pointsRate = points needed for 1 GHS discount
        currencyDiscountFromPoints = Math.floor(pointsRedeemed / pointsRate);
        finalPrice = Math.max(0, discountedPrice - currencyDiscountFromPoints);
      }

      // Create appointment and return created row
      const { data: createdRows, error: createError } = await supabase
        .from('appointments')
        .insert({
          client_id: user.id,
          service_id: selectedService,
          appointment_date: selectedDate,
          appointment_time: selectedTime,
          price: finalPrice,
          notes: notes || null,
          status: 'pending'
        })
        .select()
        .single();

      if (createError || !createdRows) {
        console.error('Error creating appointment:', createError);
        toast({
          title: "Booking Failed",
          description: (createError && createError.message) || "Failed to create appointment. Please try again.",
          variant: "destructive"
        });
        return;
      }

      // If points were redeemed, record redemption history and deduct points from profile
      if (pointsRedeemed > 0) {
          try {
          const friendlyDesc = `Redeemed ${pointsRedeemed} pts for ${service.name} on ${new Date(selectedDate).toLocaleDateString()} ${selectedTime}`;
          await supabase.from('points_redemption_history').insert({
            user_id: user.id,
            points_redeemed: pointsRedeemed,
            reward_description: friendlyDesc
          });

          // Deduct points from profile
          const newPoints = Math.max(0, (profile?.loyalty_points || 0) - pointsRedeemed);
          await supabase.from('profiles').update({ loyalty_points: newPoints }).eq('user_id', user.id);
        } catch (e) {
          // non-fatal: log and continue
          console.error('Error recording redemption or updating points:', e);
        }
      }

      toast({
        title: "Booking Confirmed! ✨",
        description: "Your appointment has been scheduled. We'll contact you with confirmation details.",
      });

      // Reset form
      setSelectedCategory("");
      setSelectedService("");
      setSelectedDate("");
      setSelectedTime("");
      setNotes("");
      setStep(1);

      // Redirect to dashboard after short delay
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 2000);

    } catch (error) {
      console.error('Error creating appointment:', error);
      toast({
        title: "Booking Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryServices = services.filter(service => service.category === selectedCategory);
  const selectedServiceData = services.find(s => s.id === selectedService);
  const selectedCategoryData = categories.find(c => c.name === selectedCategory);

  if (loadingServices) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center space-x-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
            step >= 1 ? 'bg-luxury-gold text-luxury-black' : 'bg-luxury-gold/20 text-luxury-black/50'
          }`}>
            1
          </div>
          <div className={`h-1 w-16 ${step >= 2 ? 'bg-luxury-gold' : 'bg-luxury-gold/20'}`}></div>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
            step >= 2 ? 'bg-luxury-gold text-luxury-black' : 'bg-luxury-gold/20 text-luxury-black/50'
          }`}>
            2
          </div>
          <div className={`h-1 w-16 ${step >= 3 ? 'bg-luxury-gold' : 'bg-luxury-gold/20'}`}></div>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
            step >= 3 ? 'bg-luxury-gold text-luxury-black' : 'bg-luxury-gold/20 text-luxury-black/50'
          }`}>
            3
          </div>
        </div>
      </div>

      {step === 1 && (
        <div>
          <div className="text-center mb-8">
            <h2 className="font-playfair text-3xl font-bold text-luxury-black mb-2">
              Choose Your Service Category
            </h2>
            <p className="font-inter text-luxury-black/70">
              Select the type of beauty service you'd like to book
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => {
              const IconComponent = category.icon;
              const hasServices = services.some(service => service.category === category.name);
              
              return (
                <Card 
                  key={category.name}
                  className={`card-luxury cursor-pointer transition-all duration-300 hover-lift ${
                    hasServices ? 'hover:border-luxury-gold' : 'opacity-50 cursor-not-allowed'
                  }`}
                  onClick={() => hasServices && handleCategorySelect(category.name)}
                >
                  <CardHeader className="text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-r ${category.color} flex items-center justify-center mb-4`}>
                      <IconComponent className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="font-playfair text-luxury-black">
                      {category.displayName}
                    </CardTitle>
                    <CardDescription className="font-inter">
                      {category.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Badge variant="secondary" className="bg-luxury-gold/10 text-luxury-black">
                      {services.filter(s => s.category === category.name).length} services
                    </Badge>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {step === 2 && selectedCategoryData && (
        <div>
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={handleBackToCategories}
              className="mb-4 w-full sm:w-auto border-luxury-gold/30 hover:bg-luxury-gold/10 hover:border-luxury-gold"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Categories
            </Button>
            <div>
              <h2 className="font-playfair text-xl sm:text-2xl font-bold text-luxury-black">
                {selectedCategoryData.displayName}
              </h2>
              <p className="font-inter text-sm sm:text-base text-luxury-black/70">
                Choose your specific service
              </p>
            </div>
          </div>

          {categoryServices.length === 0 ? (
            <Card className="card-luxury text-center p-8">
              <p className="font-inter text-luxury-black/70 mb-4">
                No services available in this category yet.
              </p>
              <Button onClick={handleBackToCategories} className="btn-luxury">
                Choose Different Category
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categoryServices.map((service) => {
                const discount = service.discount_percentage || 0;
                const discountedMin = Math.round(service.price_min * (1 - discount / 100));
                const discountedMax = Math.round(service.price_max * (1 - discount / 100));

                return (
                <Card 
                  key={service.id}
                  className={`card-luxury cursor-pointer transition-all duration-300 hover-lift ${
                    selectedService === service.id ? 'border-luxury-gold bg-luxury-gold/5' : 'hover:border-luxury-gold'
                  }`}
                  onClick={() => {
                    setSelectedService(service.id);
                    setStep(3);
                  }}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="font-playfair text-luxury-black text-lg">
                          {service.name}
                        </CardTitle>
                        <CardDescription className="font-inter">
                          {service.description}
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="ml-4">
                        {service.duration_minutes} mins
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div className="text-luxury-gold font-playfair font-semibold text-xl">
                        {discount > 0 ? (
                          <>
                            <span className="line-through text-sm text-luxury-black/60 mr-2">₵{service.price_min}{service.price_min !== service.price_max && ` - ₵${service.price_max}`}</span>
                            <span>₵{discountedMin}{discountedMax !== discountedMin && ` - ₵${discountedMax}`}</span>
                          </>
                        ) : (
                          <span>₵{service.price_min}{service.price_min !== service.price_max && ` - ₵${service.price_max}`}</span>
                        )}
                      </div>
                      <Button variant="outline" size="sm">
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {step === 3 && selectedServiceData && (
        <form onSubmit={handleBooking} className="space-y-6">
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => setStep(2)}
              className="mb-4 w-full sm:w-auto border-luxury-gold/30 hover:bg-luxury-gold/10 hover:border-luxury-gold"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Services
            </Button>
            <div>
              <h2 className="font-playfair text-xl sm:text-2xl font-bold text-luxury-black">
                Book Your Appointment
              </h2>
              <p className="font-inter text-sm sm:text-base text-luxury-black/70">
                {selectedServiceData.name} - {selectedCategoryData?.displayName}
              </p>
            </div>
          </div>

          {/* Service Summary */}
          <Card className="bg-luxury-gold/10 border-luxury-gold/20">
            <CardHeader className="pb-3">
              <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
                <CheckCircle className="h-5 w-5 mr-2 text-luxury-gold" />
                Selected Service
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="font-inter text-luxury-black">Service:</span>
                <span className="font-inter font-medium text-luxury-black">{selectedServiceData.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-inter text-luxury-black">Price:</span>
                <span className="font-playfair font-semibold text-luxury-gold">
                  {selectedServiceData.discount_percentage ? (
                    <>
                      <span className="line-through text-sm text-luxury-black/60 mr-2">₵{selectedServiceData.price_min}{selectedServiceData.price_min !== selectedServiceData.price_max && ` - ₵${selectedServiceData.price_max}`}</span>
                      <span>₵{Math.round(selectedServiceData.price_min * (1 - (selectedServiceData.discount_percentage || 0) / 100))}</span>
                      {selectedServiceData.discount_percentage > 0 && (
                        <Badge variant="destructive" className="ml-2 text-xs">-{selectedServiceData.discount_percentage}%</Badge>
                      )}
                    </>
                  ) : (
                    <>₵{selectedServiceData.price_min}{selectedServiceData.price_min !== selectedServiceData.price_max && ` - ₵${selectedServiceData.price_max}`}</>
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-inter text-luxury-black">Duration:</span>
                <span className="font-inter text-luxury-black">{selectedServiceData.duration_minutes} minutes</span>
              </div>
              {/* Show booking policy for the selected service (per-service override if present) */}
              <div className="mt-2 p-3 bg-white/70 rounded-md border border-luxury-gold/10">
                <h4 className="font-inter font-semibold text-sm mb-1">Booking Policy</h4>
                <p className="text-sm text-luxury-black/70">
                  { (settings?.service_booking_policies && selectedService && settings.service_booking_policies[selectedService])
                    || settings?.booking_policy
                    || '24-hour advance booking required. Same-day appointments subject to availability.' }
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Date and Time Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date" className="font-inter font-medium">Preferred Date</Label>
              <Input 
                id="date" 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required 
                className="bg-luxury-cream border-luxury-gold/30"
              />
            </div>
            <div>
              <Label className="font-inter font-medium">Preferred Time</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {timeSlots.map((time) => (
                  <Button
                    key={time}
                    type="button"
                    variant={selectedTime === time ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedTime(time)}
                    className={selectedTime === time ? "btn-luxury" : ""}
                  >
                    {time}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Special Requests */}
          <div>
            <Label htmlFor="notes" className="font-inter font-medium">Special Requests (Optional)</Label>
            <Textarea 
              id="notes" 
              placeholder="Any specific requirements or preferences..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="bg-luxury-cream border-luxury-gold/30"
            />
          </div>

          {/* Loyalty Points Redemption */}
          {profile && (
            <div className="bg-white/60 p-4 rounded-md border border-luxury-gold/20">
              <div className="flex items-center justify-between mb-2">
                <div className="font-inter text-sm text-luxury-black">Your Loyalty Points</div>
                <div className="font-playfair font-semibold text-luxury-black">{profile.loyalty_points || 0} pts</div>
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center">
                  <input type="checkbox" checked={usePoints} onChange={(e) => { setUsePoints(e.target.checked); if (!e.target.checked) setPointsToRedeem(0); }} className="mr-2" />
                  <span className="font-inter text-sm">Redeem points for discount</span>
                </label>
                {usePoints && (
                  <div className="flex items-center gap-2">
                    <Input type="number" min={0} max={profile.loyalty_points || 0} value={pointsToRedeem} onChange={(e) => setPointsToRedeem(Number(e.target.value || 0))} className="w-32" />
                    <div className="text-sm text-luxury-black/70">({pointsRate} pts = ₵1)</div>
                  </div>
                )}
              </div>
              {usePoints && (
                <div className="mt-2 text-sm text-luxury-black/70">
                  Estimated discount: ₵{Math.floor((pointsToRedeem || 0) / pointsRate)}
                </div>
              )}
              {usePoints && (
                <div className="mt-2 font-semibold text-luxury-black">
                  Final price: ₵{Math.max(0, Math.round(selectedServiceData.price_min * (1 - (selectedServiceData.discount_percentage || 0) / 100)) - Math.floor((pointsToRedeem || 0) / pointsRate))}
                </div>
              )}
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full btn-luxury text-lg py-6" 
            disabled={isSubmitting || !selectedDate || !selectedTime}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Booking...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Confirm Booking
              </>
            )}
          </Button>

          {profile && (
            <div className="text-center text-sm font-inter text-luxury-black/70">
              You'll earn loyalty points when your appointment is completed!
            </div>
          )}
        </form>
      )}
    </div>
  );
};

export default TwoStepBookingForm;