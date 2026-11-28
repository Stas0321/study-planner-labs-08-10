import { httpClient } from "./httpClient";
export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}
export const authRepository = {
  login(username: string, password: string) {
    return httpClient<User & { accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },
  me(token: string) {
    return httpClient<User>("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};
