import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  PropsWithChildren,
} from 'react';

type ContactContextValue = {
  refreshKey: number;
  refresh: () => void;
};

const ContactContext = createContext<ContactContextValue>({
  refreshKey: 0,
  refresh: () => {},
});

export function ContactProvider({ children }: PropsWithChildren) {
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);
  const value = useMemo(() => ({ refreshKey, refresh }), [refreshKey, refresh]);

  return <ContactContext.Provider value={value}>{children}</ContactContext.Provider>;
}

export const useContact = () => useContext(ContactContext);