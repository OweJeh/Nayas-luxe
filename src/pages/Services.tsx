import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Clock, Tag, Zap, Sparkles, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import useSiteSettings from "@/hooks/useSiteSettings";
import { supabase } from "@/integrations/supabase/client";
import { serviceCategories, categoryInfo } from "@/config/serviceCategories";
import { resolveImageUrl } from "@/utils/imageUtils";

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
  const [resolvedImages, setResolvedImages] = useState<Record<string, string | null>>({});

  useEffect(() => {
    fetchServices();

    // Subscribe to realtime changes so updates (like price changes) show immediately
    const channel = supabase
      .channel('services_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'services' },
        () => {
          fetchServices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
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

      // resolve any non-absolute image urls to public or signed urls from storage
      const items = data || [];
      const map: Record<string, string | null> = {};
      await Promise.all(
        items.map(async (s: Service) => {
          try {
            const resolved = await resolveImageUrl(s.image_url || null);
            map[s.id] = resolved;
          } catch (e) {
            map[s.id] = null;
          }
        })
      );

      setResolvedImages(map);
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
                           className={`card-luxury hover-lift p-4 relative overflow-hidden ${service.is_featured ? 'ring-2 ring-luxury-gold' : ''}`}
                           style={{animationDelay: `${categoryIndex * 0.2 + serviceIndex * 0.05 + 0.6}s`}}
                         >
                           {/* Badges: featured on right, promotion tag on left */}
                           <div className="absolute top-0 right-0 flex flex-col items-end pointer-events-none">
                             {service.is_featured && (
                               <span
                                 className="pointer-events-none inline-flex items-center gap-1 bg-luxury-gold text-luxury-black font-semibold text-[11px] px-2 py-0.5 rounded-full shadow-sm mr-3 mt-3 transform-none"
                                 aria-label="Featured service"
                               >
                                 <span className="text-sm leading-none">⚡</span>
                                 <span className="uppercase tracking-wide">Featured</span>
                               </span>
                             )}
                           </div>

                           {/* Left-side promotion tag (matches featured pill background, shows fire emoji) */}
                           {service.promotion_tag && (
                            <div className="absolute top-0 left-0 flex items-start pointer-events-none">
                              <span className="pointer-events-none inline-flex items-center gap-1 bg-red-600 text-white font-semibold text-[11px] px-2 py-0.5 rounded-full shadow-sm ml-3 mt-3 transform-none" aria-label="Promotion tag">
                                <span className="text-sm leading-none">🔥</span>
                                <span className="uppercase tracking-wide">{service.promotion_tag}</span>
                              </span>
                            </div>
                           )}
                           
                           <CardHeader className="pb-3">
                             <CardTitle className="font-playfair text-xl md:text-lg font-extrabold text-luxury-black">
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
              <ServicePolicyBooking />
              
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

const ServicePolicyBooking = () => {
  const { settings, loading } = useSiteSettings();
  const policy = settings.booking_policy || '24-hour advance booking required. Same-day appointments subject to availability.';

  return (
    <div className="text-center">
      <div className="w-12 h-12 bg-luxury-gold rounded-full flex items-center justify-center mx-auto mb-3">
        <Clock className="h-6 w-6 text-luxury-black" />
      </div>
      <h4 className="font-inter font-semibold text-luxury-black mb-2">Booking Policy</h4>
      <p className="font-inter text-sm text-luxury-black/70">
        {policy}
      </p>
    </div>
  );
};