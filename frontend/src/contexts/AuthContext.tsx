
import {
  createContext,
  useContext,
  useState
} from 'react';

import type { PropsWithChildren } from 'react';
import type { Employee } from '../domain/schedule';

import { authenticate } from '../services/authService';

type AuthContextType = {
  user: Employee | null;
  signIn: (email: string, password: string) => Employee | undefined;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: PropsWithChildren) {

  const [user, setUser] = useState<Employee | null>(null);

  function signIn(email: string, password: string) {

    const authenticatedUser = authenticate(email, password);

    if (authenticatedUser) {
      setUser(authenticatedUser);
    }

    return authenticatedUser;
  }

  function signOut() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        signIn,
        signOut
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth deve ser utilizado dentro de AuthProvider'
    );
  }

  return context;
}
