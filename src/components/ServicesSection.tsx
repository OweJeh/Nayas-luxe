import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Palette, Eye, Sparkles, Scissors } from "lucide-react";
import { Link } from "react-router-dom";

const ServicesSection = () => {
  const services = [
    {
      icon: Palette,
      title: "Professional Makeup",
      description: "Glamorous makeup for every occasion, from natural day looks to stunning evening transformations",
      features: ["Bridal Makeup", "Party Glam", "Corporate Look", "Photoshoot Ready"],
      price: "Starting from ₵150",
      href: "/booking/makeup",
      gradient: "from-pink-100 to-rose-100"
    },
    {
      icon: Eye,
      title: "Lash Extensions",
      description: "Enhance your natural beauty with premium lash extensions and treatments",
      features: ["Classic Lashes", "Volume Lashes", "Lash Lift", "Lash Tinting"],
      price: "Starting from ₵200",
      href: "/booking/lashes",
      gradient: "from-purple-100 to-pink-100"
    },
    {
      icon: Sparkles,
      title: "Nail Artistry",
      description: "Exquisite nail designs and treatments for the perfect finishing touch",
      features: ["Gel Manicure", "Nail Art", "French Tips", "Pedicure"],
      price: "Starting from ₵80",
      href: "/booking/nails",
      gradient: "from-amber-100 to-orange-100"
    },
    {
      icon: Scissors,
      title: "Hair Braiding",
      description: "Stunning braided styles that celebrate your natural beauty and heritage",
      features: ["Box Braids", "Cornrows", "Twist Styles", "Protective Styles"],
      price: "Starting from ₵120",
      href: "/booking/hair",
      gradient: "from-emerald-100 to-teal-100"
    }
  ];

  return (
    <section className="py-20 bg-luxury-cream">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-luxury-black mb-6 animate-fade-in-up">
            Our Premium Services
          </h2>
          <p className="font-inter text-lg text-luxury-black/70 max-w-2xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Discover our range of luxury beauty services, each designed to enhance your natural elegance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card 
                key={service.title} 
                className="card-luxury hover-lift group animate-fade-in-up"
                style={{animationDelay: `${index * 0.1 + 0.4}s`}}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${service.gradient} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-8 w-8 text-luxury-gold" />
                  </div>
                  <CardTitle className="font-playfair text-xl text-luxury-black">
                    {service.title}
                  </CardTitle>
                  <CardDescription className="font-inter text-luxury-black/60">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center text-sm font-inter text-luxury-black/70">
                        <Sparkles className="h-3 w-3 text-luxury-gold mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="pt-4 border-t border-luxury-gold/20">
                    <p className="font-playfair text-lg font-semibold text-luxury-gold mb-4">
                      {service.price}
                    </p>
                    <Link to={service.href}>
                      <Button variant="luxury" className="w-full hover-glow">
                        Book Now
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;