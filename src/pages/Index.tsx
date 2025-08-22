import Hero from "@/components/Hero";
import ServicesSection from "@/components/ServicesSection";
import Header from "@/components/Header";
import SupabaseLoyaltyPointsSection from "@/components/SupabaseLoyaltyPointsSection";
import { useAuth } from "@/contexts/SupabaseAuthContext";

const Index = () => {
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      <Hero />
      {isSignedIn && <SupabaseLoyaltyPointsSection />}
      <ServicesSection />
    </div>
  );
};

export default Index;
