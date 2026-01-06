import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Home, X, Loader2 } from 'lucide-react';
import { getDailySummaries, getDateCount } from '../services/applicationService';

// Temporary user ID - replace with auth later
const USER_ID = 'demo-user';

function CalendarView() {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedDateCount, setSelectedDateCount] = useState(0);
  const [dailyCounts, setDailyCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);

  // Fetch daily summaries when month changes
  useEffect(() => {
    loadMonthData();
  }, [currentMonth]);

  const loadMonthData = async () => {
    try {
      setLoading(true);
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(currentMonth);
      
      const summaries = await getDailySummaries(USER_ID, monthStart, monthEnd);
      
      const countsMap = {};
      summaries.forEach((summary) => {
        countsMap[summary.date] = summary.count;
      });
      
      setDailyCounts(countsMap);
    } catch (error) {
      console.error('Error loading month data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateClick = async (date) => {
    setSelectedDate(date);
    setModalLoading(true);
    
    try {
      const count = await getDateCount(USER_ID, date);
      setSelectedDateCount(count);
    } catch (error) {
      console.error('Error loading date count:', error);
      setSelectedDateCount(0);
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedDate(null);
    setSelectedDateCount(0);
  };

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
  };

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-4 py-3">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30 text-white hover:bg-white/30 transition-all"
        >
          <Home size={20} />
          <span className="font-medium">Counter</span>
        </button>

        <div className="flex items-center gap-4">
          <button
            onClick={prevMonth}
            className="p-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 transition-all"
          >
            <ChevronLeft size={24} />
          </button>
          
          <h2 className="text-2xl font-bold text-white min-w-[220px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          
          <button
            onClick={nextMonth}
            className="p-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 transition-all"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <button
          onClick={goToToday}
          className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30 text-white font-medium hover:bg-white/30 transition-all"
        >
          Today
        </button>
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    return (
      <div className="grid grid-cols-7 gap-3 mb-2">
        {days.map((day) => (
          <div
            key={day}
            className="text-center text-white/80 font-semibold py-2 text-lg"
          >
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const dateKey = format(day, 'yyyy-MM-dd');
        const count = dailyCounts[dateKey] || 0;
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isSelected = selectedDate && isSameDay(day, selectedDate);
        const isTodayDate = isToday(day);

        days.push(
          <div
            key={dateKey}
            onClick={() => handleDateClick(currentDay)}
            className={`
              relative p-4 md:p-5 min-h-[90px] md:min-h-[100px] lg:min-h-[110px] rounded-xl cursor-pointer
              transition-all duration-200 ease-out
              ${isCurrentMonth 
                ? 'bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 hover:scale-[1.02]' 
                : 'bg-white/5 border border-white/10 text-white/40'
              }
              ${isSelected ? 'ring-2 ring-white shadow-lg scale-[1.02]' : ''}
              ${isTodayDate ? 'ring-2 ring-yellow-400 shadow-lg' : ''}
            `}
          >
            <span
              className={`
                text-xl md:text-2xl font-semibold
                ${isTodayDate ? 'text-yellow-300' : 'text-white'}
                ${!isCurrentMonth ? 'text-white/40' : ''}
              `}
            >
              {format(day, 'd')}
            </span>

            {count > 0 && isCurrentMonth && (
              <div className="absolute bottom-2 right-2">
                <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 text-sm font-bold text-white bg-gradient-to-r from-green-400 to-emerald-500 rounded-full shadow-lg">
                  {count}
                </span>
              </div>
            )}

            {isTodayDate && (
              <div className="absolute top-2 right-2">
                <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full inline-block animate-pulse"></span>
              </div>
            )}
          </div>
        );

        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toString()} className="grid grid-cols-7 gap-3">
          {days}
        </div>
      );
      days = [];
    }

    return <div className="flex flex-col gap-3">{rows}</div>;
  };

  const renderModal = () => {
    if (!selectedDate) return null;

    return (
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
        onClick={closeModal}
      >
        <div 
          className="bg-white/20 backdrop-blur-lg rounded-3xl p-8 border border-white/30 shadow-2xl max-w-sm w-full mx-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-white/70 text-sm">Applications on</p>
              <h3 className="text-2xl font-bold text-white">
                {format(selectedDate, 'MMMM d, yyyy')}
              </h3>
            </div>
            <button
              onClick={closeModal}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="bg-white/10 rounded-2xl p-6 text-center mb-6">
            {modalLoading ? (
              <Loader2 size={48} className="text-white animate-spin mx-auto" />
            ) : (
              <>
                <span className="text-6xl font-bold text-white">{selectedDateCount}</span>
                <p className="text-white/70 mt-2">
                  {selectedDateCount === 1 ? 'Application' : 'Applications'}
                </p>
              </>
            )}
          </div>

          <div className="text-center">
            {selectedDateCount === 0 && !modalLoading && (
              <p className="text-white/60">No applications submitted on this day</p>
            )}
            {selectedDateCount > 0 && !modalLoading && (
              <p className="text-white/80">
                {selectedDateCount >= 5 ? '🔥 Great job!' : 'Keep up the good work!'}
              </p>
            )}
          </div>

          {isToday(selectedDate) && (
            <button
              onClick={() => navigate('/')}
              className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl hover:opacity-90 transition-all"
            >
              Add More Applications
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4 md:p-6 flex flex-col overflow-hidden">
      <div className="w-full flex-1 flex flex-col">
        {/* Header with navigation */}
        {renderHeader()}

        {/* Calendar Card */}
        <div className="bg-white/15 backdrop-blur-lg rounded-3xl p-4 md:p-6 border border-white/20 shadow-2xl flex-1 flex flex-col">
          {loading ? (
            <div className="flex items-center justify-center flex-1">
              <Loader2 size={48} className="text-white animate-spin" />
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {renderDays()}
              <div className="flex-1">
                {renderCells()}
              </div>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-6 text-white/70 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
            <span>Today</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-gradient-to-r from-green-400 to-emerald-500 rounded-full">3</span>
            <span>Applications</span>
          </div>
        </div>

        {/* Monthly Stats */}
        <div className="mt-6 bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          <div className="flex justify-around text-center">
            <div>
              <p className="text-3xl font-bold text-white">
                {Object.values(dailyCounts).reduce((sum, count) => sum + count, 0)}
              </p>
              <p className="text-white/70 text-sm">This Month</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">
                {Object.keys(dailyCounts).filter(key => dailyCounts[key] > 0).length}
              </p>
              <p className="text-white/70 text-sm">Active Days</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">
                {Object.values(dailyCounts).length > 0 
                  ? Math.round(Object.values(dailyCounts).reduce((sum, count) => sum + count, 0) / Math.max(Object.keys(dailyCounts).filter(key => dailyCounts[key] > 0).length, 1))
                  : 0
                }
              </p>
              <p className="text-white/70 text-sm">Daily Avg</p>
            </div>
          </div>
        </div>
      </div>

      {/* Date Details Modal */}
      {renderModal()}
    </div>
  );
}

export default CalendarView;
