import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Phone, Mail, Clock, MessageSquare, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import useSiteSettings from "@/hooks/useSiteSettings";

const Contact = () => {
  const { toast } = useToast();
  const [messageType, setMessageType] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message Sent Successfully! 📧",
      description: "We'll get back to you within 24 hours. Thank you for contacting Naya's Luxe!",
    });
  };

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-luxury-black mb-4 animate-fade-in-up">
              Contact & Support
            </h1>
            <p className="font-inter text-lg text-luxury-black/70 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              We're here to help with any questions or feedback
            </p>
          </div>

          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Contact Form */}
              <div className="animate-fade-in-left">
                <Card className="card-luxury">
                  <CardHeader>
                    <CardTitle className="font-playfair text-2xl text-luxury-black flex items-center">
                      <MessageSquare className="mr-3 h-6 w-6 text-luxury-gold" />
                      Send us a Message
                    </CardTitle>
                    <CardDescription className="font-inter">
                      Whether you have questions, feedback, or need support, we'd love to hear from you
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName" className="font-inter font-medium">First Name</Label>
                          <Input id="firstName" placeholder="Your first name" required />
                        </div>
                        <div>
                          <Label htmlFor="lastName" className="font-inter font-medium">Last Name</Label>
                          <Input id="lastName" placeholder="Your last name" required />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="email" className="font-inter font-medium">Email Address</Label>
                        <Input id="email" type="email" placeholder="your.email@example.com" required />
                      </div>

                      <div>
                        <Label htmlFor="phone" className="font-inter font-medium">Phone Number (Optional)</Label>
                        <Input id="phone" type="tel" placeholder="+233 XX XXX XXXX" />
                      </div>

                      <div>
                        <Label className="font-inter font-medium">Message Type</Label>
                        <Select value={messageType} onValueChange={setMessageType}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select message type" />
                          </SelectTrigger>
                          <SelectContent className="bg-luxury-cream border-luxury-gold/20 shadow-lg">
                            <SelectItem value="general">General Inquiry</SelectItem>
                            <SelectItem value="booking">Booking Question</SelectItem>
                            <SelectItem value="complaint">Complaint</SelectItem>
                            <SelectItem value="compliment">Compliment</SelectItem>
                            <SelectItem value="suggestion">Suggestion</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="subject" className="font-inter font-medium">Subject</Label>
                        <Input id="subject" placeholder="Brief description of your message" required />
                      </div>

                      <div>
                        <Label htmlFor="message" className="font-inter font-medium">Message</Label>
                        <Textarea 
                          id="message" 
                          placeholder="Please share your thoughts, questions, or feedback..."
                          rows={6}
                          required
                        />
                      </div>

                      <Button type="submit" className="w-full btn-luxury text-lg py-6">
                        Send Message
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Contact Info & Complaint Section */}
              <div className="space-y-6 animate-fade-in-right">
                {/* Contact Information */}
                <Card className="card-luxury">
                  <CardHeader>
                    <CardTitle className="font-playfair text-xl text-luxury-black">
                      Get in Touch
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    {/* Use site settings when available, otherwise fall back to defaults */}
                    <ContactInfo />

                    <div className="flex items-start space-x-4">
                      <Clock className="h-5 w-5 text-luxury-gold mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-inter font-semibold text-luxury-black">Business Hours</h4>
                        <div className="font-inter text-luxury-black/70 space-y-1">
                          <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
                          <p>Saturday: 8:00 AM - 7:00 PM</p>
                          <p>Sunday: 10:00 AM - 4:00 PM</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Complaint Resolution */}
                <Card className="card-luxury border-orange-200">
                  <CardHeader>
                    <CardTitle className="font-playfair text-xl text-luxury-black flex items-center">
                      <AlertTriangle className="mr-3 h-5 w-5 text-orange-500" />
                      Complaint Resolution
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <p className="font-inter text-luxury-black/70">
                      Your satisfaction is our priority. If you have any concerns:
                    </p>
                    
                    <ul className="space-y-2 font-inter text-sm text-luxury-black/70">
                      <li>• We respond to all complaints within 24 hours</li>
                      <li>• Complaints are reviewed by our management team</li>
                      <li>• We provide detailed resolution plans</li>
                      <li>• Follow-up calls to ensure satisfaction</li>
                    </ul>

                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <p className="font-inter text-sm text-orange-800">
                        <strong>Priority Support:</strong> Urgent complaints receive immediate attention. 
                        Call us directly for same-day resolution.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Response Time */}
                <Card className="card-luxury bg-luxury-gold/10">
                  <CardContent className="pt-6">
                    <h4 className="font-playfair font-semibold text-luxury-black mb-3">Response Times</h4>
                    <div className="space-y-2 font-inter text-sm text-luxury-black/70">
                      <p>📧 Email inquiries: Within 24 hours</p>
                      <p>📱 WhatsApp messages: Within 2 hours</p>
                      <p>📞 Phone calls: Immediate during business hours</p>
                      <p>🚨 Urgent complaints: Within 1 hour</p>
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

export default Contact;

// Small presentational component kept at bottom to access hook and render consistently
const ContactInfo = () => {
  const { settings, loading } = useSiteSettings();

  const email = settings.contact_email || 'info@nayasluxe.com';
  const phone = settings.contact_phone || '+233 XX XXX XXXX';
  const address = settings.contact_address || '123 Beauty Boulevard, Accra, Ghana';

  return (
    <>
      <div className="flex items-start space-x-4">
        <MapPin className="h-5 w-5 text-luxury-gold mt-1 flex-shrink-0" />
        <div>
          <h4 className="font-inter font-semibold text-luxury-black">Location</h4>
          <p className="font-inter text-luxury-black/70">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline hover:text-luxury-gold"
            >
              {address}
            </a>
          </p>
        </div>
      </div>

      <div className="flex items-start space-x-4">
        <Phone className="h-5 w-5 text-luxury-gold mt-1 flex-shrink-0" />
        <div>
          <h4 className="font-inter font-semibold text-luxury-black">Phone</h4>
            <p className="font-inter text-luxury-black/70">
            <a href={`tel:${(phone || '').replace(/\s+/g, '')}`} className="no-underline hover:text-luxury-gold">
              {phone}
            </a>
          </p>
          <p className="font-inter text-luxury-black/70">WhatsApp Available</p>
        </div>
      </div>

      <div className="flex items-start space-x-4">
        <Mail className="h-5 w-5 text-luxury-gold mt-1 flex-shrink-0" />
        <div>
          <h4 className="font-inter font-semibold text-luxury-black">Email</h4>
          <p className="font-inter text-luxury-black/70">
            <a href={`mailto:${email}`} className="no-underline hover:text-luxury-gold">
              {email}
            </a>
          </p>
        </div>
      </div>
    </>
  );
};