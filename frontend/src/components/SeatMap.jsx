import React from 'react';
import { Armchair } from 'lucide-react';

const SeatMap = ({ bookedSeats = [], selectedSeats = [], onSeatClick, totalSeats = 60 }) => {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const seatsPerRow = 10;

  const handleSeatClick = (seatId, isBooked) => {
    if (isBooked) return; // Prevent clicking booked seats
    onSeatClick(seatId);
  };

  const getSeatColorClass = (seatId, isBooked, isSelected) => {
    if (isBooked) return 'bg-red-600 text-white cursor-not-allowed'; // Red = Booked
    if (isSelected) return 'bg-zinc-500 text-white hover:bg-zinc-600'; // Gray = Selected
    return 'bg-green-600 text-white hover:bg-green-700'; // Green = Available
  };

  return (
    <div className="w-full flex flex-col items-center py-6">
      {/* Screen Indicator */}
      <div className="w-full max-w-[450px] mb-12 flex flex-col items-center">
        <div className="w-full h-2 bg-gradient-to-r from-transparent via-brand-yellow/60 to-transparent rounded-full shadow-[0_4px_20px_rgba(245,197,24,0.4)]" />
        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-brand-yellow/60 mt-2">
          SCREEN THIS WAY
        </span>
      </div>

      {/* Seat Grid */}
      <div className="grid gap-3 w-full overflow-x-auto pb-4 no-scrollbar items-center justify-start sm:justify-center">
        <div className="min-w-[480px] space-y-3">
          {rows.map((row) => (
            <div key={row} className="flex items-center gap-3">
              {/* Row Label */}
              <span className="w-6 text-sm font-bold text-zinc-500 text-center">{row}</span>

              {/* Seats in Row */}
              <div className="flex gap-2 flex-grow justify-center">
                {Array.from({ length: seatsPerRow }).map((_, index) => {
                  const seatNumber = index + 1;
                  const seatId = `${row}${seatNumber}`;
                  const isBooked = bookedSeats.includes(seatId);
                  const isSelected = selectedSeats.includes(seatId);

                  return (
                    <button
                      key={seatId}
                      onClick={() => handleSeatClick(seatId, isBooked)}
                      className={`relative flex items-center justify-center h-9 w-9 rounded-lg font-bold text-xs transition-all duration-200 transform hover:scale-105 ${getSeatColorClass(
                        seatId,
                        isBooked,
                        isSelected
                      )}`}
                      title={`Seat ${seatId} (${isBooked ? 'Booked' : isSelected ? 'Selected' : 'Available'})`}
                    >
                      <Armchair className="h-4 w-4" />
                      <span className="absolute bottom-[1px] text-[8px] font-black">{seatNumber}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend / Key */}
      <div className="flex flex-wrap items-center justify-center gap-6 mt-8 p-4 bg-zinc-900/60 rounded-2xl border border-white/5">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded bg-green-600 flex items-center justify-center"><Armchair className="h-3 w-3 text-white" /></div>
          <span className="text-xs text-zinc-400 font-medium">Available (Green)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded bg-zinc-500 flex items-center justify-center"><Armchair className="h-3 w-3 text-white" /></div>
          <span className="text-xs text-zinc-400 font-medium">Selected (Gray)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded bg-red-600 flex items-center justify-center"><Armchair className="h-3 w-3 text-white" /></div>
          <span className="text-xs text-zinc-400 font-medium">Booked (Red)</span>
        </div>
      </div>
    </div>
  );
};

export default SeatMap;
