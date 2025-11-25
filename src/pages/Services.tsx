import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Palette, Eye, Sparkles, Scissors, Star, Clock, Tag, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import { supabase } from "@/integrations/supabase/client";

interface Service {
  id: string;
  name: string;
  description?: string;
  category: string;
  price_min: number;
  price_max: number;
  duration_minutes: number;
  image_url?: string;
  discount_percentage?: number;
  promotion_tag?: string;
  is_featured?: boolean;
  is_active: boolean;
}

const Services = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('is_featured', { ascending: false });

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const groupedServices = services.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = [];
    }
    acc[service.category].push(service);
    return acc;
  }, {} as Record<string, Service[]>);

  const categoryInfo: Record<string, { icon: any; title: string; description: string; href: string }> = {
    makeup: {
      icon: Palette,
      title: "Professional Makeup",
      description: "Transform your look with our expert makeup artistry",
      href: "/booking/makeup"
    },
    lashes: {
      icon: Eye,
      title: "Lash Extensions",
      description: "Enhance your natural beauty with premium lash treatments",
      href: "/booking/lashes"
    },
    nails: {
      icon: Sparkles,
      title: "Nail Artistry",
      description: "Exquisite nail designs and treatments for perfect hands",
      href: "/booking/nails"
    },
    hair: {
      icon: Scissors,
      title: "Hair Braiding",
      description: "Beautiful braided styles celebrating natural hair",
      href: "/booking/hair"
    }
  };

  const serviceCategories = [
    {
      icon: Palette,
      title: "Professional Makeup",
      description: "Transform your look with our expert makeup artistry",
      href: "/booking/makeup",
      services: [
        { name: "Natural Day Look", price: "₵150", duration: "45 min", popular: false },
        { name: "Evening Glam", price: "₵200", duration: "60 min", popular: true },
        { name: "Bridal Makeup", price: "₵300", duration: "90 min", popular: true },
        { name: "Photoshoot Ready", price: "₵250", duration: "75 min", popular: false },
        { name: "Party Makeup", price: "₵180", duration: "50 min", popular: false },
        { name: "Corporate Look", price: "₵120", duration: "30 min", popular: false }
      ]
    },
    {
      icon: Eye,
      title: "Lash Extensions",
      description: "Enhance your natural beauty with premium lash treatments",
      href: "/booking/lashes",
      services: [
        { name: "Classic Lash Extensions", price: "₵200", duration: "2 hours", popular: true },
        { name: "Volume Lash Extensions", price: "₵280", duration: "2.5 hours", popular: true },
        { name: "Hybrid Lash Extensions", price: "₵240", duration: "2 hours", popular: false },
        { name: "Lash Lift & Tint", price: "₵150", duration: "1 hour", popular: false },
        { name: "Lash Removal", price: "₵80", duration: "45 min", popular: false },
        { name: "Lash Fill (2-3 weeks)", price: "₵120", duration: "1.5 hours", popular: true }
      ]
    },
    {
      icon: Sparkles,
      title: "Nail Artistry",
      description: "Exquisite nail designs and treatments for perfect hands",
      href: "/booking/nails",
      services: [
        { name: "Classic Manicure", price: "₵80", duration: "45 min", popular: false },
        { name: "Gel Manicure", price: "₵120", duration: "60 min", popular: true },
        { name: "Nail Art Design", price: "₵150", duration: "75 min", popular: true },
        { name: "French Manicure", price: "₵100", duration: "50 min", popular: false },
        { name: "Pedicure & Polish", price: "₵90", duration: "60 min", popular: false },
        { name: "Full Set Acrylic", price: "₵200", duration: "2 hours", popular: true }
      ]
    },
    {
      icon: Scissors,
      title: "Hair Braiding",
      description: "Beautiful braided styles celebrating natural hair",
      href: "/booking/hair",
      services: [
        { name: "Box Braids (Medium)", price: "₵200", duration: "4 hours", popular: true },
        { name: "Box Braids (Small)", price: "₵250", duration: "5 hours", popular: true },
        { name: "Cornrows", price: "₵120", duration: "2 hours", popular: false },
        { name: "Twist Styles", price: "₵150", duration: "3 hours", popular: false },
        { name: "Protective Updo", price: "₵180", duration: "2.5 hours", popular: false },
        { name: "Hair Wash & Condition", price: "₵80", duration: "1 hour", popular: true }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-luxury-black mb-6 animate-fade-in-up">
              Our Luxury Services
            </h1>
            <p className="font-inter text-lg text-luxury-black/70 max-w-3xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              Discover our comprehensive range of premium beauty services, 
              each crafted to enhance your natural elegance with unmatched expertise.
            </p>
          </div>

          {/* Services Categories */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
            </div>
          ) : (
            <div className="space-y-16">
              {Object.entries(groupedServices).map(([categoryKey, categoryServices], categoryIndex) => {
                const categoryData = categoryInfo[categoryKey] || serviceCategories.find(c => c.title.toLowerCase().includes(categoryKey));
                if (!categoryData) return null;
                
                const Icon = categoryData.icon;
                return (
                  <div key={categoryKey} className="animate-fade-in-up" style={{animationDelay: `${categoryIndex * 0.2 + 0.4}s`}}>
                    {/* Category Header */}
                    <div className="text-center mb-8">
                      <div className="flex items-center justify-center mb-4">
                        <div className="w-16 h-16 bg-gradient-gold rounded-full flex items-center justify-center">
                          <Icon className="h-8 w-8 text-luxury-black" />
                        </div>
                      </div>
                      <h2 className="font-playfair text-3xl font-bold text-luxury-black mb-2">
                        {categoryData.title}
                      </h2>
                      <p className="font-inter text-luxury-black/70 max-w-2xl mx-auto">
                        {categoryData.description}
                      </p>
                    </div>

                    {/* Services Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                      {categoryServices.map((service, serviceIndex) => {
                        const discountedPrice = service.discount_percentage 
                          ? Math.round(service.price_min * (1 - service.discount_percentage / 100))
                          : null;
                        
                        return (
                         <Card 
                           key={service.id} 
                           className={`card-luxury hover-lift relative ${service.is_featured ? 'ring-2 ring-luxury-gold' : ''}`}
                           style={{animationDelay: `${categoryIndex * 0.2 + serviceIndex * 0.05 + 0.6}s`}}
                         >
                           <div className="absolute -top-2 -right-2 flex flex-col gap-1">
                             {service.is_featured && (
                               <Badge className="bg-luxury-gold text-luxury-black shadow-lg">
                                 <Zap className="h-3 w-3 mr-1" />
                                 Featured
                               </Badge>
                             )}
                             {service.promotion_tag && (
                               <Badge variant="secondary" className="bg-red-500 text-white shadow-lg">
                                 <Tag className="h-3 w-3 mr-1" />
                                 {service.promotion_tag}
                               </Badge>
                             )}
                           </div>
                           
                           <CardHeader className="pb-3">
                             <CardTitle className="font-playfair text-lg text-luxury-black">
                               {service.name}
                             </CardTitle>
                             {service.description && (
                               <CardDescription className="text-sm">
                                 {service.description}
                               </CardDescription>
                             )}
                             <div className="flex items-center justify-between">
                               <div className="flex flex-col">
                                 {discountedPrice ? (
                                   <>
                                     <span className="font-playfair text-sm line-through text-luxury-black/50">
                                       ₵{service.price_min}
                                     </span>
                                     <span className="font-playfair text-2xl font-bold text-red-600">
                                       ₵{discountedPrice}
                                       <Badge variant="destructive" className="ml-2 text-xs">
                                         {service.discount_percentage}% OFF
                                       </Badge>
                                     </span>
                                   </>
                                 ) : (
                                   <span className="font-playfair text-2xl font-bold text-luxury-gold">
                                     ₵{service.price_min}
                                     {service.price_max !== service.price_min && ` - ₵${service.price_max}`}
                                   </span>
                                 )}
                               </div>
                               <div className="flex items-center text-luxury-black/60">
                                 <Clock className="h-4 w-4 mr-1" />
                                 <span className="font-inter text-sm">{service.duration_minutes}min</span>
                               </div>
                             </div>
                           </CardHeader>
                           
                           <CardContent>
                             <Link to={categoryData.href}>
                               <Button className="w-full btn-luxury hover-glow">
                                 Book Now
                               </Button>
                             </Link>
                           </CardContent>
                         </Card>
                        );
                      })}
                    </div>

                    {/* Category CTA */}
                    <div className="text-center">
                      <Link to={categoryData.href}>
                        <Button size="lg" className="btn-elegant">
                          View All {categoryData.title} Options
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Service Policies */}
          <div className="mt-20 bg-luxury-gold/10 rounded-2xl p-8 animate-fade-in-up">
            <h3 className="font-playfair text-2xl font-bold text-luxury-black mb-6 text-center">
              Service Policies & Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-luxury-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="h-6 w-6 text-luxury-black" />
                </div>
                <h4 className="font-inter font-semibold text-luxury-black mb-2">Booking Policy</h4>
                <p className="font-inter text-sm text-luxury-black/70">
                  24-hour advance booking required. Same-day appointments subject to availability.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-luxury-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <Star className="h-6 w-6 text-luxury-black" />
                </div>
                <h4 className="font-inter font-semibold text-luxury-black mb-2">Loyalty Rewards</h4>
                <p className="font-inter text-sm text-luxury-black/70">
                  Earn 10 points per ₵100 spent. Redeem 100 points for ₵10 discount.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-luxury-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="h-6 w-6 text-luxury-black" />
                </div>
                <h4 className="font-inter font-semibold text-luxury-black mb-2">Premium Products</h4>
                <p className="font-inter text-sm text-luxury-black/70">
                  We use only high-quality, professional-grade products for all services.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-luxury-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <Eye className="h-6 w-6 text-luxury-black" />
                </div>
                <h4 className="font-inter font-semibold text-luxury-black mb-2">Consultation</h4>
                <p className="font-inter text-sm text-luxury-black/70">
                  Free consultation included with every service to ensure perfect results.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Services;