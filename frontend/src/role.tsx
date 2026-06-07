// Role context — persists a Customer/Shopkeeper choice locally.
// Backend role flag will be wired in Phase 2.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { storage } from "@/src/utils/storage";

export type Role = "customer" | "shopkeeper";

type RoleCtx = {
  role: Role | null;
  ready: boolean;
  setRole: (r: Role | null) => Promise<void>;
};

const Ctx = createContext<RoleCtx | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const r = await storage.getItem<Role | null>("user_role", null);
      if (r === "customer" || r === "shopkeeper") setRoleState(r);
      setReady(true);
    })();
  }, []);

  const setRole = async (r: Role | null) => {
    setRoleState(r);
    if (r) await storage.setItem("user_role", r);
    else await storage.removeItem("user_role");
  };

  const value = useMemo(() => ({ role, ready, setRole }), [role, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRole() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRole must be used within RoleProvider");
  return v;
}
