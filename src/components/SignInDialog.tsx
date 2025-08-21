import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { User, Mail, Lock, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface SignInDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SignInDialog = ({ open, onOpenChange }: SignInDialogProps) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const { toast } = useToast();
  const { signIn } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Sign in the user
    signIn({
      name: isSignUp ? name : email.split('@')[0], // Use name for signup or email username for signin
      email: email
    });
    
    if (isSignUp) {
      toast({
        title: "Welcome to Naya's Luxe! ✨",
        description: `Account created successfully! You've earned 50 loyalty points as a welcome bonus.`,
      });
    } else {
      toast({
        title: "Welcome back! 👋",
        description: "You've been successfully signed in.",
      });
    }
    
    // Reset form
    setEmail("");
    setPassword("");
    setName("");
    onOpenChange(false);
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setName("");
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-luxury-cream border-luxury-gold/20">
        <DialogHeader className="text-center">
          <DialogTitle className="font-playfair text-2xl text-luxury-black">
            {isSignUp ? "Join Naya's Luxe" : "Welcome Back"}
          </DialogTitle>
          <DialogDescription className="font-inter">
            {isSignUp 
              ? "Create your account and start earning loyalty points" 
              : "Sign in to access your account and loyalty rewards"
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="space-y-2">
              <Label htmlFor="name" className="font-inter font-medium flex items-center">
                <User className="h-4 w-4 mr-2 text-luxury-gold" />
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                className="border-luxury-gold/20 focus:border-luxury-gold"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="font-inter font-medium flex items-center">
              <Mail className="h-4 w-4 mr-2 text-luxury-gold" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="border-luxury-gold/20 focus:border-luxury-gold"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="font-inter font-medium flex items-center">
              <Lock className="h-4 w-4 mr-2 text-luxury-gold" />
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="border-luxury-gold/20 focus:border-luxury-gold"
            />
          </div>

          {isSignUp && (
            <div className="bg-luxury-gold/10 p-3 rounded-lg border border-luxury-gold/20">
              <div className="flex items-center space-x-2 text-luxury-gold">
                <Star className="h-4 w-4 fill-current" />
                <span className="font-inter text-sm font-medium">
                  Earn 50 loyalty points when you sign up!
                </span>
              </div>
            </div>
          )}

          <Button type="submit" className="w-full btn-luxury">
            {isSignUp ? "Create Account" : "Sign In"}
          </Button>
        </form>

        <Separator className="bg-luxury-gold/20" />

        <div className="text-center">
          <p className="font-inter text-sm text-luxury-black/70">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}
          </p>
          <Button
            type="button"
            variant="ghost"
            onClick={toggleMode}
            className="font-inter font-medium text-luxury-gold hover:text-luxury-gold/80 hover:bg-luxury-gold/10"
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SignInDialog;