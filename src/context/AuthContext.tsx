import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../services/api'; // your axios instance

type User = {
  id: number;
  name: string;
  email: string;
};  


type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // fetch the current authenticated user from /me
  const fetchUser = async () => {
    try {
      const response = await api.get('/api/me'); 
      setUser(response.data);
    } catch (error: any) {
      setUser(null); // not logged in
      console.log('Error fetching user:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    await api.get('/sanctum/csrf-cookie'); // CSRF protection
    await api.post('/api/login', { email, password }); // Laravel sets session cookie
    await fetchUser(); // fetch authenticated user
  };

  const logout = async () => {
    await api.post('/api/logout'); // Laravel invalidates session
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, fetchUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
