import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { publicApi } from "../api/publicApi";

const ClinicContext = createContext(null);

export function ClinicProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await publicApi.getClinicSettings();
      const data = res?.data ?? res?.settings ?? res ?? null;
      setSettings(data);
      return data;
    } catch (err) {
      setError(err?.message || "Unable to load clinic settings.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const value = {
    settings,
    loading,
    error,
    refreshSettings,
  };

  return (
    <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>
  );
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    throw new Error("useClinic must be used within a ClinicProvider");
  }
  return ctx;
}
