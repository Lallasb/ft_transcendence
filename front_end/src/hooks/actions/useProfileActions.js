import { useCallback } from "react";
import { authApi } from "../../api/authApi.js";
import { socialApi } from "../../api/socialApi.js";

export default function useProfileActions({ setUser, setName, onSignedOut }) {
  const saveDisplayName = useCallback(async (displayName) => {
    const username = String(displayName ?? "").trim();
    if (username.includes("@")) throw new Error("errUsernameAt");
    if (/\s/.test(username)) throw new Error("errUsernameSpaces");
    if (username.length > 30 || username.length < 4) throw new Error("errUsernameLength");
    if (!username) throw new Error("errUsernameRequired");

    const response = await socialApi.updateUsername(username);
    const savedProfile = response?.user ?? response ?? {};
    const savedName = savedProfile.username ?? username;
    setUser((current) =>
      current ? { ...current, ...savedProfile, username: savedName } : current,
    );
    setName(savedName);
  }, [setUser, setName]);

  const saveAvatar = useCallback(async (file) => {

    const response = await socialApi.updateAvatar(file);
    
    const savedProfile = response?.user ?? response ?? {};
    const avatarUrl = savedProfile.avatarUrl;
    if (typeof avatarUrl !== "string" || !avatarUrl) {
      throw new Error("The profile response did not include an avatar URL.");
    }

    setUser((current) =>
      current ? { ...current, ...savedProfile, avatarUrl } : current,
    );
    return avatarUrl;
  }, [setUser]);

  const signOut = useCallback(async () => {
    await authApi.signOut();
    onSignedOut?.();
    setUser(null);
    setName(null);
  }, [setUser, setName, onSignedOut]);

  return { saveDisplayName, saveAvatar, signOut };
}
