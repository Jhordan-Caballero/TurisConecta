// Estado de sesión compartido: usuario actual, ingreso, registro y salida.
import { createContext, useContext, useEffect, useState } from 'react';
import { api, token } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!token.get()) {
      setCargando(false);
      return;
    }
    api.me()
      .then(setUsuario)
      .catch(() => token.clear())
      .finally(() => setCargando(false));
  }, []);

  const guardarSesion = (respuesta) => {
    token.set(respuesta.token);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  };

  const value = {
    usuario,
    cargando,
    ingresar: async (email, clave) => guardarSesion(await api.login(email, clave)),
    registrar: async (datos) => guardarSesion(await api.registro(datos)),
    salir: () => {
      token.clear();
      setUsuario(null);
    },
    actualizarUsuario: setUsuario,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
