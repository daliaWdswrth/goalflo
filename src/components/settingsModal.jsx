import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export const SettingsModal = ({ 
  showSettings, 
  setShowSettings, 
  showDevNotes, 
  setShowDevNotes, 
  toggleTheme, 
  handleExport, 
  handleImport, 
  theme, 
  cardClass 
}) => {
  const [showUpdates, setShowUpdates] = useState(false);

  if (!showSettings) return null;

  const handleReset = async () => {
    const confirmed = confirm('⚠️ Are you sure you want to reset ALL data? This will delete everything and cannot be undone!');
    
    if (!confirmed) return;
    
    const doubleConfirm = confirm('This is your last chance! Really delete everything?');
    
    if (!doubleConfirm) return;
    
    try {
      const result = await window.storage.list();
      if (!result || !Array.isArray(result.keys)) {
        throw new Error('Could not read the stored data list.');
      }
      for (const key of result.keys) {
        const deletion = await window.storage.delete(key);
        if (!deletion?.deleted) {
          throw new Error(`Could not remove "${key}".`);
        }
      }
      
      alert('✅ All locally stored data was removed. Reloading...');
      window.location.reload();
    } catch (error) {
      console.error('Reset error:', error);
      const message = error instanceof Error ? error.message : String(error);
      alert(`❌ Data reset did not finish. Some data may already have been removed.\n${message}`);
    }
  };

  // Developer Updates - Edit this section with new updates
  const developerUpdates = [
    {
      date: "January 1, 2027",
      version: "v1.7.1",
      updates: [
        "Fix dashboard calendar events appearing in the wrong month.",
        "Remove duplicate emojis from calendar event details.",
        "Improve dark-mode colors and readability."
      ]
    },
    {
      date: "December 3, 2026",
      version: "v1.7.0",
      updates: [
        "Customize any major category or subcategory with a sidebar color and emoji.",
        "View scheduled habits and dated tasks, milestones, calendar notes, journal entries, mood check-ins, and completed goals in the dashboard calendar.",
        "Collapse the calendar below the activity heatmap; its summary shows this month's event count and today's or next scheduled item."
      ]
    },
    {
      date: "December 2, 2026",
      version: "v1.6.0",
      updates: [
        "Review open tasks by category alongside the activity heatmap on the home dashboard.",
        "Add or delete multiple widgets at once, then drag widgets to reorder them.",
        "Set optional task due dates and create reusable journal prompt templates.",
        "Search categories when deleting, improve dark-theme contrast, and export readable text backups.",
        "Edit saved resource links, choose varied habit schedules, and capture ideas in color-coded sticky notes.",
        "Give widget previews and editors softer, distinct colors; collapse journal sections to keep entries organized."
      ]
    },
    {
      date: "December 1, 2026",
      version: "v1.5.0",
      updates: [
        "Organize major categories and subcategories; rename, move, promote, demote, reorder, and collapse them.",
        "Explore home and category dashboards with progress summaries and a full-year activity heatmap.",
        "Track habits, dated project milestones, mood and energy, calendar notes, and goal completion dates.",
        "Review completed goals and tasks in collapsible lists, and collapse subcategory summaries.",
        "Import and export now report completed and partial results more clearly.",
        "Refresh the in-app guide and improve responsive dashboard layouts."
      ]
    },
    {
      date: "January 11, 2025",
      version: "v1.1.0",
      updates: [
        "Add drag-and-drop category reordering.",
        "Add category renaming.",
        "Update the goal widget preview."
      ]
    },
    {
      date: "January 10, 2025",
      version: "v1.0.0",
      updates: [
        "Release goalflo with six widget types: Calendar, Goals, Journal, Tasks, Resources, and Focus.",
        "Add light and dark themes.",
        "Add multiple categories for organization.",
        "Add data export and import.",
        "Add the option to reset all data."
      ]
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/70 flex items-start justify-center z-30 p-4 pt-8 pb-8 overflow-y-auto">
      <div className={`${cardClass} rounded-lg border-2 p-6 max-w-md w-full shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-black">settings</h3>
          <button 
            onClick={() => {
              setShowSettings(false);
              setShowDevNotes(false);
              setShowUpdates(false);
            }}
            className={`p-2 rounded border-2 font-black text-xl ${theme === 'dark' ? 'border-gray-600 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
          >
            ×
          </button>
        </div>
        
        <div className="space-y-4">
          <div className={`flex items-center justify-between p-4 rounded-lg border-2 ${
            theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-purple-300 bg-purple-100'
          }`}>
            <div>
              <p className="font-black text-sm">theme</p>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>light / dark mode</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`p-3 rounded border-2 transition-all
                shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]
                hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.15)] hover:translate-x-[-1px] hover:translate-y-[-1px]
                ${theme === 'dark' 
                  ? 'bg-yellow-400 border-yellow-300 text-yellow-900' 
                  : 'bg-indigo-300 border-indigo-400 text-indigo-900'
                }`}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>

          <div className={`p-4 rounded-lg border-2 ${
            theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-blue-300 bg-blue-100'
          }`}>
            <p className="font-black text-sm mb-2">data management</p>
            <p className={`text-sm mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>export, import, or reset your data</p>
            <button
              onClick={handleExport}
              className={`w-full py-2 rounded-lg border-2 font-bold mb-2 transition-all
                shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]
                hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.15)]
                ${theme === 'dark' 
                  ? 'bg-blue-400 border-blue-300 text-blue-900' 
                  : 'bg-blue-300 border-blue-400 text-blue-900'
                }`}
            >
              📥 export data
            </button>
            <label className={`block w-full py-2 rounded-lg border-2 font-bold text-center cursor-pointer transition-all mb-2
                shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]
                hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.15)]
                ${theme === 'dark' 
                  ? 'bg-green-400 border-green-300 text-green-900' 
                  : 'bg-green-300 border-green-400 text-green-900'
                }`}
            >
              📤 import data
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
            </label>
            <button
              onClick={handleReset}
              className={`w-full py-2 rounded-lg border-2 font-bold transition-all
                shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]
                hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.15)]
                bg-red-300 border-red-400 text-red-900 hover:bg-red-400`}
            >
              🗑️ reset all data
            </button>
            <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>⚠️ export starts JSON and readable-text downloads; check your browser downloads. reset clears saved data in this browser.</p>
          </div>

          {/* Developer Updates Section */}
          <div className={`p-4 rounded-lg border-2 ${
            theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-orange-300 bg-orange-100'
          }`}>
            <button
              onClick={() => setShowUpdates(!showUpdates)}
              className="w-full flex items-center justify-between font-black text-sm"
            >
              <span>🚀 what's new</span>
              <span className="text-xl">{showUpdates ? '▼' : '▶'}</span>
            </button>
            
            {showUpdates && (
              <div className={`text-sm space-y-4 mt-3 max-h-96 overflow-y-auto pr-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'}`}>
                {developerUpdates.map((update, index) => (
                  <div key={index} className={`pb-3 ${index !== developerUpdates.length - 1 ? 'border-b border-gray-400' : ''}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-bold text-base">{update.version}</p>
                      <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>{update.date}</p>
                    </div>
                    <ul className="list-disc space-y-1.5 pl-5">
                      {update.updates.map((item, itemIndex) => (
                        <li key={itemIndex} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`p-4 rounded-lg border-2 ${
            theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-green-300 bg-green-100'
          }`}>
            <button
              onClick={() => setShowDevNotes(!showDevNotes)}
              className="w-full flex items-center justify-between font-black text-sm"
            >
              <span>📖 how to use goalflo</span>
              <span className="text-xl">{showDevNotes ? '▼' : '▶'}</span>
            </button>
            
            {showDevNotes && (
              <div className={`text-sm leading-relaxed space-y-4 mt-4 max-h-96 overflow-y-auto pr-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'}`}>
                <p className="font-semibold">A quick guide to organizing your goals and tracking progress.</p>

                <section className={`rounded-lg border p-3 ${theme === 'dark' ? 'border-gray-700 bg-gray-900' : 'border-green-200 bg-white/70'}`}>
                  <h4 className="font-black text-sm mb-2">Dashboards &amp; categories</h4>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>The home dashboard keeps the activity heatmap and shows open tasks grouped by major category and subcategory. Select a category to see its dashboard and subcategories.</li>
                    <li>Use the add button by categories to create a major category, or the plus beside a major category to add a subcategory.</li>
                    <li>Collapse major categories in the sidebar, or use the mobile category picker to switch areas.</li>
                    <li>Right-click a category to change its name, color, emoji, or organization. Reorder categories with the drag handle or up/down arrows.</li>
                  </ul>
                </section>

                <section className={`rounded-lg border p-3 ${theme === 'dark' ? 'border-gray-700 bg-gray-900' : 'border-green-200 bg-white/70'}`}>
                  <h4 className="font-black text-sm mb-2">Add &amp; use widgets</h4>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Choose a category, select “+ add widget,” pick one or more trackers, then open a card to edit it. Select cards to delete multiple widgets, or drag a card by its handle to reorder widgets.</li>
                    <li><strong>Calendar:</strong> mark a date with an emoji and optional details. <strong>Goals:</strong> set targets and review completion dates.</li>
                    <li><strong>Tasks:</strong> manage to-dos with optional due dates; completed items move to a collapsible list. <strong>Journal:</strong> write dated entries, reuse prompts, and collapse entry, template, or archive sections.</li>
                    <li><strong>Resources:</strong> save links and edit their titles or URLs later. <strong>Sticky notes:</strong> capture quick ideas in color-coded cards. <strong>Focus:</strong> track focus areas.</li>
                    <li><strong>Habits:</strong> choose weekly targets, weekdays, repeat intervals, monthly targets, or dates of the month, then track completions. <strong>Projects:</strong> add dated milestones. <strong>Mood:</strong> record mood and energy with optional notes.</li>
                    <li>The dashboard heatmap shows activity over 52 weeks. Hover a square or use its screen-reader label to see its date and activity count.</li>
                  </ul>
                </section>

                <section className={`rounded-lg border p-3 ${theme === 'dark' ? 'border-gray-700 bg-gray-900' : 'border-green-200 bg-white/70'}`}>
                  <h4 className="font-black text-sm mb-2">Settings &amp; backups</h4>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Switch between light and dark themes in settings.</li>
                    <li>Your data is saved in this browser and does not automatically sync to other devices.</li>
                    <li>Export to download JSON and readable-text backups; import a JSON backup to restore data.</li>
                    <li>Keep backups somewhere safe. Clearing this browser’s site data can remove Goalflo data.</li>
                  </ul>
                </section>

                <p className={`rounded-lg border p-3 text-xs ${theme === 'dark' ? 'border-amber-800 bg-amber-950/40' : 'border-amber-300 bg-amber-50'}`}>
                  Reset all data permanently removes Goalflo data saved in this browser.
                </p>
              </div>
            )}
          </div>
        </div>
        <p className={`mt-5 text-center text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
          © {new Date().getFullYear()} Goalflo. All rights reserved.
        </p>
      </div>
    </div>
  );
};
