'use client';
import React, { createContext, useContext, useRef } from 'react';

const FlightLayerContext = createContext<React.RefObject<HTMLDivElement | null> | null>(null);

export function FlightLayerProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <FlightLayerContext.Provider value={ref}>
      {children}
      <div ref={ref} className="fixed inset-0 pointer-events-none z-[60]" aria-hidden />
    </FlightLayerContext.Provider>
  );
}

export function useFlightLayer() {
  return useContext(FlightLayerContext);
}
