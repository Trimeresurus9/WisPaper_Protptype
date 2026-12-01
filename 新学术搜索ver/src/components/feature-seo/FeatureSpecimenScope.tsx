import React, { createContext, useContext, useMemo } from 'react';

type FeatureScope = {
  id: (raw: string) => string;
  preview: boolean;
  basePath?: string;
};

const ScopeContext = createContext<FeatureScope>({ id: raw => raw, preview: false });

export function FeatureSpecimenScope({ prefix, basePath, children }: {
  prefix: string;
  basePath?: string;
  children: React.ReactNode;
}) {
  const scope = useMemo<FeatureScope>(() => ({
    id: raw => prefix + '-' + raw,
    preview: true,
    basePath,
  }), [prefix, basePath]);
  return <ScopeContext.Provider value={scope}>{children}</ScopeContext.Provider>;
}

export function useFeatureScope() {
  return useContext(ScopeContext);
}
