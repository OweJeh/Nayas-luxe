import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Star, Users, Calendar, CheckCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";

const Apprenticeship = () => {
  const { toast } = useToast();

  const programs = [
    {
      title: "Makeup Artistry Certification",
      duration: "12 weeks",
      price: "₵2,500",
      description: "Master professional makeup techniques from basic to advanced",
      skills: ["Color Theory", "Bridal Makeup", "Editorial Looks", "Airbrush Techniques"]
    },
    {
      title: "Lash Technician Course",
      duration: "8 weeks",
      price: "₵1,800",
      description: "Learn the art of lash extensions and treatments",
      skills: ["Classic Extensions", "Volume Lashes", "Lash Lifting", "Safety Protocols"]
    },
    {
      title: "Nail Technology Program",
      duration: "10 weeks",
      price: "₵2,000",
      description: "Complete nail care and artistry training",
      skills: ["Manicure/Pedicure", "Gel Applications", "Nail Art", "Salon Management"]
    },
    {
      title: "Hair Braiding Mastery",
      duration: "6 weeks",
      price: "₵1,500",
      description: "Traditional and modern braiding techniques",
      skills: ["Protective Styles", "Box Braids", "Cornrows", "Hair Health"]
    }
  ];

  const handleApplicationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Application Submitted! 🎓",
      description: "Thank you for your interest! We'll contact you within 48 hours to discuss next steps.",
    });
  };

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      
      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="relative min-h-[60vh] flex items-center justify-center mb-16 pt-20">
          <div className="absolute inset-0">
            <img 
              src="/lovable-uploads/1a6970cc-f704-4886-9f0f-0f909832f3d2.png" 
              alt="Naya's Luxe Background" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-luxury-black/40"></div>
          </div>
          
          <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in-up">
              Beauty Apprenticeship Programs
            </h1>
            <p className="font-inter text-lg text-white/90 max-w-3xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              Launch your career in the beauty industry with our comprehensive training programs. 
              Learn from experienced professionals and earn industry-recognized certifications.
            </p>
          </div>
        </section>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="text-center mb-16" style={{display: 'none'}}>
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-luxury-black mb-6 animate-fade-in-up">
              Beauty Apprenticeship Programs
            </h1>
            <p className="font-inter text-lg text-luxury-black/70 max-w-3xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              Launch your career in the beauty industry with our comprehensive training programs. 
              Learn from experienced professionals and earn industry-recognized certifications.
            </p>
          </div>

          {/* Programs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {programs.map((program, index) => (
              <Card key={program.title} className="card-luxury hover-lift animate-fade-in-up" style={{animationDelay: `${index * 0.1 + 0.4}s`}}>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <GraduationCap className="h-8 w-8 text-luxury-gold" />
                    <span className="bg-luxury-gold/20 text-luxury-gold px-3 py-1 rounded-full text-sm font-inter font-medium">
                      {program.duration}
                    </span>
                  </div>
                  <CardTitle className="font-playfair text-xl text-luxury-black">
                    {program.title}
                  </CardTitle>
                  <CardDescription className="font-inter">
                    {program.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {program.skills.map((skill) => (
                      <div key={skill} className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-luxury-gold flex-shrink-0" />
                        <span className="font-inter text-sm text-luxury-black/70">{skill}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="pt-4 border-t border-luxury-gold/20">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-playfair text-2xl font-bold text-luxury-gold">
                        {program.price}
                      </span>
                      <span className="font-inter text-sm text-luxury-black/60">
                        Payment plans available
                      </span>
                    </div>
                    <Button 
                      className="w-full btn-luxury"
                      onClick={() => document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                      Apply Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Application Form */}
          <div className="max-w-4xl mx-auto" id="application-form">
            <Card className="card-luxury animate-fade-in-up">
              <CardHeader className="text-center">
                <CardTitle className="font-playfair text-3xl text-luxury-black mb-4">
                  Start Your Beauty Journey
                </CardTitle>
                <CardDescription className="font-inter text-lg">
                  Submit your application and take the first step towards a rewarding career in beauty
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handleApplicationSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName" className="font-inter font-medium">First Name</Label>
                      <Input id="firstName" placeholder="Your first name" required />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="font-inter font-medium">Last Name</Label>
                      <Input id="lastName" placeholder="Your last name" required />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="email" className="font-inter font-medium">Email Address</Label>
                      <Input id="email" type="email" placeholder="your.email@example.com" required />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="font-inter font-medium">Phone Number</Label>
                      <Input id="phone" type="tel" placeholder="+233 XX XXX XXXX" required />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="font-inter font-medium">Preferred Program</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a program" />
                        </SelectTrigger>
                        <SelectContent>
                          {programs.map((program) => (
                            <SelectItem key={program.title} value={program.title.toLowerCase().replace(/\s+/g, '-')}>
                              {program.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="font-inter font-medium">Experience Level</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Complete Beginner</SelectItem>
                          <SelectItem value="some-experience">Some Experience</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced (Career Change)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="motivation" className="font-inter font-medium">
                      Why do you want to join our apprenticeship program?
                    </Label>
                    <Textarea 
                      id="motivation" 
                      placeholder="Tell us about your passion for beauty and your career goals..."
                      rows={4}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="availability" className="font-inter font-medium">
                      Availability (Optional)
                    </Label>
                    <Textarea 
                      id="availability" 
                      placeholder="What days and times work best for you? Any scheduling constraints?"
                      rows={3}
                    />
                  </div>

                  <Button type="submit" className="w-full btn-luxury text-lg py-6">
                    <GraduationCap className="mr-2 h-5 w-5" />
                    Submit Application
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Program Benefits */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="card-luxury text-center animate-fade-in-up" style={{animationDelay: '0.8s'}}>
              <CardContent className="pt-6">
                <Star className="h-12 w-12 text-luxury-gold mx-auto mb-4" />
                <h3 className="font-playfair text-xl font-semibold text-luxury-black mb-2">
                  Expert Instructors
                </h3>
                <p className="font-inter text-luxury-black/70">
                  Learn from certified professionals with years of industry experience
                </p>
              </CardContent>
            </Card>

            <Card className="card-luxury text-center animate-fade-in-up" style={{animationDelay: '1s'}}>
              <CardContent className="pt-6">
                <Users className="h-12 w-12 text-luxury-gold mx-auto mb-4" />
                <h3 className="font-playfair text-xl font-semibold text-luxury-black mb-2">
                  Small Class Sizes
                </h3>
                <p className="font-inter text-luxury-black/70">
                  Personalized attention with maximum 8 students per class
                </p>
              </CardContent>
            </Card>

            <Card className="card-luxury text-center animate-fade-in-up" style={{animationDelay: '1.2s'}}>
              <CardContent className="pt-6">
                <Clock className="h-12 w-12 text-luxury-gold mx-auto mb-4" />
                <h3 className="font-playfair text-xl font-semibold text-luxury-black mb-2">
                  Flexible Scheduling
                </h3>
                <p className="font-inter text-luxury-black/70">
                  Evening and weekend classes available to fit your lifestyle
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Apprenticeship;