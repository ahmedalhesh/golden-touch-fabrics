import { useState, useEffect } from "react";
import { authApi } from "@/lib/api";

interface User {
  id: string;
  email: string;
  role?: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const data = await authApi.getCurrentUser();
      if (data.user) {
        setUser(data.user);
        setIsAdmin(data.isAdmin || false);
      }
    } catch (error) {
      console.error("Error checking auth:", error);
      authApi.logout();
      setUser(null);
      setIsAdmin(false);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = () => {
    authApi.logout();
    setUser(null);
    setIsAdmin(false);
  };

  return { user, session: user ? { user } : null, isAdmin, isLoading, signOut };
};
