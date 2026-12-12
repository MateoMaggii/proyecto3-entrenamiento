import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Usuario } from '../types/usuario';
import { AuthService } from '../services/loginService';

interface AuthContextType {
  usuario: Usuario | null;
  cargando: boolean;
  login: (correo: string, contrasenia: string) => Promise<Usuario>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);

 useEffect(() => {
    const usuarioGuardado = localStorage.getItem('Usuario');
    
    if ( usuarioGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
    }
    setCargando(false);
  }, []);

  const login = async (correo: string, contrasenia: string): Promise<Usuario>  => {
    setCargando(true);
    try {
        console.log("1. Entrando al Contexto con:", correo, contrasenia)
      const authData = await AuthService.login({ correo, contrasenia });
       console.log("2. Respuesta del servidor:", authData); 
      setUsuario(authData.usuario);
      // Guardamos el usuario para persistencia 
      localStorage.setItem('Usuario', JSON.stringify(authData.usuario));
      return authData.usuario;
    } catch (error) {
      throw error;
    } finally {
      setCargando(false);
    }
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem('Usuario');
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargando,
        login,
        logout,
        isAuthenticated: !!usuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
};
