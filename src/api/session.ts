let token: string | null = null;
export function setAccessToken(value: string | null) {
  token = value;
}
export function requireAccessToken() {
  if (!token) throw new Error("Для цієї дії потрібно увійти.");
  return token;
}
