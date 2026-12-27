"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api";
const Context = createContext(null);
export function AuthProvider({ children }) {
  const { data, isPending, refetch } = authClient.useSession();
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const u = await api("/users/me");
      setUser(u);
      return u;
    } catch (e) {
      setUser(null);
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (isPending) {
      setLoading(true);
      return;
    }
    if (!data?.user) {
      setUser(null);
      setError("");
      setLoading(false);
      return;
    }
    refresh();
  }, [data?.user?.id, isPending, refresh]);
  async function logout() {
    await authClient.signOut();
    setUser(null);
    await refetch();
  }
  return (
    <Context.Provider
      value={{
        user,
        loading: loading || isPending,
        error,
        refresh,
        logout,
        refetch,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useAuth = () => useContext(Context);
