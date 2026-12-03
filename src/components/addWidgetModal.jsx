import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { WIDGET_CONFIG } from '../config/widgetConfig';

export const AddWidgetModal = ({
  showAddWidget,
  setShowAddWidget,
  widgets,
  addWidgets,
  theme,
  cardClass
}) => {
  const [selectedTypes, setSelectedTypes] = useState([]);
  const availableTypes = Object.keys(WIDGET_CONFIG).filter(
    type => !widgets.some(widget => widget.type === type)
  );
  const availableSlots = Math.max(0, Object.keys(WIDGET_CONFIG).length - widgets.length);
  const selectedCount = Math.min(selectedTypes.length, availableSlots);

  if (!showAddWidget) return null;

  const toggleType = (type) => {
    setSelectedTypes(current => current.includes(type)
      ? current.filter(selected => selected !== type)
      : [...current, type]);
  };

  const addSelected = async () => {
    if (await addWidgets(selectedTypes.slice(0, availableSlots))) setSelectedTypes([]);
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-30 p-4">
      <div className={`${cardClass} rounded-lg border-2 p-4 sm:p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]`}>
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-black">add widgets</h3>
            <p className="text-sm text-gray-500 mt-1">select one or more widgets to add</p>
          </div>
          <button
            onClick={() => {
              setSelectedTypes([]);
              setShowAddWidget(false);
            }}
            aria-label="Close add widgets"
            className={`p-2 rounded border-2 font-black text-xl ${theme === 'dark' ? 'border-gray-600 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
          >
            ×
          </button>
        </div>

        {availableSlots === 0 ? (
          <p className="rounded-lg border-2 border-amber-400 bg-amber-100 p-4 text-sm font-semibold text-amber-950">
            This category already has every widget type.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {Object.entries(WIDGET_CONFIG).map(([type, config]) => {
                const Icon = config.icon;
                const alreadyAdded = !availableTypes.includes(type);
                const selected = selectedTypes.includes(type);

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => !alreadyAdded && toggleType(type)}
                    disabled={alreadyAdded}
                    aria-pressed={selected}
                    className={`p-4 sm:p-6 rounded-lg border-2 transition-all group relative flex flex-col items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]
                      ${alreadyAdded
                        ? 'opacity-50 cursor-not-allowed border-gray-400 bg-gray-200'
                        : selected
                          ? `${config.borderColor} ${config.color} ring-2 ring-blue-500`
                          : `${config.borderColor} ${config.color} hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)] hover:translate-x-[-1px] hover:translate-y-[-1px]`
                      }`}
                  >
                    {alreadyAdded ? (
                      <span className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-gray-300 text-gray-900 text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded border-2 border-gray-400 font-bold">
                        added
                      </span>
                    ) : selected ? (
                      <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                        <Check size={14} />
                      </span>
                    ) : null}
                    <Icon size={32} className={`mb-2 sm:mb-3 ${config.textColor}`} />
                    <span className={`font-black text-sm sm:text-lg text-center ${config.textColor}`}>{config.label}</span>
                  </button>
                );
              })}
            </div>
            {selectedTypes.length > availableSlots && (
              <p className={`text-sm mt-3 ${theme === 'dark' ? 'text-amber-200' : 'text-amber-700'}`}>
                You can add {availableSlots} more widget{availableSlots === 1 ? '' : 's'} to this category.
              </p>
            )}
            <div className="flex justify-end mt-5">
              <button
                type="button"
                onClick={addSelected}
                disabled={selectedCount === 0}
                className={`px-5 py-2.5 rounded-lg border-2 font-bold transition-all ${
                  selectedCount === 0
                    ? 'cursor-not-allowed opacity-50 border-gray-400 bg-gray-200 text-gray-600'
                    : 'border-blue-500 bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                add {selectedCount ? `${selectedCount} selected` : 'selected'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
