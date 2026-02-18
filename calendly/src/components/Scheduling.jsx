import React from 'react';

const Scheduling = ({
  eventsList,
  activeEventId,
  isDropdownOpen,
  dropdownRef,
  onToggleDropdown,
  onCategoryPick,
  onPickEvent,
  getActiveDaysLabel
}) => {
  return (
    <div className="p-8 max-w-[860px]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-[22px] font-semibold text-gray-900">Scheduling</h1>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={onToggleDropdown}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-full flex items-center gap-1.5 transition-colors"
          >
            <span className="text-lg leading-none">+</span> Create
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-[260px] bg-white border border-gray-200 rounded-lg shadow-xl z-50">
              <div className="px-4 pt-3 pb-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                  Event type
                </p>
              </div>

              <div
                className="px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onCategoryPick('One-on-One')}
              >
                <p className="text-sm font-medium text-gray-800">One-on-One</p>
                <p className="text-xs text-gray-500 mt-0.5">One host with one invitee</p>
              </div>

              <div
                className="px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onCategoryPick('Group')}
              >
                <p className="text-sm font-medium text-gray-800">Group</p>
                <p className="text-xs text-gray-500 mt-0.5">One host with group of invitees</p>
              </div>

              <div
                className="px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onCategoryPick('Round-Robin')}
              >
                <p className="text-sm font-medium text-gray-800">Round Robin</p>
                <p className="text-xs text-gray-500 mt-0.5">Rotating host with 1 invitee</p>
              </div>

              <div
                className="px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onCategoryPick('Collective')}
              >
                <p className="text-sm font-medium text-gray-800">Collective</p>
                <p className="text-xs text-gray-500 mt-0.5">Collective host with 1 invitee</p>
              </div>

              <hr className="border-gray-100" />

              <div className="px-4 py-2 font-semibold text-gray-700">
                <span className="text-xs">More ways to meet</span>
              </div>

              <div
                className="px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onCategoryPick('One-Off-Meeting')}
              >
                <p className="text-sm font-medium text-gray-800">One Off Meeting</p>
                <p className="text-xs text-gray-500 mt-0.5">One time outside your normal schedule</p>
              </div>

              <div
                className="px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onCategoryPick('Meeting-Poll')}
              >
                <p className="text-sm font-medium text-gray-800">Meeting Poll</p>
                <p className="text-xs text-gray-500 mt-0.5">Let invitees vote on meeting times</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-b border-gray-200 mb-6" />

      {eventsList.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">
          No event types created yet. Click <strong>+ Create</strong> to add one.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {eventsList.map((event) => {
            const isActive = event.id === activeEventId;
            const activeDays = getActiveDaysLabel(event.weeklyAvailability);

            return (
              <div
                key={event.id}
                onClick={() => onPickEvent(event.id)}
                className={`flex items-start gap-4 p-4 border border-l-[10px] rounded-lg cursor-pointer transition-all ${
                  isActive
                    ? 'border-blue-500 border-l-purple-500 bg-blue-50/40'
                    : 'border-gray-200 border-l-purple-500 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="pt-0.5">
                  <input
                    type="checkbox"
                    checked={isActive}
                    readOnly
                    className="w-4 h-4 accent-blue-600 cursor-pointer"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-medium text-gray-900">
                    {event.eventTitle}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {event.duration} min, {event.category}
                  </p>
                  {activeDays && (
                    <p className="text-xs text-gray-400 mt-0.5">{activeDays}</p>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="text-xs text-blue-600 mt-1.5 hover:underline"
                  >
                    View booking page
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Scheduling;