import React from 'react';

export function InitiaProviderWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="initia-provider-wrapper">
      {children}
    </div>
  );
}
