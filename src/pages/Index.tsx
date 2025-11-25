import Hero from "@/components/Hero";
import ServicesSection from "@/components/ServicesSection";
import FeaturedServicesCarousel from "@/components/FeaturedServicesCarousel";
import Header from "@/components/Header";

const Index = () => {
  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      <Hero />
      <FeaturedServicesCarousel />
      <ServicesSection />
    </div>
  );
};

export default Index;
