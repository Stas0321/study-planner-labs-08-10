import { useState } from "react";
import type { ReactNode } from "react";
import { authRepository } from "../api/authRepository";
import type { User } from "../api/authRepository";
import { setAccessToken } from "../api/session";
import { AuthContext } from "./authContext";
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setToken] = useState<string | null>(null);
  async function login(username: string, password: string) {
    const result = await authRepository.login(username, password);
    const current = await authRepository.me(result.accessToken);
    setAccessToken(result.accessToken);
    setToken(result.accessToken);
    setUser(current);
  }
  function logout() {
    setAccessToken(null);
    setToken(null);
    setUser(null);
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!user && !!accessToken,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
