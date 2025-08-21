import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  name: string;
  email: string;
  loyaltyPoints: number;
}

interface AuthContextType {
  user: User | null;
  isSignedIn: boolean;
  signIn: (userData: Omit<User, 'loyaltyPoints'>) => void;
  signOut: () => void;
  updateLoyaltyPoints: (points: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const signIn = (userData: Omit<User, 'loyaltyPoints'>) => {
    const newUser: User = {
      ...userData,
      loyaltyPoints: 250, // Default points for demo
    };
    setUser(newUser);
  };

  const signOut = () => {
    setUser(null);
  };

  const updateLoyaltyPoints = (points: number) => {
    if (user) {
      setUser({ ...user, loyaltyPoints: user.loyaltyPoints + points });
    }
  };

  const value = {
    user,
    isSignedIn: !!user,
    signIn,
    signOut,
    updateLoyaltyPoints,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};