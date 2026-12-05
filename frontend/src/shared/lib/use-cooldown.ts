import { useCallback, useEffect, useState } from "react";

// Hitung mundur detik, dipakai untuk menahan tombol "kirim ulang" agar tidak menabrak rate limit.
export const useCooldown = () => {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining]);

  const start = useCallback((seconds: number) => setRemaining(seconds), []);

  return { remaining, start };
};