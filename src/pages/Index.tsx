import Hero from "@/components/Hero";
import ServicesSection from "@/components/ServicesSection";
import Header from "@/components/Header";
import LoyaltyPointsSection from "@/components/LoyaltyPointsSection";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-luxury-cream">
      <Header />
      <Hero />
      {isSignedIn && <LoyaltyPointsSection />}
      <ServicesSection />
    </div>
  );
};

export default Index;
