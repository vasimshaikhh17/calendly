import React, { useState, useRef, useEffect } from 'react';

function buildTimeSlots() {
  const slots = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let min = 0; min < 60; min += 15) {
      const h24 = String(hour).padStart(2, '0');
      const m = String(min).padStart(2, '0');
      const value24 = `${h24}:${m}`;

      let period = hour >= 12 ? 'pm' : 'am';
      let h12 = hour % 12;
      if (h12 === 0) h12 = 12;
      const label = `${h12}:${m}${period}`;

      slots.push({ value: value24, label });
    }
  }
  return slots;
}

const allTimeSlots = buildTimeSlots();

function to12HourLabel(time24) {
  const match = allTimeSlots.find((s) => s.value === time24);
  return match ? match.label : time24;
}

const TimeDropdown = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const listRef = useRef(null);

  const displayLabel = to12HourLabel(value);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && listRef.current) {
      const activeItem = listRef.current.querySelector('[data-active="true"]');
      if (activeItem) {
        activeItem.scrollIntoView({ block: 'center' });
      }
    }
  }, [isOpen]);

  const handlePick = (slot) => {
    onChange(slot.value);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`
          w-[100px] text-left px-3 py-1.5 text-sm border rounded
          bg-white hover:border-gray-400 transition-colors
          ${isOpen ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-300'}
        `}
      >
        {displayLabel}
      </button>

      {isOpen && (
        <div
          ref={listRef}
          className="absolute z-50 mt-1 w-[120px] max-h-[200px] overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg"
        >
          {allTimeSlots.map((slot) => {
            const isSelected = slot.value === value;
            return (
              <div
                key={slot.value}
                data-active={isSelected ? 'true' : 'false'}
                onClick={() => handlePick(slot)}
                className={`
                  px-3 py-1.5 text-sm cursor-pointer
                  ${isSelected
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                  }
                `}
              >
                {slot.label}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export { to12HourLabel };
export default TimeDropdown;