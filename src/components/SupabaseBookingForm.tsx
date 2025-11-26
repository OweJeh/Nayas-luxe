import { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Clock, Sparkles, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  price_min: number;
  price_max: number;
  duration_minutes: number;
}

interface BookingFormProps {
  selectedServiceId?: string;
}

const SupabaseBookingForm = ({ selectedServiceId }: BookingFormProps) => {
  const { user, profile, isSignedIn } = useAuth();
  const { toast } = useToast();
  const { service: routeService } = useParams();
  
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<string>(selectedServiceId || "");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingServices, setLoadingServices] = useState(true);

  // Redirect to auth if not signed in
  if (!isSignedIn) {
    return <Navigate to="/auth" replace />;
  }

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

      // Auto-select service based on route parameter
      if (routeService && data) {
        const categoryMap: Record<string, string> = {
          'makeup': 'makeup',
          'lashes': 'lashes', 
          'nails': 'nails',
          'hair': 'hair'
        };

        const categoryServices = data.filter(s => s.category === categoryMap[routeService]);
        if (categoryServices.length > 0) {
          setSelectedService(categoryServices[0].id);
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
  }, [routeService]);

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

      // Calculate discounted price at booking time
      const discount = service.discount_percentage || 0;
      const discountedPrice = Math.round(service.price_min * (1 - discount / 100));

      const { error } = await supabase
        .from('appointments')
        .insert({
          client_id: user.id,
          service_id: selectedService,
          appointment_date: selectedDate,
          appointment_time: selectedTime,
          price: discountedPrice,
          notes: notes || null,
          status: 'pending'
        });

      if (error) {
        console.error('Error creating appointment:', error);
        toast({
          title: "Booking Failed",
          description: error.message || "Failed to create appointment. Please try again.",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Booking Confirmed! ✨",
        description: "Your appointment has been scheduled. We'll contact you with confirmation details.",
      });

      // Reset form
      setSelectedService("");
      setSelectedDate("");
      setSelectedTime("");
      setNotes("");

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

  const getServicesByCategory = () => {
    const categories: Record<string, Service[]> = {};
    services.forEach(service => {
      if (!categories[service.category]) {
        categories[service.category] = [];
      }
      categories[service.category].push(service);
    });
    return categories;
  };

  const selectedServiceData = services.find(s => s.id === selectedService);
  const servicesByCategory = getServicesByCategory();

  if (loadingServices) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleBooking} className="space-y-6">
      {/* Service Selection */}
      <div>
        <Label className="font-inter font-medium">Select Service</Label>
        <Select value={selectedService} onValueChange={setSelectedService}>
          <SelectTrigger className="bg-luxury-cream border-luxury-gold/30">
            <SelectValue placeholder="Choose a service" />
          </SelectTrigger>
          <SelectContent className="bg-luxury-cream border-luxury-gold/30 shadow-luxury max-h-96 overflow-y-auto">
            {Object.entries(servicesByCategory).map(([category, categoryServices]) => (
              <div key={category}>
                <div className="px-2 py-1 text-xs font-semibold text-luxury-gold bg-luxury-gold/10 sticky top-0 capitalize">
                  {category}
                </div>
                {categoryServices.map((service) => (
                  <SelectItem key={service.id} value={service.id} className="hover:bg-luxury-gold/10">
                    <div className="flex justify-between items-center w-full">
                      <div>
                        <div className="font-medium">{service.name}</div>
                        <div className="text-sm text-luxury-black/70">{service.description}</div>
                      </div>
                      <div className="ml-4 text-right">
                          <div className="text-luxury-gold font-medium">
                            {service.discount_percentage ? (
                              <>
                                <span className="line-through text-sm text-luxury-black/60 mr-2">₵{service.price_min}{service.price_min !== service.price_max && ` - ₵${service.price_max}`}</span>
                                <span>₵{Math.round(service.price_min * (1 - (service.discount_percentage || 0) / 100))}{service.price_min !== service.price_max && ` - ₵${Math.round(service.price_max * (1 - (service.discount_percentage || 0) / 100))}`}</span>
                              </>
                            ) : (
                              <span>₵{service.price_min}{service.price_min !== service.price_max && ` - ₵${service.price_max}`}</span>
                            )}
                          </div>
                          <div className="text-xs text-luxury-black/60">
                            {service.duration_minutes} mins
                          </div>
                        </div>
                    </div>
                  </SelectItem>
                ))}
              </div>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Date and Time */}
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
          />
        </div>
        <div>
          <Label className="font-inter font-medium">Preferred Time</Label>
          <Select value={selectedTime} onValueChange={setSelectedTime}>
            <SelectTrigger className="bg-luxury-cream border-luxury-gold/30">
              <SelectValue placeholder="Select time slot" />
            </SelectTrigger>
            <SelectContent className="bg-luxury-cream border-luxury-gold/30 shadow-luxury">
              {timeSlots.map((time) => (
                <SelectItem key={time} value={time} className="hover:bg-luxury-gold/10">
                  {time}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
        />
      </div>

      {/* Service Summary */}
      {selectedServiceData && (
        <Card className="bg-luxury-gold/10 border-luxury-gold/20">
          <CardHeader className="pb-3">
            <CardTitle className="font-playfair text-lg text-luxury-black flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-luxury-gold" />
              Booking Summary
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
            {selectedDate && (
              <div className="flex justify-between">
                <span className="font-inter text-luxury-black">Date:</span>
                <span className="font-inter text-luxury-black">{new Date(selectedDate).toLocaleDateString()}</span>
              </div>
            )}
            {selectedTime && (
              <div className="flex justify-between">
                <span className="font-inter text-luxury-black">Time:</span>
                <span className="font-inter text-luxury-black">{selectedTime}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Button 
        type="submit" 
        className="w-full btn-luxury text-lg py-6" 
        disabled={isSubmitting || !selectedService}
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
  );
};

export default SupabaseBookingForm;