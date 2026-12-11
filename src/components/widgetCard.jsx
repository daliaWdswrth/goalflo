import React from 'react';
import { Check, GripVertical } from 'lucide-react';
import { WIDGET_CONFIG } from '../config/widgetConfig';
import { WidgetPreview } from '../widgets/widgetPreview';

export const WidgetCard = ({
  widget,
  onClick,
  onUpdate,
  theme,
  selectionMode = false,
  selected = false,
  onToggleSelection,
  onDragStart,
  onDragEnd
}) => {
  const config = WIDGET_CONFIG[widget.type];
  const Icon = config.icon;
  
  return (
    <div
        onClick={onClick}
        aria-selected={selectionMode ? selected : undefined}
        className={`group relative overflow-hidden rounded-lg border-2 transition-all duration-200 cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]
            hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)] hover:translate-x-[-1px] hover:translate-y-[-1px]
            ${selectionMode && selected ? 'ring-2 ring-blue-500 border-blue-500' : ''}
            ${theme === 'dark' 
                ? 'bg-gray-800 border-gray-500'
                : 'bg-white border-gray-300'
            } flex flex-col w-full`}
    >
      {/* Header bar */}
      <div className={`px-3 py-2 border-b-2 flex items-center gap-2 flex-shrink-0 ${config.color} ${config.borderColor}`}>
        {selectionMode ? (
          <button
            type="button"
            role="checkbox"
            aria-checked={selected}
            aria-label={`${selected ? 'Deselect' : 'Select'} ${config.label} widget`}
            onClick={event => {
              event.stopPropagation();
              onToggleSelection?.();
            }}
            className={`h-5 w-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'bg-blue-600 border-blue-700 text-white' : 'bg-white border-gray-500 text-transparent'}`}
          >
            <Check size={14} strokeWidth={3} />
          </button>
        ) : (
          <button
            type="button"
            draggable
            onClick={event => event.stopPropagation()}
            onDragStart={event => {
              event.stopPropagation();
              onDragStart?.(event, widget.id);
            }}
            onDragEnd={event => {
              event.stopPropagation();
              onDragEnd?.();
            }}
            aria-label={`Drag ${config.label} widget to reorder`}
            title="Drag to reorder"
            className={`cursor-grab active:cursor-grabbing rounded p-1 ${theme === 'dark' ? 'text-gray-900 hover:bg-black/10' : 'text-gray-700 hover:bg-white/50'}`}
          >
            <GripVertical size={17} />
          </button>
        )}
        <div className={`p-1 rounded ${theme === 'dark' ? 'bg-gray-800' : 'bg-white/50'}`}>
          <Icon size={16} className={`${config.textColor} ${theme === 'dark' ? 'stroke-white' : ''}`} />
        </div>
        <h3 className={`font-bold text-sm tracking-wide truncate ${config.textColor}`}>
          {config.label}
        </h3>
      </div>
      
      {/* Content Preview */}
      <div className={`rounded-b-md p-3 ${theme === 'dark' ? config.darkSurface : config.lightSurface}`}>
        <WidgetPreview widget={widget} theme={theme} onUpdate={onUpdate} />
      </div>
    </div>
  );
};