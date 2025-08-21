import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, Star } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src="/lovable-uploads/1a6970cc-f704-4886-9f0f-0f909832f3d2.png" 
          alt="Naya's Luxe Background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-luxury-black/40 via-luxury-gold/10 to-luxury-cream/20" />
        <div className="absolute top-20 left-10 animate-float">
          <Sparkles className="h-16 w-16 text-luxury-gold/30" />
        </div>
        <div className="absolute bottom-32 right-16 animate-float" style={{animationDelay: '1s'}}>
          <Star className="h-12 w-12 text-luxury-gold/40" />
        </div>
        <div className="absolute top-1/3 right-1/4 animate-float" style={{animationDelay: '2s'}}>
          <Sparkles className="h-8 w-8 text-luxury-gold/25" />
        </div>
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Logo */}
          <div className="animate-fade-in-up mb-8">
            <img 
              src="/lovable-uploads/8fe4087e-b35e-4dd8-abe2-d0ed508a5633.png" 
              alt="Naya's Luxe Logo" 
              className="h-24 w-auto mx-auto mb-6"
            />
          </div>

          {/* Main Heading */}
          <div className="animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl font-bold text-luxury-black mb-6">
              Welcome to
              <span className="block text-luxury-gold">Naya's Luxe</span>
            </h1>
          </div>

          {/* Subtitle */}
          <div className="animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            <p className="font-inter text-lg md:text-xl text-luxury-black/80 mb-8 max-w-2xl mx-auto leading-relaxed">
              Indulge in premium beauty services with our expert stylists. From stunning makeup to flawless nails, 
              we create your perfect look with unmatched elegance.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="animate-fade-in-up flex flex-col sm:flex-row gap-4 justify-center items-center mb-12" style={{animationDelay: '0.4s'}}>
            <Link to="/booking">
              <Button size="lg" variant="luxury" className="text-lg px-8 py-4">
                <Calendar className="mr-2 h-5 w-5" />
                Book Your Session
              </Button>
            </Link>
            <Link to="/services">
              <Button variant="elegant" size="lg" className="text-lg px-8 py-4">
                Explore Services
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="animate-fade-in-up grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto" style={{animationDelay: '0.6s'}}>
            <div className="text-center">
              <div className="text-3xl font-playfair font-bold text-luxury-gold mb-2">500+</div>
              <div className="text-luxury-black/70 font-inter">Happy Clients</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-playfair font-bold text-luxury-gold mb-2">4.9★</div>
              <div className="text-luxury-black/70 font-inter">Customer Rating</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-playfair font-bold text-luxury-gold mb-2">5</div>
              <div className="text-luxury-black/70 font-inter">Years Experience</div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
};

export default Hero;