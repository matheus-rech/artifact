import React, { memo } from 'react';
import { 
  Pen, 
  Highlighter, 
  Eraser, 
  Save, 
  Trash2, 
  Undo, 
  Redo,
  Palette
} from 'lucide-react';

const TOOLS = [
  { id: 'pen', label: 'Pen', icon: Pen },
  { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
  { id: 'eraser', label: 'Eraser', icon: Eraser }
];

const COLORS = [
  '#FF0000', // Red
  '#00FF00', // Green
  '#0000FF', // Blue
  '#FFFF00', // Yellow
  '#FF00FF', // Magenta
  '#00FFFF', // Cyan
  '#FF8000', // Orange
  '#8000FF', // Purple
  '#000000', // Black
  '#808080'  // Gray
];

const BRUSH_SIZES = [2, 4, 6, 8, 12];

const AnnotationToolbar = memo(({ 
  activeTool,
  onToolChange,
  color,
  onColorChange,
  brushSize,
  onBrushSizeChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onClear,
  isEnabled = true,
  showColorPicker = false,
  onToggleColorPicker
}) => {
  return (
    <div className="glass-panel p-3 flex flex-col gap-3">
      {/* Drawing Tools */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 w-12">Tools:</span>
        <div className="flex gap-1">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => onToolChange(tool.id)}
                disabled={!isEnabled}
                className={`
                  p-2 rounded-lg transition-all duration-200 relative
                  ${activeTool === tool.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }
                  ${!isEnabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
                title={tool.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Palette */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 w-12">Color:</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleColorPicker}
            disabled={!isEnabled}
            className={`
              w-6 h-6 rounded border-2 border-white/30 relative
              ${!isEnabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-white/50'}
            `}
            style={{ backgroundColor: color }}
            title="Choose Color"
          >
            <Palette className="w-3 h-3 text-white/70 absolute inset-0 m-auto" />
          </button>
          
          {showColorPicker && (
            <div className="flex flex-wrap gap-1 max-w-[120px]">
              {COLORS.map((colorOption) => (
                <button
                  key={colorOption}
                  onClick={() => onColorChange(colorOption)}
                  disabled={!isEnabled}
                  className={`
                    w-5 h-5 rounded border border-white/30 transition-all
                    ${color === colorOption ? 'ring-2 ring-white scale-110' : 'hover:scale-105'}
                    ${!isEnabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                  style={{ backgroundColor: colorOption }}
                  title={colorOption}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Brush Size */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 w-12">Size:</span>
        <div className="flex gap-1">
          {BRUSH_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => onBrushSizeChange(size)}
              disabled={!isEnabled}
              className={`
                w-8 h-8 rounded-lg transition-all duration-200 flex items-center justify-center
                ${brushSize === size
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }
                ${!isEnabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
              title={`${size}px`}
            >
              <div 
                className="rounded-full bg-current"
                style={{ 
                  width: `${Math.min(size, 12)}px`, 
                  height: `${Math.min(size, 12)}px` 
                }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/20">
        <button
          onClick={onUndo}
          disabled={!isEnabled || !canUndo}
          className={`
            p-2 rounded-lg transition-all duration-200
            ${canUndo && isEnabled
              ? 'text-gray-300 hover:bg-white/10 hover:text-white cursor-pointer'
              : 'text-gray-600 cursor-not-allowed'
            }
          `}
          title="Undo"
        >
          <Undo className="w-4 h-4" />
        </button>
        
        <button
          onClick={onRedo}
          disabled={!isEnabled || !canRedo}
          className={`
            p-2 rounded-lg transition-all duration-200
            ${canRedo && isEnabled
              ? 'text-gray-300 hover:bg-white/10 hover:text-white cursor-pointer'
              : 'text-gray-600 cursor-not-allowed'
            }
          `}
          title="Redo"
        >
          <Redo className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-white/20" />

        <button
          onClick={onSave}
          disabled={!isEnabled}
          className={`
            p-2 rounded-lg transition-all duration-200
            ${isEnabled
              ? 'text-green-400 hover:bg-green-400/20 cursor-pointer'
              : 'text-gray-600 cursor-not-allowed'
            }
          `}
          title="Save Annotations"
        >
          <Save className="w-4 h-4" />
        </button>
        
        <button
          onClick={onClear}
          disabled={!isEnabled}
          className={`
            p-2 rounded-lg transition-all duration-200
            ${isEnabled
              ? 'text-red-400 hover:bg-red-400/20 cursor-pointer'
              : 'text-gray-600 cursor-not-allowed'
            }
          `}
          title="Clear All Annotations"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
});

AnnotationToolbar.displayName = 'AnnotationToolbar';

export default AnnotationToolbar;