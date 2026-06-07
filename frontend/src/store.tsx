// Combined Auth + Language store using React Context.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { apiGet, loadToken, setToken } from "@/src/api";
import { type Lang } from "@/src/i18n";
import { storage } from "@/src/utils/storage";

export type User = {
  id: string;
  phone: string;
  name: string;
  shop_name?: string;
  language?: Lang;
};

type StoreCtx = {
  ready: boolean;
  user: User | null;
  lang: Lang;
  setLang: (l: Lang) => Promise<void>;
  loginWithUser: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [lang, setLangState] = useState<Lang>("hi");

  useEffect(() => {
    (async () => {
      const savedLang = await storage.getItem<Lang>("lang", "hi");
      if (savedLang) setLangState(savedLang as Lang);
      const t = await loadToken();
      if (t) {
        try {
          const me = await apiGet<User>("/me");
          setUser(me);
          if (me.language) setLangState(me.language);
        } catch {
          await setToken(null);
        }
      }
      setReady(true);
    })();
  }, []);

  const setLang = async (l: Lang) => {
    setLangState(l);
    await storage.setItem("lang", l);
    if (user) {
      try {
        await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/me/language`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await loadToken()}`,
          },
          body: JSON.stringify({ language: l }),
        });
      } catch {}
    }
  };

  const loginWithUser = async (token: string, u: User) => {
    await setToken(token);
    setUser(u);
    if (u.language) {
      setLangState(u.language);
      await storage.setItem("lang", u.language);
    }
  };

  const logout = async () => {
    await setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const me = await apiGet<User>("/me");
      setUser(me);
    } catch {}
  };

  const value = useMemo(
    () => ({ ready, user, lang, setLang, loginWithUser, logout, refreshUser }),
    [ready, user, lang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used within StoreProvider");
  return v;
}
