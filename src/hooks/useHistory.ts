import { createSignal, onMount } from 'solid-js';

export interface HistoryEntry {
  id: string;
  text: string;
  timestamp: number;
  wordCount: number;
}

const HISTORY_KEY = 'textHistory';
const MAX_ENTRIES = 50;

export function useHistory(maxEntries: number = MAX_ENTRIES) {
  const [history, setHistory] = createSignal<HistoryEntry[]>([]);
  const [currentIndex, setCurrentIndex] = createSignal(-1); // -1 means we're at "live" state

  onMount(() => {
    try {
      const stored = window.localStorage.getItem(HISTORY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as HistoryEntry[];
        setHistory(parsed);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  });

  const saveToStorage = (entries: HistoryEntry[]) => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving history:', error);
    }
  };

  const addEntry = (text: string) => {
    if (!text.trim()) return;

    const entries = history();
    
    // Don't add duplicate of the last entry
    if (entries.length > 0 && entries[0].text === text) {
      return;
    }

    const newEntry: HistoryEntry = {
      id: crypto.randomUUID(),
      text,
      timestamp: Date.now(),
      wordCount: text.trim().split(/\s+/).filter(Boolean).length,
    };

    const newHistory = [newEntry, ...entries].slice(0, maxEntries);
    setHistory(newHistory);
    saveToStorage(newHistory);
    setCurrentIndex(-1); // Reset to live state when adding new entry
  };

  const getEntry = (index: number): HistoryEntry | undefined => {
    return history()[index];
  };

  const undo = (currentText: string): string | null => {
    const entries = history();
    if (entries.length === 0) return null;

    const idx = currentIndex();
    
    // If we're at live state, save current text first (if different from last entry)
    if (idx === -1) {
      if (entries.length === 0 || entries[0].text !== currentText) {
        addEntry(currentText);
      }
      setCurrentIndex(0);
      return entries[0]?.text ?? null;
    }

    // Move to older entry
    if (idx < entries.length - 1) {
      setCurrentIndex(idx + 1);
      return entries[idx + 1].text;
    }

    return null; // Already at oldest
  };

  const redo = (): string | null => {
    const entries = history();
    const idx = currentIndex();

    if (idx <= 0) {
      setCurrentIndex(-1);
      return null; // Back to live state (return null to indicate no change needed)
    }

    setCurrentIndex(idx - 1);
    return entries[idx - 1].text;
  };

  const restoreEntry = (id: string): string | null => {
    const entries = history();
    const index = entries.findIndex(e => e.id === id);
    if (index !== -1) {
      setCurrentIndex(index);
      return entries[index].text;
    }
    return null;
  };

  const clearHistory = () => {
    setHistory([]);
    setCurrentIndex(-1);
    try {
      window.localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const deleteEntry = (id: string) => {
    const entries = history();
    const newHistory = entries.filter(e => e.id !== id);
    setHistory(newHistory);
    saveToStorage(newHistory);
    
    // Adjust currentIndex if needed
    const idx = currentIndex();
    if (idx >= newHistory.length) {
      setCurrentIndex(newHistory.length - 1);
    }
  };

  return {
    history,
    currentIndex,
    addEntry,
    getEntry,
    undo,
    redo,
    restoreEntry,
    clearHistory,
    deleteEntry,
  };
}
