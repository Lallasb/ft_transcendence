import { useCallback } from "react";
import { authApi } from "../../api/authApi.js";
import { socialApi } from "../../api/socialApi.js";

export default function useProfileActions({ setUser, setName }) {
  const saveDisplayName = useCallback(async (displayName) => {
    const username = String(displayName ?? "").trim();
    if (!username) throw new Error("Display name cannot be empty.");

    const response = await socialApi.updateUsername(username);
    const savedProfile = response?.user ?? response ?? {};
    const savedName = savedProfile.username ?? username;
    setUser((current) =>
      current ? { ...current, ...savedProfile, username: savedName } : current,
    );
    setName(savedName);
  }, [setUser, setName]);

  const signOut = useCallback(async () => {
    await authApi.signOut();
    setUser(null);
    setName(null);
  }, [setUser, setName]);

  return { saveDisplayName, signOut };
}
