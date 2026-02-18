import React, { useState, useRef, useEffect } from 'react';
import WorkingHoursModal from './WorkingHoursModal';
import { to12HourLabel } from './TimeDropdown';

const daysList = [
  { key: 'sun', label: 'S' },
  { key: 'mon', label: 'M' },
  { key: 'tue', label: 'T' },
  { key: 'wed', label: 'W' },
  { key: 'thu', label: 'T' },
  { key: 'fri', label: 'F' },
  { key: 'sat', label: 'S' }
];

const durationPresets = [
  { key: '15min', label: '15 min' },
  { key: '30min', label: '30 min' },
  { key: '45min', label: '45 min' },
  { key: '1hr', label: '1 hr' },
  { key: 'custom', label: 'Custom' }
];

const noticeOptions = [1, 2, 4, 8, 12, 24];

const EventHandling = ({
  activeEvent,
  onRenameEvent,
  onDurationChange,
  onUpdateField,
  onSaveAvailability,
  onSaveChanges,
  onDeselectEvent,
  onDeleteEvent
}) => {
  const [isDurationOpen, setIsDurationOpen] = useState(false);
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const titleInputRef = useRef(null);
  const [isDateRangeExpanded, setIsDateRangeExpanded] = useState(false);
  const [isNoticeExpanded, setIsNoticeExpanded] = useState(false);
  const [isDurationDropdownOpen, setIsDurationDropdownOpen] = useState(false);
  const [isUnitDropdownOpen, setIsUnitDropdownOpen] = useState(false);
  const [isSchedulingUnitDropdownOpen, setIsSchedulingUnitDropdownOpen] = useState(false);
  const [isNoticeDropdownOpen, setIsNoticeDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const durationDropdownRef = useRef(null);
  const unitDropdownRef = useRef(null);
  const schedulingUnitRef = useRef(null);
  const noticeDropdownRef = useRef(null);

  useEffect(() => {
    if (activeEvent && activeEvent.isNewlyCreated) {
      setIsEditingTitle(true);
      setEditedTitle(activeEvent.eventTitle);
    } else {
      setIsEditingTitle(false);
    }
  }, [activeEvent?.id]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    function handleOutside(e) {
      if (durationDropdownRef.current && !durationDropdownRef.current.contains(e.target)) {
        setIsDurationDropdownOpen(false);
      }
      if (unitDropdownRef.current && !unitDropdownRef.current.contains(e.target)) {
        setIsUnitDropdownOpen(false);
      }
      if (schedulingUnitRef.current && !schedulingUnitRef.current.contains(e.target)) {
        setIsSchedulingUnitDropdownOpen(false);
      }
      if (noticeDropdownRef.current && !noticeDropdownRef.current.contains(e.target)) {
        setIsNoticeDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!activeEvent) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-base text-gray-400 text-center">
          Select an event type or click <strong>+ Create</strong> to get started.
        </p>
      </div>
    );
  }


  const handleTitleClick = () => {
    setIsEditingTitle(true);
    setEditedTitle(activeEvent.eventTitle);
  };

  const handleTitleSave = () => {
    const trimmed = editedTitle.trim();
    if (trimmed.length > 0) {
      onRenameEvent(trimmed);
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleTitleSave();
    }
    if (e.key === 'Escape') {
      setIsEditingTitle(false);
      setEditedTitle(activeEvent.eventTitle);
    }
  };


  const handleApplyHours = (updated) => {
    onSaveAvailability(updated);
    setIsModalOpen(false);
  };

  const handlePickDuration = (optionKey) => {
    onDurationChange(optionKey, activeEvent.customDurationValue, activeEvent.customDurationUnit);
    if (optionKey !== 'custom') {
      setIsDurationDropdownOpen(false);
    }
  };

  const handleCustomValueChange = (val) => {
    const numVal = parseInt(val, 10) || 0;
    onDurationChange('custom', numVal, activeEvent.customDurationUnit);
  };

  const handleCustomUnitChange = (unit) => {
    onDurationChange('custom', activeEvent.customDurationValue, unit);
    setIsUnitDropdownOpen(false);
  };

  const getDurationDisplayLabel = () => {
    const found = durationPresets.find((p) => p.key === activeEvent.durationOption);
    return found ? found.label : '30 min';
  };

  const getDurationSummary = () => {
    if (activeEvent.durationOption === 'custom') {
      return `${activeEvent.customDurationValue} ${activeEvent.customDurationUnit}`;
    }
    return getDurationDisplayLabel();
  };

  const getAvailabilitySummary = () => {
    const dayMap = {
      sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed',
      thu: 'Thu', fri: 'Fri', sat: 'Sat'
    };
    const activeDays = Object.entries(activeEvent.weeklyAvailability)
      .filter(([, slots]) => slots.length > 0)
      .map(([key]) => dayMap[key]);

    if (activeDays.length === 0) return 'No availability set';

    const allSame = Object.entries(activeEvent.weeklyAvailability)
      .filter(([, slots]) => slots.length > 0)
      .every(([, slots], _, arr) =>
        JSON.stringify(slots) === JSON.stringify(arr[0][1])
      );

    return activeDays.join(', ') + (!allSame ? ', hours vary' : '');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">


        <div className="flex justify-end px-5 pt-4">
          <button
            onClick={onDeselectEvent}
            className="text-gray-400 hover:text-gray-600 text-xl p-1 transition-colors"
          >
            ✕
          </button>
        </div>


        <div className="px-5 pb-5 border-b border-gray-200">
          <p className="text-sm text-gray-500 mb-1.5">Event type</p>

          <div className="flex items-start justify-between">
            <div className="flex-1 mr-3">
              <div className="flex items-center gap-2.5">
                <div className="w-3.5 h-3.5 rounded-full bg-purple-500 flex-shrink-0 mt-1" />

                {isEditingTitle ? (
                  <input
                    ref={titleInputRef}
                    type="text"
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    onBlur={handleTitleSave}
                    onKeyDown={handleTitleKeyDown}
                    className="text-lg font-bold text-gray-900 border-2 border-blue-500 outline-none bg-transparent w-full py-0.5"
                    placeholder="Event name"
                  />
                ) : (
                  <h3
                    onClick={handleTitleClick}
                    className="text-lg font-bold text-gray-900 cursor-pointer hover:text-blue-700 transition-colors"
                    title="Click to rename"
                  >
                    {activeEvent.eventTitle}
                  </h3>
                )}
              </div>

              <p className="text-base text-gray-500 ml-6 mt-0.5">
                {activeEvent.category}
              </p>
            </div>


            <button className="text-gray-400 hover:text-gray-600 p-1 text-xl leading-none mt-1">
              ⋮
            </button>
          </div>
        </div>


        <div className="border-b border-gray-200">
          <button
            onClick={() => setIsDurationOpen(!isDurationOpen)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <span className="text-base font-semibold text-gray-900">Duration</span>
            <svg
              width="18" height="18" viewBox="0 0 18 18"
              fill="none" stroke="#9ca3af" strokeWidth="1.5"
              className={`transition-transform duration-200 ${isDurationOpen ? 'rotate-180' : ''}`}
            >
              <polyline points="4,7 9,12 14,7" />
            </svg>
          </button>


          {!isDurationOpen && (
            <div className="px-5 pb-4 -mt-1">
              <div className="flex items-center gap-2 text-gray-600">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
                  <circle cx="8" cy="8" r="6.5" />
                  <polyline points="8,4.5 8,8 11,10" />
                </svg>
                <span className="text-sm">{getDurationSummary()}</span>
              </div>
            </div>
          )}


          {isDurationOpen && (
            <div className="px-5 pb-5">
              <div className="relative" ref={durationDropdownRef}>
                <button
                  onClick={() => setIsDurationDropdownOpen(!isDurationDropdownOpen)}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 text-[15px] border rounded-lg bg-white transition-colors
                    ${isDurationDropdownOpen ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-300 hover:border-gray-400'}
                  `}
                >
                  <span className="text-gray-800">{getDurationDisplayLabel()}</span>
                  <svg
                    width="14" height="14" viewBox="0 0 14 14"
                    fill="none" stroke="#9ca3af" strokeWidth="1.5"
                    className={`transition-transform duration-200 ${isDurationDropdownOpen ? 'rotate-180' : ''}`}
                  >
                    <polyline points="3,5 7,9 11,5" />
                  </svg>
                </button>

                {isDurationDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-30 overflow-hidden">
                    {durationPresets.map((preset) => {
                      const isSelected = activeEvent.durationOption === preset.key;
                      return (
                        <div
                          key={preset.key}
                          onClick={() => handlePickDuration(preset.key)}
                          className="px-4 py-2.5 text-[15px] cursor-pointer flex items-center justify-between hover:bg-gray-50"
                        >
                          <span className="text-gray-800">{preset.label}</span>
                          {isSelected && (
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#2563eb" strokeWidth="2">
                              <polyline points="3,8 6.5,11.5 13,4" />
                            </svg>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeEvent.durationOption === 'custom' && (
                <div className="mt-3 flex items-center gap-2.5">
                  <input
                    type="number"
                    min="1"
                    max="720"
                    value={activeEvent.customDurationValue}
                    onChange={(e) => handleCustomValueChange(e.target.value)}
                    className="w-[80px] border border-gray-300 rounded-lg px-3.5 py-2.5 text-[15px] focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <div className="relative flex-1" ref={unitDropdownRef}>
                    <button
                      onClick={() => setIsUnitDropdownOpen(!isUnitDropdownOpen)}
                      className={`
                        w-full flex items-center justify-between px-3.5 py-2.5 text-[15px] border rounded-lg bg-white
                        ${isUnitDropdownOpen ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-300 hover:border-gray-400'}
                      `}
                    >
                      <span className="text-gray-800">{activeEvent.customDurationUnit}</span>
                      <svg
                        width="14" height="14" viewBox="0 0 14 14"
                        fill="none" stroke="#9ca3af" strokeWidth="1.5"
                        className={`transition-transform duration-200 ${isUnitDropdownOpen ? 'rotate-180' : ''}`}
                      >
                        <polyline points="3,5 7,9 11,5" />
                      </svg>
                    </button>

                    {isUnitDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-30 overflow-hidden">
                        {['min', 'hr'].map((unit) => {
                          const isSelected = activeEvent.customDurationUnit === unit;
                          return (
                            <div
                              key={unit}
                              onClick={() => handleCustomUnitChange(unit)}
                              className="px-4 py-2.5 text-[15px] cursor-pointer flex items-center justify-between hover:bg-gray-50"
                            >
                              <span>{unit}</span>
                              {isSelected && (
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#2563eb" strokeWidth="2">
                                  <polyline points="3,8 6.5,11.5 13,4" />
                                </svg>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button className="mt-3.5 text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
                + Add duration option
                <span className="text-[9px]">▼</span>
              </button>
            </div>
          )}
        </div>

        <div className="border-b border-gray-200">
          <button
            onClick={() => setIsAvailabilityOpen(!isAvailabilityOpen)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <span className="text-base font-semibold text-gray-900">Availability</span>
            <svg
              width="18" height="18" viewBox="0 0 18 18"
              fill="none" stroke="#9ca3af" strokeWidth="1.5"
              className={`transition-transform duration-200 ${isAvailabilityOpen ? 'rotate-180' : ''}`}
            >
              <polyline points="4,7 9,12 14,7" />
            </svg>
          </button>

          {!isAvailabilityOpen && (
            <div className="px-5 pb-4 -mt-1">
              <p className="text-sm text-gray-500">{getAvailabilitySummary()}</p>
            </div>
          )}

          {isAvailabilityOpen && (
            <div className="px-5 pb-5">

              <p className="text-[15px] font-semibold text-gray-900 mb-2.5 border-b border-gray-800 inline-block pb-0.5">
                Date-range
              </p>

              <p className="text-[14px] text-gray-500 leading-relaxed mt-2.5 mb-3">
                Invitees can schedule{' '}
                <button
                  onClick={() => {
                    setIsDateRangeExpanded((prev) => !prev);
                    setIsNoticeExpanded(false);
                  }}
                  className="text-blue-600 font-semibold hover:text-blue-700 border-b border-blue-300 inline-flex items-center gap-0.5"
                >
                  {activeEvent.schedulingWindow} days
                  <span className={`text-[8px] ml-0.5 transition-transform duration-200 inline-block ${isDateRangeExpanded ? 'rotate-180' : ''}`}>
                    ▼
                  </span>
                </button>
                {' '}into the future with at least{' '}
                <button
                  onClick={() => {
                    setIsNoticeExpanded((prev) => !prev);
                    setIsDateRangeExpanded(false);
                  }}
                  className="text-blue-600 font-semibold hover:text-blue-700 border-b border-blue-300 inline-flex items-center gap-0.5"
                >
                  {activeEvent.minimumNotice} hours
                  <span className={`text-[8px] ml-0.5 transition-transform duration-200 inline-block ${isNoticeExpanded ? 'rotate-180' : ''}`}>
                    ▼
                  </span>
                </button>
                {' '}notice
              </p>


              {isDateRangeExpanded && (
                <div className="mb-4">
                  <div className="flex flex-col gap-3.5">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="dateRangeType"
                        checked={activeEvent.dateRangeType === 'days'}
                        onChange={() => onUpdateField('dateRangeType', 'days')}
                        className="accent-blue-600 w-4 h-4"
                      />
                      <div className="flex items-center gap-2 flex-wrap">
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={activeEvent.schedulingWindow}
                          onChange={(e) => onUpdateField('schedulingWindow', parseInt(e.target.value, 10) || 1)}
                          className="w-[60px] border border-gray-300 rounded-md px-2.5 py-1.5 text-[14px] focus:outline-none focus:border-blue-500"
                          disabled={activeEvent.dateRangeType !== 'days'}
                        />

                        <div className="relative" ref={schedulingUnitRef}>
                          <button
                            onClick={() => {
                              if (activeEvent.dateRangeType === 'days') {
                                setIsSchedulingUnitDropdownOpen(!isSchedulingUnitDropdownOpen);
                              }
                            }}
                            className={`
                              flex items-center gap-1.5 px-2.5 py-1.5 text-[14px] border rounded-md bg-white
                              ${activeEvent.dateRangeType === 'days'
                                ? 'border-gray-300 hover:border-gray-400 cursor-pointer'
                                : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'}
                              ${isSchedulingUnitDropdownOpen ? 'border-blue-500 ring-2 ring-blue-100' : ''}
                            `}
                          >
                            <span>{activeEvent.schedulingUnit}</span>
                            <span className="text-[9px] text-gray-400">▼</span>
                          </button>

                          {isSchedulingUnitDropdownOpen && (
                            <div className="absolute left-0 top-full mt-1 w-[160px] bg-white border border-gray-200 rounded-lg shadow-lg z-30">
                              {['calendar days', 'business days'].map((unit) => (
                                <div
                                  key={unit}
                                  onClick={() => {
                                    onUpdateField('schedulingUnit', unit);
                                    setIsSchedulingUnitDropdownOpen(false);
                                  }}
                                  className="px-3.5 py-2.5 text-[14px] cursor-pointer hover:bg-gray-50 flex items-center justify-between"
                                >
                                  <span>{unit}</span>
                                  {activeEvent.schedulingUnit === unit && (
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#2563eb" strokeWidth="2">
                                      <polyline points="3,8 6.5,11.5 13,4" />
                                    </svg>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <span className="text-[14px] text-gray-500">into the future</span>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="dateRangeType"
                        checked={activeEvent.dateRangeType === 'range'}
                        onChange={() => onUpdateField('dateRangeType', 'range')}
                        className="accent-blue-600 w-4 h-4"
                      />
                      <span className="text-[15px] text-gray-700">Within a date range</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="dateRangeType"
                        checked={activeEvent.dateRangeType === 'indefinitely'}
                        onChange={() => onUpdateField('dateRangeType', 'indefinitely')}
                        className="accent-blue-600 w-4 h-4"
                      />
                      <span className="text-[15px] text-gray-700">Indefinitely into the future</span>
                    </label>
                  </div>
                </div>
              )}


              {isNoticeExpanded && (
                <div className="mb-4" ref={noticeDropdownRef}>
                  <p className="text-[13px] text-gray-500 mb-2">Minimum notice before scheduling</p>
                  <div className="relative inline-block">
                    <button
                      onClick={() => setIsNoticeDropdownOpen(!isNoticeDropdownOpen)}
                      className={`
                        flex items-center justify-between gap-6 px-3.5 py-2.5 text-[15px] border rounded-lg bg-white min-w-[140px]
                        ${isNoticeDropdownOpen ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-300 hover:border-gray-400'}
                      `}
                    >
                      <span className="text-gray-800">{activeEvent.minimumNotice} hours</span>
                      <svg
                        width="14" height="14" viewBox="0 0 14 14"
                        fill="none" stroke="#9ca3af" strokeWidth="1.5"
                        className={`transition-transform duration-200 ${isNoticeDropdownOpen ? 'rotate-180' : ''}`}
                      >
                        <polyline points="3,5 7,9 11,5" />
                      </svg>
                    </button>

                    {isNoticeDropdownOpen && (
                      <div className="absolute left-0 top-full mt-1 w-[160px] bg-white border border-gray-200 rounded-lg shadow-lg z-30">
                        {noticeOptions.map((hrs) => {
                          const isSelected = activeEvent.minimumNotice === hrs;
                          return (
                            <div
                              key={hrs}
                              onClick={() => {
                                onUpdateField('minimumNotice', hrs);
                                setIsNoticeDropdownOpen(false);
                              }}
                              className="px-3.5 py-2.5 text-[14px] cursor-pointer hover:bg-gray-50 flex items-center justify-between"
                            >
                              <span>{hrs} hours</span>
                              {isSelected && (
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#2563eb" strokeWidth="2">
                                  <polyline points="3,8 6.5,11.5 13,4" />
                                </svg>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}


              <div className="mt-3">
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[15px] font-semibold text-gray-900">Schedule:</span>
                  <button className="text-[15px] text-blue-600 hover:text-blue-700 flex items-center gap-0.5 font-medium">
                    Working hours (default)
                    <span className="text-[9px]">▼</span>
                  </button>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <p className="text-[13px] text-gray-500 leading-relaxed flex-1 pr-3">
                      This event type uses the weekly and custom hours saved on the schedule
                    </p>
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="text-gray-400 hover:text-blue-600 p-1 flex-shrink-0 transition-colors"
                      title="Edit working hours"
                    >
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M13 2.5l2.5 2.5-9 9H4v-2.5z" />
                        <path d="M11 4.5l2.5 2.5" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 mb-3">

                    <p className="text-[14px] font-medium text-gray-800">Weekly hours</p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {daysList.map(({ key, label }) => {
                      const slots = activeEvent.weeklyAvailability[key] || [];
                      const hasSlots = slots.length > 0;

                      return (
                        <div key={key} className="flex items-start gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${hasSlots
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-400'
                              }`}
                          >
                            {label}
                          </div>
                          <div className="flex flex-col gap-0.5 pt-1">
                            {hasSlots ? (
                              slots.map((slot, idx) => (
                                <span key={idx} className="text-[13px] text-gray-600">
                                  {to12HourLabel(slot.startTime)} – {to12HourLabel(slot.endTime)}
                                </span>
                              ))
                            ) : (
                              <span className="text-[13px] text-gray-400">Unavailable</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      <div className="border-t border-gray-200 px-5 py-3.5 flex items-center justify-between bg-white flex-shrink-0">
        <div className="flex items-center gap-5">
          <button className="text-[14px] text-gray-600 hover:text-gray-800 flex items-center gap-1.5 transition-colors font-medium">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="9" cy="9" r="7" />
              <circle cx="9" cy="9" r="3" />
            </svg>
            Preview
          </button>
          <button className="text-[14px] text-gray-600 hover:text-gray-800 transition-colors font-medium">
            More options
          </button>
        </div>

        <button
          onClick={onSaveChanges}
          className="bg-blue-600 hover:bg-blue-700 text-white text-[14px] font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          Save changes
        </button>
      </div>

      {isModalOpen && (
        <WorkingHoursModal
          weeklyHours={activeEvent.weeklyAvailability}
          onClose={() => setIsModalOpen(false)}
          onApply={handleApplyHours}
          userName="User"
        />
      )}
    </div>
  );
};

export default EventHandling;