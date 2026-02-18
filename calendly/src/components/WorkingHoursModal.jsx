import React, { useState } from 'react';
import TimeDropdown from './TimeDropdown';

const daysConfig = [
  { key: 'sun', letter: 'S', fullName: 'Sunday' },
  { key: 'mon', letter: 'M', fullName: 'Monday' },
  { key: 'tue', letter: 'T', fullName: 'Tuesday' },
  { key: 'wed', letter: 'W', fullName: 'Wednesday' },
  { key: 'thu', letter: 'T', fullName: 'Thursday' },
  { key: 'fri', letter: 'F', fullName: 'Friday' },
  { key: 'sat', letter: 'S', fullName: 'Saturday' }
];

const WorkingHoursModal = ({ weeklyHours, onClose, onApply, userName }) => {
  const [editedHours, setEditedHours] = useState(() => {
    const cloned = {};
    for (const day in weeklyHours) {
      cloned[day] = weeklyHours[day].map((slot) => ({ ...slot }));
    }
    return cloned;
  });

  const [activeView, setActiveView] = useState('list'); 
  const handleTimeChange = (day, index, field, newValue) => {
    setEditedHours((prev) => {
      const updated = prev[day].map((slot, i) =>
        i === index ? { ...slot, [field]: newValue } : slot
      );
      return { ...prev, [day]: updated };
    });
  };

  const handleAddSlot = (day) => {
    setEditedHours((prev) => ({
      ...prev,
      [day]: [...prev[day], { startTime: '09:00', endTime: '17:00' }]
    }));
  };

  const handleRemoveSlot = (day, index) => {
    setEditedHours((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index)
    }));
  };

  const handleToggleDay = (day) => {
    setEditedHours((prev) => {
      if (prev[day].length > 0) {
        return { ...prev, [day]: [] };
      }
      return { ...prev, [day]: [{ startTime: '09:00', endTime: '17:00' }] };
    });
  };

  const handleCopyDay = (sourceDay) => {
    const sourceSlots = editedHours[sourceDay];
    if (sourceSlots.length === 0) return;

    setEditedHours((prev) => {
      const updated = { ...prev };
      for (const day in updated) {
        if (day !== sourceDay) {
          updated[day] = sourceSlots.map((s) => ({ ...s }));
        }
      }
      return updated;
    });
  };

  const eventTypeCount = 1;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white w-[1000px] max-h-[88vh] rounded-xl shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-semibold">
              {(userName || 'U').charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-800">
              {userName || 'User'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-lg p-1"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center justify-between px-6 py-3">
          <h2 className="text-base font-bold text-gray-900">
            Working hours (default)
          </h2>

          <div className="flex border border-gray-300 rounded-md overflow-hidden">
            <button
              onClick={() => setActiveView('list')}
              className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1 transition-colors ${
                activeView === 'list'
                  ? 'bg-blue-50 text-blue-700 border-r border-gray-300'
                  : 'bg-white text-gray-600 border-r border-gray-300 hover:bg-gray-50'
              }`}
            >
              ☰ List
            </button>
            <button
              onClick={() => setActiveView('calendar')}
              className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1 transition-colors ${
                activeView === 'calendar'
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              📅 Calendar
            </button>
          </div>
        </div>

        <div className="mx-6 mb-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md px-4 py-2.5 flex items-center gap-2">
            <span className="text-blue-600 text-sm">ℹ</span>
            <p className="text-sm text-blue-700">
              Updating your schedule here will update it on{' '}
              <strong>{eventTypeCount} event type</strong> ▾
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-4">
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-sm">🕐</span>
                <h3 className="text-sm font-semibold text-gray-900">Weekly hours</h3>
              </div>
              <p className="text-xs text-gray-500 ml-5">
                Set when you are typically available for meetings
              </p>
            </div>

            <div className="flex items-start gap-4">
              <div className="text-right">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-sm">📋</span>
                  <h3 className="text-sm font-semibold text-gray-900">Date-specific hours</h3>
                </div>
                <p className="text-xs text-gray-500">
                  Adjust hours for specific days
                </p>
              </div>
              <button className="border border-gray-300 rounded-full px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap">
                + Hours
              </button>
            </div>
          </div>

          {daysConfig.map(({ key, letter }) => {
            const slots = editedHours[key];
            const isActive = slots.length > 0;

            return (
              <div
                key={key}
                className="flex items-start gap-3 mb-3 pb-3 border-b border-gray-50 last:border-b-0"
              >
                <button
                  onClick={() => handleToggleDay(key)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                  }`}
                  title={isActive ? 'Mark as unavailable' : 'Mark as available'}
                >
                  {letter}
                </button>

                <div className="flex-1 flex flex-col gap-2">
                  {!isActive && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-sm text-gray-400">Unavailable</span>
                      <button
                        onClick={() => handleToggleDay(key)}
                        className="text-gray-400 hover:text-blue-600 transition-colors"
                        title="Add availability"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <circle cx="8" cy="8" r="7" />
                          <line x1="8" y1="5" x2="8" y2="11" />
                          <line x1="5" y1="8" x2="11" y2="8" />
                        </svg>
                      </button>
                    </div>
                  )}

                  {slots.map((slot, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <TimeDropdown
                        value={slot.startTime}
                        onChange={(val) => handleTimeChange(key, idx, 'startTime', val)}
                      />

                      <span className="text-gray-400 text-sm">-</span>

                      <TimeDropdown
                        value={slot.endTime}
                        onChange={(val) => handleTimeChange(key, idx, 'endTime', val)}
                      />

                      <button
                        onClick={() => handleRemoveSlot(key, idx)}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-0.5"
                        title="Remove time slot"
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <line x1="3" y1="3" x2="11" y2="11" />
                          <line x1="11" y1="3" x2="3" y2="11" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleAddSlot(key)}
                        className="text-gray-400 hover:text-blue-600 transition-colors p-0.5"
                        title="Add time slot"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <circle cx="8" cy="8" r="7" />
                          <line x1="8" y1="5" x2="8" y2="11" />
                          <line x1="5" y1="8" x2="11" y2="8" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleCopyDay(key)}
                        className="text-gray-400 hover:text-blue-600 transition-colors p-0.5"
                        title="Copy times to all days"
                      >
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.3">
                          <rect x="4" y="4" width="8" height="9" rx="1" />
                          <path d="M3 11V3a1 1 0 011-1h6" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="mt-4 pt-2">
            <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Eastern Time - US & Canada
              <span className="text-xs">▾</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onApply(editedHours)}
            className="px-5 py-2 text-sm font-medium bg-blue-800 text-white rounded-full hover:bg-blue-900 transition-colors"
          >
            Apply to {eventTypeCount} event type
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkingHoursModal; 