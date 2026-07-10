import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useGetMe, User, useLogout } from '@workspace/api-client-react';

// Initialize the API token getter
import { setAuthTokenGetter } from '@workspace/api-client-react';

setAuthTokenGetter(() => {
  return localStorage.getItem('token');
});

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  
  // We use enabled: !!token to only fetch user if we have a token
  const { data: user, isLoading: isUserLoading, isError } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
      staleTime: 5 * 60 * 1000,
    }
  });

  const logoutMutation = useLogout();

  useEffect(() => {
    if (isError) {
      // Token might be invalid
      localStorage.removeItem('token');
      setToken(null);
    }
  }, [isError]);

  const login = (newToken: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    if (token) {
      logoutMutation.mutate(undefined, {
        onSettled: () => {
          localStorage.removeItem('token');
          setToken(null);
        }
      });
    } else {
      localStorage.removeItem('token');
      setToken(null);
    }
  };

  const isLoading = isUserLoading && !!token;
  const isLoggedIn = !!token && !!user;

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
