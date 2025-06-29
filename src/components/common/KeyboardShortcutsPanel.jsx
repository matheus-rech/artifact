import React, { memo } from 'react';
import { X, Keyboard } from 'lucide-react';

const KeyboardShortcutsPanel = memo(({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcutCategories = [
    {
      title: 'Navigation',
      shortcuts: [
        { key: '← →', description: 'Previous/Next page' },
        { key: 'Home/End', description: 'First/Last page' },
        { key: 'Ctrl+G', description: 'Go to specific page' }
      ]
    },
    {
      title: 'View',
      shortcuts: [
        { key: 'Ctrl + / -', description: 'Zoom in/out' },
        { key: 'Ctrl+0', description: 'Fit to page' },
        { key: 'F11', description: 'Toggle fullscreen' },
        { key: 'Ctrl+F', description: 'Search document' }
      ]
    },
    {
      title: 'Annotations',
      shortcuts: [
        { key: 'Ctrl+Shift+A', description: 'Toggle annotation mode' },
        { key: 'P', description: 'Select pen tool' },
        { key: 'H', description: 'Select highlighter' },
        { key: 'E', description: 'Select eraser' },
        { key: 'Ctrl+Z', description: 'Undo annotation' },
        { key: 'Ctrl+Y', description: 'Redo annotation' }
      ]
    },
    {
      title: 'File Operations',
      shortcuts: [
        { key: 'Ctrl+S', description: 'Save annotations' },
        { key: 'Ctrl+Shift+S', description: 'Export session' }
      ]
    },
    {
      title: 'Tabs',
      shortcuts: [
        { key: 'Ctrl+1', description: 'PDF Viewer' },
        { key: 'Ctrl+2', description: 'Text view' },
        { key: 'Ctrl+3', description: 'Figures' },
        { key: 'Ctrl+4', description: 'Tables' }
      ]
    },
    {
      title: 'General',
      shortcuts: [
        { key: 'F1', description: 'Show help' },
        { key: 'Ctrl+Shift+?', description: 'Show this panel' },
        { key: 'Escape', description: 'Cancel current action' }
      ]
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass-panel p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Keyboard className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Keyboard Shortcuts</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shortcutCategories.map((category) => (
            <div key={category.title} className="bg-white/5 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-3 border-b border-white/20 pb-2">
                {category.title}
              </h3>
              <div className="space-y-2">
                {category.shortcuts.map((shortcut, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">{shortcut.description}</span>
                    <div className="flex items-center gap-1">
                      {shortcut.key.split(' ').map((key, keyIndex) => (
                        <React.Fragment key={keyIndex}>
                          {keyIndex > 0 && (
                            <span className="text-gray-500 text-xs">+</span>
                          )}
                          <kbd className="
                            px-2 py-1 text-xs font-mono font-medium
                            bg-gray-700 text-gray-200 rounded
                            border border-gray-600 shadow-sm
                          ">
                            {key}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Tips */}
        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <h4 className="text-blue-300 font-medium mb-2">Tips:</h4>
          <ul className="text-sm text-blue-200 space-y-1">
            <li>• Most shortcuts work when not typing in an input field</li>
            <li>• Use Ctrl on Windows/Linux or Cmd on Mac for modifier shortcuts</li>
            <li>• Press Escape to cancel any active operation</li>
            <li>• Annotation shortcuts only work when annotation mode is active</li>
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Press <kbd className="px-1 py-0.5 bg-gray-700 rounded text-gray-300">Ctrl+Shift+?</kbd> anytime to show this panel
          </p>
        </div>
      </div>
    </div>
  );
});

KeyboardShortcutsPanel.displayName = 'KeyboardShortcutsPanel';

export default KeyboardShortcutsPanel;