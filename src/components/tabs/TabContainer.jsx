import React, { memo } from 'react';
import { Eye, FileText, Image, Table } from 'lucide-react';

const TABS = [
  { id: 'viewer', label: 'Viewer', icon: Eye },
  { id: 'text', label: 'Text', icon: FileText },
  { id: 'figures', label: 'Figures', icon: Image },
  { id: 'tables', label: 'Tables', icon: Table }
];

const TabContainer = memo(({ 
  activeTab = 'viewer', 
  onTabChange,
  children,
  counts = {}
}) => {
  return (
    <div className="h-full flex flex-col">
      {/* Tab Header */}
      <div className="glass-panel rounded-b-none border-b border-white/20">
        <div className="flex items-center gap-1 p-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count = counts[tab.id];
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200
                  ${activeTab === tab.id
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{tab.label}</span>
                {count !== undefined && count > 0 && (
                  <span className={`
                    px-2 py-0.5 rounded-full text-xs font-medium
                    ${activeTab === tab.id
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-gray-400'
                    }
                  `}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
});

TabContainer.displayName = 'TabContainer';

export default TabContainer;