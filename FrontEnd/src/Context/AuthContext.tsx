import React, { createContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "../types/authType";

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;

  allowedRoutes: string[];
  setAllowedRoutes: (routes: string[]) => void;

  menuLoaded: boolean;
  setMenuLoaded: (v: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [allowedRoutes, setAllowedRoutes] = useState<string[]>([]);
  const [menuLoaded, setMenuLoaded] = useState(false);

  useEffect(() => {
    const savedSession = localStorage.getItem("userSession");
    if (!savedSession) {
      setIsLoading(false);
      return;
    }

    try {
      const session = JSON.parse(savedSession) as { user: User; timestamp: number };
      const now = Date.now();
      const hoursDiff = (now - session.timestamp) / (1000 * 60 * 60);

      if (hoursDiff < 8) setUser(session.user);
      else localStorage.removeItem("userSession");
    } catch {
      localStorage.removeItem("userSession");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedRoutes = localStorage.getItem("allowedRoutes");
    if (savedRoutes) setAllowedRoutes(JSON.parse(savedRoutes));
  }, []);

  const login = (userData: User) => {
    localStorage.setItem("userSession", JSON.stringify({ user: userData, timestamp: Date.now() }));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("userSession");
    localStorage.removeItem("allowedRoutes");
    setUser(null);
    setAllowedRoutes([]);
    setMenuLoaded(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
        allowedRoutes,
        setAllowedRoutes,
        menuLoaded,
        setMenuLoaded,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext };