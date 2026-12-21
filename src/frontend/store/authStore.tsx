import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  isAuthenticated as checkAuth,
  getUser as loadUser,
  logout as clearAuth,
  type User,
} from "../services/authService";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (checkAuth()) {
      setUser(loadUser());
      setAuthenticated(true);
    }
  }, []);

  const login = (nextUser: User, _token: string) => {
    setUser(nextUser);
    setAuthenticated(true);
  };

  const logout = () => {
    clearAuth();
    setUser(null);
    setAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: authenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
