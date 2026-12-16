import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import {
  COMPARE_MAX,
  loadCompareSelection,
  saveCompareSelection,
  toggleCompareSelection,
} from '../services/compareService';

interface CompareContextType {
  selectedIds: string[];
  canAdd: boolean;
  isSelected: (gameId: string) => boolean;
  toggle: (gameId: string) => boolean;
  remove: (gameId: string) => void;
  clear: () => void;
  setSelection: (ids: string[]) => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(() => loadCompareSelection());
  const stateRef = useRef(selectedIds);
  stateRef.current = selectedIds;

  useEffect(() => {
    saveCompareSelection(selectedIds);
  }, [selectedIds]);

  const commit = (next: string[]) => {
    stateRef.current = next;
    setSelectedIds(next);
  };

  const toggle = (gameId: string) => {
    const current = stateRef.current;
    const next = toggleCompareSelection(current, gameId);
    if (next === current) return false;
    commit(next);
    return next.includes(gameId);
  };

  const value: CompareContextType = {
    selectedIds,
    canAdd: selectedIds.length < COMPARE_MAX,
    isSelected: (gameId) => stateRef.current.includes(gameId),
    toggle,
    remove: (gameId) => commit(stateRef.current.filter((id) => id !== gameId)),
    clear: () => commit([]),
    setSelection: (ids) => commit(saveCompareSelection(ids)),
  };

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
};

export const useCompare = (): CompareContextType => {
  const context = useContext(CompareContext);
  if (!context) throw new Error('useCompare must be used within a CompareProvider');
  return context;
};
