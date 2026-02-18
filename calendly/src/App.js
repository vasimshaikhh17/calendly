import { useState, useRef, useEffect } from 'react';
import Scheduling from './components/Scheduling';
import EventHandling from './components/EventHandling';

function App() {
  const [eventsList, setEventsList] = useState([
    {
      id: 1,
      eventTitle: '30 Minute Meeting',
      duration: 30,
      durationOption: '30min',
      customDurationValue: 30,
      customDurationUnit: 'min',
      category: 'One-on-One',
      location: 'Google Meet',
      schedulingWindow: 60,
      schedulingUnit: 'calendar days',
      dateRangeType: 'days',
      minimumNotice: 4,
      weeklyAvailability: {
        sun: [],
        mon: [
          { startTime: '09:00', endTime: '17:00' },
          { startTime: '18:00', endTime: '19:00' },
          { startTime: '20:00', endTime: '21:00' }
        ],
        tue: [{ startTime: '09:00', endTime: '17:00' }],
        wed: [{ startTime: '09:00', endTime: '17:00' }],
        thu: [{ startTime: '09:00', endTime: '17:00' }],
        fri: [{ startTime: '09:00', endTime: '17:00' }],
        sat: [{ startTime: '09:00', endTime: '17:00' }]
      }
    }
  ]);

  const [activeEventId, setActiveEventId] = useState(1);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    }
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isDropdownOpen]);

  const activeEvent = eventsList.find((ev) => ev.id === activeEventId) || null;

  const handleToggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const handleCategoryPick = (category) => {
    const newEvent = {
      id: Date.now(),
      eventTitle: 'New Meeting',
      duration: 30,
      durationOption: '30min',
      customDurationValue: 30,
      customDurationUnit: 'min',
      category: category,
      location: 'Google Meet',
      schedulingWindow: 60,
      schedulingUnit: 'calendar days',
      dateRangeType: 'days',
      minimumNotice: 4,
      isNewlyCreated: true,
      weeklyAvailability: {
        sun: [],
        mon: [{ startTime: '09:00', endTime: '17:00' }],
        tue: [{ startTime: '09:00', endTime: '17:00' }],
        wed: [{ startTime: '09:00', endTime: '17:00' }],
        thu: [{ startTime: '09:00', endTime: '17:00' }],
        fri: [{ startTime: '09:00', endTime: '17:00' }],
        sat: []
      }
    };

    setEventsList((prev) => [...prev, newEvent]);
    setActiveEventId(newEvent.id);
    setIsDropdownOpen(false);
  };

  const handlePickEvent = (eventId) => {
    setActiveEventId(eventId);
  };

  const handleDeselectEvent = () => {
    setActiveEventId(null);
  };

  const handleUpdateEventField = (field, value) => {
    setEventsList((prev) =>
      prev.map((ev) =>
        ev.id === activeEventId ? { ...ev, [field]: value } : ev
      )
    );
  };

  const handleRenameEvent = (newTitle) => {
    setEventsList((prev) =>
      prev.map((ev) =>
        ev.id === activeEventId
          ? { ...ev, eventTitle: newTitle, isNewlyCreated: false }
          : ev
      )
    );
  };

  const handleDurationChange = (option, customVal, customUnit) => {
    let actualMinutes = 30;

    if (option === '15min') actualMinutes = 15;
    else if (option === '30min') actualMinutes = 30;
    else if (option === '45min') actualMinutes = 45;
    else if (option === '1hr') actualMinutes = 60;
    else if (option === 'custom') {
      actualMinutes = customUnit === 'hr' ? customVal * 60 : customVal;
    }

    setEventsList((prev) =>
      prev.map((ev) =>
        ev.id === activeEventId
          ? {
              ...ev,
              duration: actualMinutes,
              durationOption: option,
              customDurationValue: customVal || ev.customDurationValue,
              customDurationUnit: customUnit || ev.customDurationUnit
            }
          : ev
      )
    );
  };

  const handleSaveAvailability = (updatedHours) => {
    setEventsList((prev) =>
      prev.map((ev) =>
        ev.id === activeEventId
          ? { ...ev, weeklyAvailability: updatedHours }
          : ev
      )
    );
  };

  const handleSaveChanges = () => {
    console.log('Saved:', activeEvent);
    alert('Changes saved!');
  };

  const handleDeleteEvent = (eventId) => {
    setEventsList((prev) => prev.filter((ev) => ev.id !== eventId));
    if (activeEventId === eventId) {
      setActiveEventId(eventsList.length > 1 ? eventsList[0].id : null);
    }
  };

  const getActiveDaysLabel = (availability) => {
    const dayMap = {
      sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed',
      thu: 'Thu', fri: 'Fri', sat: 'Sat'
    };
    return Object.entries(availability)
      .filter(([, slots]) => slots.length > 0)
      .map(([key]) => dayMap[key])
      .join(', ');
  };

  return (
    <div className="flex h-screen bg-white">
      <div className="flex-1 border-r border-gray-200 overflow-y-auto">
        <Scheduling
          eventsList={eventsList}
          activeEventId={activeEventId}
          isDropdownOpen={isDropdownOpen}
          dropdownRef={dropdownRef}
          onToggleDropdown={handleToggleDropdown}
          onCategoryPick={handleCategoryPick}
          onPickEvent={handlePickEvent}
          getActiveDaysLabel={getActiveDaysLabel}
        />
      </div>

      <div className="w-[380px] overflow-y-auto border-l border-gray-100">
        <EventHandling
          activeEvent={activeEvent}
          onRenameEvent={handleRenameEvent}
          onDurationChange={handleDurationChange}
          onUpdateField={handleUpdateEventField}
          onSaveAvailability={handleSaveAvailability}
          onSaveChanges={handleSaveChanges}
          onDeselectEvent={handleDeselectEvent}
          onDeleteEvent={handleDeleteEvent}
        />
      </div>
    </div>
  );
}

export default App;