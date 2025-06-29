import { useEffect, useCallback } from 'react';

export const useKeyboardShortcuts = (actions = {}) => {
  const handleKeyDown = useCallback((event) => {
    const { key, ctrlKey, metaKey, shiftKey, altKey, target } = event;
    
    // Don't trigger shortcuts when typing in inputs
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return;
    }

    const isModifierPressed = ctrlKey || metaKey;
    const shortcutKey = `${isModifierPressed ? 'ctrl+' : ''}${shiftKey ? 'shift+' : ''}${altKey ? 'alt+' : ''}${key.toLowerCase()}`;

    // Define keyboard shortcuts
    const shortcuts = {
      // Search
      'ctrl+f': () => {
        event.preventDefault();
        actions.openSearch?.();
      },
      
      // Navigation
      'arrowleft': () => {
        if (!isModifierPressed) {
          actions.previousPage?.();
        }
      },
      'arrowright': () => {
        if (!isModifierPressed) {
          actions.nextPage?.();
        }
      },
      'home': () => {
        actions.firstPage?.();
      },
      'end': () => {
        actions.lastPage?.();
      },
      
      // Page number input
      'ctrl+g': () => {
        event.preventDefault();
        actions.goToPage?.();
      },
      
      // Zoom
      'ctrl+=': () => {
        event.preventDefault();
        actions.zoomIn?.();
      },
      'ctrl+-': () => {
        event.preventDefault();
        actions.zoomOut?.();
      },
      'ctrl+0': () => {
        event.preventDefault();
        actions.fitToPage?.();
      },
      
      // Fullscreen
      'f11': () => {
        event.preventDefault();
        actions.toggleFullscreen?.();
      },
      
      // Annotation tools
      'ctrl+shift+a': () => {
        event.preventDefault();
        actions.toggleAnnotations?.();
      },
      'p': () => {
        if (!isModifierPressed) {
          actions.selectPenTool?.();
        }
      },
      'h': () => {
        if (!isModifierPressed) {
          actions.selectHighlighter?.();
        }
      },
      'e': () => {
        if (!isModifierPressed) {
          actions.selectEraser?.();
        }
      },
      
      // Save/Export
      'ctrl+s': () => {
        event.preventDefault();
        actions.saveAnnotations?.();
      },
      'ctrl+shift+s': () => {
        event.preventDefault();
        actions.openExport?.();
      },
      
      // Undo/Redo
      'ctrl+z': () => {
        event.preventDefault();
        actions.undo?.();
      },
      'ctrl+y': () => {
        event.preventDefault();
        actions.redo?.();
      },
      'ctrl+shift+z': () => {
        event.preventDefault();
        actions.redo?.();
      },
      
      // Tab navigation
      'ctrl+1': () => {
        event.preventDefault();
        actions.switchToViewer?.();
      },
      'ctrl+2': () => {
        event.preventDefault();
        actions.switchToText?.();
      },
      'ctrl+3': () => {
        event.preventDefault();
        actions.switchToFigures?.();
      },
      'ctrl+4': () => {
        event.preventDefault();
        actions.switchToTables?.();
      },
      
      // Help
      'f1': () => {
        event.preventDefault();
        actions.showHelp?.();
      },
      'ctrl+shift+?': () => {
        event.preventDefault();
        actions.showKeyboardShortcuts?.();
      },
      
      // Escape - cancel actions
      'escape': () => {
        actions.cancelAction?.();
      }
    };

    const action = shortcuts[shortcutKey];
    if (action) {
      action();
    }
  }, [actions]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return {
    // Return the shortcut map for documentation purposes
    shortcuts: {
      'Search': 'Ctrl+F',
      'Navigation': '← → Home End',
      'Go to Page': 'Ctrl+G',
      'Zoom In/Out': 'Ctrl + / Ctrl -',
      'Fit to Page': 'Ctrl+0',
      'Fullscreen': 'F11',
      'Toggle Annotations': 'Ctrl+Shift+A',
      'Pen Tool': 'P',
      'Highlighter': 'H', 
      'Eraser': 'E',
      'Save': 'Ctrl+S',
      'Export': 'Ctrl+Shift+S',
      'Undo/Redo': 'Ctrl+Z / Ctrl+Y',
      'Switch Tabs': 'Ctrl+1-4',
      'Help': 'F1',
      'Show Shortcuts': 'Ctrl+Shift+?',
      'Cancel': 'Escape'
    }
  };
};