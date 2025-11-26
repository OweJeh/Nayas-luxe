import { useState } from "react";
import { Menu, X, Star, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/SupabaseAuthContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user, profile, isSignedIn, isAdmin, isStaff, signOut } = useAuth();

  const navigation = [
    { name: "Home", href: "/" },
    { name: "Services", href: "/services" },
    { name: "Book Now", href: "/booking" },
    { name: "Apprenticeship", href: "/apprenticeship" },
    { name: "Contact", href: "/contact" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 w-full z-50 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 hover-lift">
            <img
              src="/lovable-uploads/8fe4087e-b35e-4dd8-abe2-d0ed508a5633.png"
              alt="Naya's Luxe Logo"
              className="h-12 w-auto"
              loading="lazy"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`font-inter font-medium transition-all duration-300 hover:text-luxury-gold ${
                  isActive(item.href) 
                    ? "text-luxury-gold border-b-2 border-luxury-gold" 
                    : "text-luxury-black hover:text-luxury-gold"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {isSignedIn ? (
              <>
                <div className="flex items-center space-x-2 text-luxury-gold">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="font-inter text-sm font-medium">{profile?.loyalty_points || 0} Points</span>
                </div>
                <span className="font-inter text-sm text-luxury-black">
                  Welcome, {profile?.full_name?.split(' ')[0]}
                </span>
                <Link to="/dashboard">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-luxury-gold/20 hover:border-luxury-gold hover:bg-luxury-gold hover:text-luxury-black mr-2"
                  >
                    <User className="h-4 w-4 mr-2" />
                    My Account
                  </Button>
                </Link>
                {isStaff && !isAdmin && (
                  <Link to="/staff">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="border-blue-500/20 hover:border-blue-500 hover:bg-blue-500 hover:text-white mr-2"
                    >
                      Staff
                    </Button>
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="border-red-500/20 hover:border-red-500 hover:bg-red-500 hover:text-white mr-2"
                    >
                      Admin
                    </Button>
                  </Link>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-luxury-gold/20 hover:border-luxury-gold hover:bg-luxury-gold hover:text-luxury-black"
                  onClick={signOut}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <div className="flex items-center space-x-2 text-luxury-gold">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="font-inter text-sm font-medium">Sign in for points</span>
                </div>
                <Link to="/auth">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-luxury-gold/20 hover:border-luxury-gold hover:bg-luxury-gold hover:text-luxury-black"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Sign In / Register
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden animate-fade-in-up">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-luxury-cream border-t border-luxury-gold/20">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-3 py-2 text-base font-medium transition-colors duration-300 ${
                    isActive(item.href)
                      ? "text-luxury-gold bg-luxury-gold/10"
                      : "text-luxury-black hover:text-luxury-gold hover:bg-luxury-gold/10"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              <div className="px-3 py-2 border-t border-luxury-gold/20">
                <div className="flex items-center justify-between">
                  {isSignedIn ? (
                    <>
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center space-x-2 text-luxury-gold">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="text-sm font-medium">{profile?.loyalty_points || 0} Points</span>
                        </div>
                        <span className="text-xs text-luxury-black/70">
                          Welcome, {profile?.full_name?.split(' ')[0]}
                        </span>
                      </div>
                      <div className="flex flex-col space-y-2">
                        <Link to="/dashboard" onClick={() => setIsMenuOpen(false)}>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="w-full"
                          >
                            <User className="h-4 w-4 mr-2" />
                            My Account
                          </Button>
                        </Link>
                        {isStaff && !isAdmin && (
                          <Link to="/staff" onClick={() => setIsMenuOpen(false)}>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="w-full border-blue-500/20 hover:border-blue-500 hover:bg-blue-500 hover:text-white"
                            >
                              Staff
                            </Button>
                          </Link>
                        )}
                        {isAdmin && (
                          <Link to="/admin" onClick={() => setIsMenuOpen(false)}>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="w-full border-red-500/20 hover:border-red-500 hover:bg-red-500 hover:text-white"
                            >
                              Admin
                            </Button>
                          </Link>
                        )}
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            signOut();
                            setIsMenuOpen(false);
                          }}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign Out
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2 text-luxury-gold">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="text-sm font-medium">Sign in for points</span>
                      </div>
                      <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                        <Button 
                          size="sm" 
                          className="btn-luxury w-full"
                        >
                          <User className="h-4 w-4 mr-2" />
                          Sign In / Register
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

    </header>
  );
};

export default Header;