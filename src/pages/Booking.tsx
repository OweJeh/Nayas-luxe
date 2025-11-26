import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, User, Phone, Mail, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import Header from "@/components/Header";
import TwoStepBookingForm from "@/components/TwoStepBookingForm";
import useSiteSettings from "@/hooks/useSiteSettings";

const Booking = () => {
  const { profile, isSignedIn } = useAuth();
  const { settings } = useSiteSettings();

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-luxury-black mb-4 animate-fade-in-up">
              Book Your Appointment
            </h1>
            <p className="font-inter text-lg text-luxury-black/70 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              Schedule your luxury beauty experience with our expert team
            </p>
          </div>

          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Booking Form */}
              <div className="lg:col-span-3">
                <Card className="card-luxury animate-fade-in-left">
                  <CardHeader>
                    <CardTitle className="font-playfair text-2xl text-luxury-black flex items-center">
                      <Calendar className="mr-3 h-6 w-6 text-luxury-gold" />
                      Book Your Luxury Experience
                    </CardTitle>
                    <CardDescription className="font-inter">
                      Choose your service and schedule your appointment in just a few steps
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <TwoStepBookingForm />
                  </CardContent>
                </Card>
              </div>

              {/* Booking Summary */}
              <div className="lg:col-span-1">
                <Card className="card-luxury animate-fade-in-right">
                  <CardHeader>
                    <CardTitle className="font-playfair text-xl text-luxury-black">
                      Booking Summary
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {isSignedIn && profile ? (
                      <>
                        <div className="flex items-center space-x-3">
                          <User className="h-5 w-5 text-luxury-gold" />
                          <span className="font-inter text-luxury-black">{profile.full_name}</span>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <Sparkles className="h-5 w-5 text-luxury-gold" />
                          <span className="font-inter text-luxury-black">Loyalty Points: {profile.loyalty_points} ⭐</span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-4">
                        <p className="font-inter text-luxury-black/70 mb-4">
                          Sign in to earn loyalty points and track your appointments
                        </p>
                        <Button 
                          onClick={() => window.location.href = '/auth'}
                          className="btn-luxury"
                        >
                          Sign In
                        </Button>
                      </div>
                    )}

                    <div className="border-t border-luxury-gold/20 pt-4">
                      <h4 className="font-playfair font-semibold text-luxury-black mb-3">Booking Policies</h4>
                      {settings?.booking_policy || settings?.loyalty_policy_text ? (
                        <div className="text-sm font-inter text-luxury-black/70 space-y-2">
                          {settings?.booking_policy && <p>{settings.booking_policy}</p>}
                          {settings?.loyalty_policy_text && <p>{settings.loyalty_policy_text}</p>}
                        </div>
                      ) : (
                        <ul className="space-y-2 text-sm font-inter text-luxury-black/70">
                          <li>• 24-hour cancellation policy</li>
                          <li>• 15-minute grace period</li>
                          <li>• Earn 10 points per ₵100 spent</li>
                          <li>• Redeem 100 points = ₵10 discount</li>
                        </ul>
                      )}
                    </div>

                    {settings?.loyalty_rewards_text && (
                      <div className="bg-luxury-gold/10 p-4 rounded-lg">
                        <p className="text-sm font-inter text-luxury-black">
                          {settings.loyalty_rewards_text}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Contact Info */}
                <Card className="card-luxury mt-6">
                  <CardHeader>
                    <CardTitle className="font-playfair text-lg text-luxury-black">Need Help?</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <ContactSnippet />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Booking;

const ContactSnippet = () => {
  const { settings } = useSiteSettings();
  const phone = settings.contact_phone || '+233 XX XXX XXXX';
  const email = settings.contact_email || 'info@nayasluxe.com';

  return (
    <>
      <div className="flex items-center space-x-3 text-sm">
        <Phone className="h-4 w-4 text-luxury-gold" />
        <a href={`tel:${(phone || '').replace(/\s+/g, '')}`} className="font-inter no-underline hover:text-luxury-gold">
          {phone}
        </a>
      </div>
      <div className="flex items-center space-x-3 text-sm">
        <Mail className="h-4 w-4 text-luxury-gold" />
        <a href={`mailto:${email}`} className="font-inter no-underline hover:text-luxury-gold">
          {email}
        </a>
      </div>
    </>
  );
};