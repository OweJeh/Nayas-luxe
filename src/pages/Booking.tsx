import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Clock, User, Phone, Mail, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import Header from "@/components/Header";
import SupabaseBookingForm from "@/components/SupabaseBookingForm";

const Booking = () => {
  const { profile, isSignedIn } = useAuth();
  const { toast } = useToast();

  const services = [
    { value: "makeup", label: "Professional Makeup", price: "₵150 - ₵300" },
    { value: "lashes", label: "Lash Extensions", price: "₵200 - ₵400" },
    { value: "nails", label: "Nail Artistry", price: "₵80 - ₵200" },
    { value: "hair", label: "Hair Braiding", price: "₵120 - ₵350" }
  ];

  const serviceOptions = {
    makeup: {
      "Bridal Makeup": [
        { name: "Classic Bridal", price: "₵300" },
        { name: "Glamour Bridal", price: "₵400" },
        { name: "Traditional Bridal", price: "₵350" }
      ],
      "Party Makeup": [
        { name: "Birthday Party", price: "₵200" },
        { name: "Evening Glam", price: "₵250" },
        { name: "Cocktail Look", price: "₵220" }
      ],
      "Photoshoot Makeup": [
        { name: "Editorial", price: "₵300" },
        { name: "Portrait", price: "₵250" },
        { name: "Fashion", price: "₵350" }
      ],
      "Everyday Makeup": [
        { name: "Natural Look", price: "₵150" },
        { name: "Office Ready", price: "₵180" },
        { name: "Date Night", price: "₵200" }
      ]
    },
    lashes: {
      "Classic Lashes": [
        { name: "Natural Classic", price: "₵200" },
        { name: "Dramatic Classic", price: "₵250" }
      ],
      "Volume Lashes": [
        { name: "Russian Volume", price: "₵350" },
        { name: "Mega Volume", price: "₵400" }
      ],
      "Hybrid Lashes": [
        { name: "Classic + Volume Mix", price: "₵300" }
      ],
      "Lash Maintenance": [
        { name: "Fill-in Service", price: "₵120" },
        { name: "Lash Removal", price: "₵80" }
      ]
    },
    nails: {
      "Manicure": [
        { name: "Classic Manicure", price: "₵80" },
        { name: "Gel Manicure", price: "₵120" },
        { name: "French Manicure", price: "₵100" }
      ],
      "Nail Art": [
        { name: "Simple Nail Art", price: "₵150" },
        { name: "Complex Designs", price: "₵200" },
        { name: "3D Nail Art", price: "₵250" }
      ],
      "Pedicure": [
        { name: "Classic Pedicure", price: "₵100" },
        { name: "Spa Pedicure", price: "₵150" }
      ],
      "Extensions": [
        { name: "Acrylic Extensions", price: "₵180" },
        { name: "Gel Extensions", price: "₵200" }
      ]
    },
    hair: {
      "Braiding Styles": [
        { name: "Box Braids", price: "₵200" },
        { name: "Knotless Braids", price: "₵250" },
        { name: "Fulani Braids", price: "₵220" },
        { name: "Ghana Braids", price: "₵180" }
      ],
      "Protective Styles": [
        { name: "Twist Outs", price: "₵150" },
        { name: "Bantu Knots", price: "₵120" },
        { name: "Cornrows", price: "₵120" }
      ],
      "Natural Hair Care": [
        { name: "Wash & Style", price: "₵100" },
        { name: "Deep Conditioning", price: "₵80" },
        { name: "Trim & Style", price: "₵120" }
      ],
      "Special Occasions": [
        { name: "Bridal Hair", price: "₵350" },
        { name: "Party Updo", price: "₵200" },
        { name: "Formal Styling", price: "₵180" }
      ]
    }
  };

  // Remove unused code since booking form is now handled by SupabaseBookingForm

  const timeSlots = [
    "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
    "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
  ];

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Booking Confirmed! ✨",
      description: "Your appointment has been scheduled. We'll send you a confirmation email shortly.",
    });
  };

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

          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Booking Form */}
              <div className="lg:col-span-2">
                <Card className="card-luxury animate-fade-in-left">
                  <CardHeader>
                    <CardTitle className="font-playfair text-2xl text-luxury-black flex items-center">
                      <Calendar className="mr-3 h-6 w-6 text-luxury-gold" />
                      Appointment Details
                    </CardTitle>
                    <CardDescription className="font-inter">
                      Fill in your details to book your perfect beauty session
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <SupabaseBookingForm />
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
                      <ul className="space-y-2 text-sm font-inter text-luxury-black/70">
                        <li>• 24-hour cancellation policy</li>
                        <li>• 15-minute grace period</li>
                        <li>• Earn 10 points per ₵100 spent</li>
                        <li>• Redeem 100 points = ₵10 discount</li>
                      </ul>
                    </div>

                    <div className="bg-luxury-gold/10 p-4 rounded-lg">
                      <p className="text-sm font-inter text-luxury-black">
                        <strong>New Client Bonus:</strong> Get 50 bonus loyalty points on your first booking!
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Info */}
                <Card className="card-luxury mt-6">
                  <CardHeader>
                    <CardTitle className="font-playfair text-lg text-luxury-black">Need Help?</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-3 text-sm">
                      <Phone className="h-4 w-4 text-luxury-gold" />
                      <span className="font-inter">+233 XX XXX XXXX</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <Mail className="h-4 w-4 text-luxury-gold" />
                      <span className="font-inter">info@nayasluxe.com</span>
                    </div>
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