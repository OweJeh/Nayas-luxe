import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Send, FileText, User, Mail, Phone } from "lucide-react";
import { useAuth } from "@/contexts/SupabaseAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ApprenticeshipApplicationFormProps {
  apprenticeshipId: string;
  apprenticeshipTitle: string;
}

const ApprenticeshipApplicationForm = ({ 
  apprenticeshipId, 
  apprenticeshipTitle 
}: ApprenticeshipApplicationFormProps) => {
  const { user, profile, isSignedIn } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || "",
    email: user?.email || "",
    phone: "",
    experience_level: "",
    motivation_letter: "",
    notes: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !profile) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to submit an application.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('apprenticeship_applications')
        .insert([{
          apprenticeship_id: apprenticeshipId,
          applicant_id: user.id,
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          experience_level: formData.experience_level,
          motivation_letter: formData.motivation_letter,
          notes: formData.notes,
          status: 'pending'
        }]);

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Application Already Submitted",
            description: "You have already applied for this apprenticeship program.",
            variant: "destructive"
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Application Submitted! 🎉",
        description: "Your apprenticeship application has been submitted successfully. We'll review it and get back to you soon."
      });

      setOpen(false);
      // Reset form
      setFormData({
        full_name: profile?.full_name || "",
        email: user?.email || "",
        phone: "",
        experience_level: "",
        motivation_letter: "",
        notes: ""
      });
    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Submission Failed",
        description: "Failed to submit your application. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isSignedIn) {
    return (
      <Button 
        onClick={() => {
          toast({
            title: "Sign In Required",
            description: "Please sign in to apply for apprenticeships",
            variant: "destructive"
          });
        }}
        className="w-full btn-luxury"
      >
        <Send className="h-4 w-4 mr-2" />
        Sign In to Apply
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full btn-luxury">
          <Send className="h-4 w-4 mr-2" />
          Apply Now
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-playfair text-xl">
            Apply for {apprenticeshipTitle}
          </DialogTitle>
          <DialogDescription className="font-inter">
            Fill out this application form to join our apprenticeship program. All fields marked with * are required.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="full_name" className="font-inter font-medium">
                Full Name *
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-luxury-gold" />
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Your full name"
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email" className="font-inter font-medium">
                Email Address *
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-luxury-gold" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your.email@example.com"
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone" className="font-inter font-medium">
                Phone Number
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-luxury-gold" />
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+233 XX XXX XXXX"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="experience_level" className="font-inter font-medium">
                Experience Level *
              </Label>
              <Select 
                value={formData.experience_level} 
                onValueChange={(value) => setFormData({ ...formData, experience_level: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Complete Beginner</SelectItem>
                  <SelectItem value="some_experience">Some Experience</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="motivation_letter" className="font-inter font-medium">
              Motivation Letter *
            </Label>
            <Textarea
              id="motivation_letter"
              value={formData.motivation_letter}
              onChange={(e) => setFormData({ ...formData, motivation_letter: e.target.value })}
              placeholder="Tell us why you want to join this apprenticeship program and what you hope to achieve..."
              rows={4}
              required
            />
            <p className="text-xs text-luxury-black/60 mt-1">
              Minimum 50 characters. Tell us about your passion for beauty services and career goals.
            </p>
          </div>

          <div>
            <Label htmlFor="notes" className="font-inter font-medium">
              Additional Notes
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional information you'd like to share (optional)..."
              rows={2}
            />
          </div>

          <div className="bg-luxury-gold/10 p-4 rounded-lg">
            <div className="flex items-start space-x-2">
              <FileText className="h-5 w-5 text-luxury-gold mt-0.5" />
              <div>
                <h4 className="font-inter font-semibold text-luxury-black mb-1">Application Process</h4>
                <ul className="text-sm font-inter text-luxury-black/70 space-y-1">
                  <li>• Your application will be reviewed within 5-7 business days</li>
                  <li>• Qualified applicants will be contacted for an interview</li>
                  <li>• Final selection will be based on interview performance and program capacity</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="btn-luxury"
              disabled={loading || !formData.full_name || !formData.email || !formData.experience_level || !formData.motivation_letter || formData.motivation_letter.length < 50}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Submit Application
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ApprenticeshipApplicationForm;