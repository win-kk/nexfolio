"use client";

import { createContext, useContext } from "react";

export type UiTier = "marketing" | "app";

const UiTierContext = createContext<UiTier>("marketing");

export function UiTierProvider({
  tier,
  children,
}: {
  tier: UiTier;
  children: React.ReactNode;
}) {
  return <UiTierContext.Provider value={tier}>{children}</UiTierContext.Provider>;
}

export function useUiTier() {
  return useContext(UiTierContext);
}
