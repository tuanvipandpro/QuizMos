import { createContext, useContext, useEffect, useState } from 'react';
export const OfflineImages = createContext(null);
export function useOfflineImage(source) {
  const blob = useContext(OfflineImages)?.get(source?.trim());
  const [entry, setEntry] = useState(null);
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return blob ? (entry?.blob === blob ? entry.url : undefined) : source;
}
