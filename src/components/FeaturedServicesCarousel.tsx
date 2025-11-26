import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { resolveImageUrl } from "@/utils/imageUtils";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";

interface FeaturedService {
  id: string;
  name: string;
  description: string | null;
  price_min: number;
  price_max: number;
  discount_percentage: number | null;
  promotion_tag: string | null;
  image_url: string | null;
  category: string;
}

const FeaturedServicesCarousel = () => {
  const [featuredServices, setFeaturedServices] = useState<FeaturedService[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolvedMap, setResolvedMap] = useState<Record<string, string | null>>({});

  useEffect(() => {
    const fetchFeaturedServices = async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("is_featured", true)
        .eq("is_active", true);

      if (error) {
        console.error("Error fetching featured services:", error);
      } else {
        setFeaturedServices(data || []);
      }
      setLoading(false);
    };

    fetchFeaturedServices();

    // Subscribe to realtime changes for services so featured items update instantly
    const channel = supabase
      .channel('featured_services_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'services' },
        () => {
          fetchFeaturedServices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!featuredServices || featuredServices.length === 0) return;

    const load = async () => {
      const map: Record<string, string | null> = {};
      await Promise.all(
        featuredServices.map(async (s) => {
          try {
            map[s.id] = await resolveImageUrl(s.image_url || null);
          } catch (e) {
            map[s.id] = null;
          }
        })
      );
      setResolvedMap(map);
    };

    load();
  }, [featuredServices]);

  if (loading || featuredServices.length === 0) {
    return null;
  }

  const calculateDiscountedPrice = (price: number, discount: number | null) => {
    if (!discount) return price;
    return price - (price * discount) / 100;
  };

  return (
    <section className="py-16 bg-gradient-to-b from-luxury-cream to-luxury-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-luxury-black mb-4 animate-fade-in-up">
            Featured Services
          </h2>
          <p className="font-inter text-lg text-luxury-black/70 max-w-2xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Exclusive offers and premium treatments just for you
          </p>
        </div>

        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          plugins={[
            Autoplay({
              delay: 2000,
            }),
          ]}
          className="w-full max-w-6xl mx-auto"
        >
          <CarouselContent>
            {featuredServices.map((service, index) => (
              <CarouselItem key={service.id} className="md:basis-1/2 lg:basis-1/3">
                <div className="p-2">
                  <Card className="card-luxury hover-lift overflow-hidden group animate-fade-in-up" style={{animationDelay: `${index * 0.1}s`}}>
                    <div className="relative h-48 bg-gradient-to-br from-luxury-gold/20 to-luxury-cream overflow-hidden">
                      {resolvedMap[service.id] ? (
                        <img
                          src={resolvedMap[service.id] as string}
                          alt={service.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : service.image_url && (/^(https?:)?\/\//.test(service.image_url) || service.image_url.startsWith('/')) ? (
                        <img
                          src={service.image_url}
                          alt={service.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Sparkles className="h-16 w-16 text-luxury-gold" />
                        </div>
                      )}
                      
                      {/* FEATURED label with promotion pill stacked underneath */}
                      <div className="absolute top-3 right-3 z-20 pointer-events-none flex flex-col items-end gap-1">
                        <span className="inline-flex items-center bg-luxury-black text-luxury-gold font-bold uppercase text-xs sm:text-sm px-4 py-1 shadow-lg rounded-md">
                          FEATURED
                        </span>

                        {service.promotion_tag && (
                          <span className="inline-flex items-center bg-luxury-gold text-luxury-black font-semibold uppercase text-[10px] px-3 py-1 rounded-full shadow-md pointer-events-none">
                            {service.promotion_tag}
                          </span>
                        )}
                      </div>
                      
                      {service.discount_percentage && service.discount_percentage > 0 && (
                        <Badge className="absolute top-4 left-4 bg-luxury-gold text-luxury-black font-bold text-lg">
                          -{service.discount_percentage}%
                        </Badge>
                      )}
                    </div>
                    
                    <CardContent className="p-6">
                      <h3 className="font-playfair text-2xl font-bold text-luxury-black mb-2">
                        {service.name}
                      </h3>
                      <p className="font-inter text-sm text-luxury-black/70 mb-4 line-clamp-2">
                        {service.description}
                      </p>
                      
                      <div className="flex items-center justify-between mb-4">
                        {service.discount_percentage && service.discount_percentage > 0 ? (
                          <div className="flex flex-col">
                            <span className="font-playfair text-sm text-luxury-black/50 line-through">
                              ₵{service.price_min} - ₵{service.price_max}
                            </span>
                            <span className="font-playfair text-xl font-bold text-luxury-gold">
                              ₵{calculateDiscountedPrice(service.price_min, service.discount_percentage)} - ₵{calculateDiscountedPrice(service.price_max, service.discount_percentage)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-playfair text-xl font-bold text-luxury-gold">
                            ₵{service.price_min} - ₵{service.price_max}
                          </span>
                        )}
                      </div>
                      
                      <Link to={`/booking/${service.category.toLowerCase()}`}>
                        <Button variant="default" className="w-full bg-luxury-gold hover:bg-luxury-gold/90 text-luxury-black font-semibold hover-glow">
                          Book Now
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-12 bg-luxury-gold hover:bg-luxury-gold/90 text-luxury-black border-luxury-gold" />
          <CarouselNext className="hidden md:flex -right-12 bg-luxury-gold hover:bg-luxury-gold/90 text-luxury-black border-luxury-gold" />
        </Carousel>
      </div>
    </section>
  );
};

export default FeaturedServicesCarousel;
