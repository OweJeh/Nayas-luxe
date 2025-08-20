import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, Star } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-hero">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-luxury-cream">
        <div className="absolute inset-0 bg-gradient-to-br from-luxury-black/60 via-luxury-gold/20 to-luxury-cream/30" />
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
          {/* Main Heading */}
          <div className="animate-fade-in-up">
            <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl font-bold text-luxury-black mb-6">
              Experience
              <span className="block text-luxury-gold">Luxury Beauty</span>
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

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-luxury-gold rounded-full flex justify-center">
          <div className="w-1 h-3 bg-luxury-gold rounded-full mt-2 animate-pulse"></div>
        </div>
      </div>
    </section>
  );
};

export default Hero;