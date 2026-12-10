import { useCallback, useState } from "react";

const MAX_AVATAR_SIZE = 4 * 1024 * 1024;

export default function useAvatar(saveAvatar) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = useCallback(async (file) => {
    setError("");

    if (!file) return false;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setError("Only PNG or JPG images are allowed.");
      return false;
    }
    if (file.size >= MAX_AVATAR_SIZE) {
      setError("The avatar image must be 4 MB or smaller.");
      return false;
    }

    setUploading(true);
    try {
      await saveAvatar(file);
      return true;
    } catch {
      setError("Could not upload your avatar.");
      return false;
    } finally {
      setUploading(false);
    }
  }, [saveAvatar]);

  const clearError = useCallback(() => setError(""), []);

  return { uploading, error, upload, clearError };
}
