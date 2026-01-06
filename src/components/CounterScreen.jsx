import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Plus, Minus, Calendar, Loader2 } from 'lucide-react';
import { addApplication, removeApplication, getTodayCount, getAllApplications } from '../services/applicationService';

// Temporary user ID - replace with auth later
const USER_ID = 'demo-user';

function CounterScreen() {
  const navigate = useNavigate();
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [todayApplications, setTodayApplications] = useState([]);

  const today = new Date();
  const formattedDate = format(today, 'EEEE, MMMM d, yyyy');
  const dateKey = format(today, 'yyyy-MM-dd');

  // Load today's count on mount
  useEffect(() => {
    loadTodayData();
  }, []);

  const loadTodayData = async () => {
    try {
      setLoading(true);
      const todayCount = await getTodayCount(USER_ID);
      const allApps = await getAllApplications(USER_ID);
      const todayApps = allApps.filter(app => app.dateApplied === dateKey);
      setCount(todayCount);
      setTodayApplications(todayApps);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleIncrement = async () => {
    if (updating) return;
    
    try {
      setUpdating(true);
      await addApplication(USER_ID, {
        company: `Application #${count + 1}`,
        position: 'Position',
        status: 'applied',
        notes: '',
      });
      setCount(prev => prev + 1);
      await loadTodayData();
    } catch (error) {
      console.error('Error adding application:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleDecrement = async () => {
    if (updating || count <= 0 || todayApplications.length === 0) return;
    
    try {
      setUpdating(true);
      const lastApp = todayApplications[0];
      await removeApplication(USER_ID, lastApp.id, dateKey);
      setCount(prev => Math.max(0, prev - 1));
      await loadTodayData();
    } catch (error) {
      console.error('Error removing application:', error);
    } finally {
      setUpdating(false);
    }
  };

  const navigateToCalendar = () => {
    navigate('/calendar');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex flex-col items-center justify-center p-6">
      {/* Date Header */}
      <div className="text-white text-center mb-8">
        <p className="text-xl md:text-2xl opacity-80">Today</p>
        <h2 className="text-3xl md:text-4xl font-semibold">{formattedDate}</h2>
      </div>

      {/* Main Counter Card */}
      <div className="bg-white/20 backdrop-blur-lg rounded-3xl p-8 md:p-12 shadow-2xl border border-white/30 mb-8">
        <div className="flex items-center gap-6 md:gap-12">
          {/* Minus Button */}
          <button
            onClick={handleDecrement}
            disabled={updating || count <= 0}
            className={`
              w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center
              bg-white/30 backdrop-blur-sm border border-white/40
              text-white text-3xl font-light
              transition-all duration-300 ease-out
              hover:scale-110 hover:bg-white/40 hover:shadow-lg
              active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
            `}
          >
            <Minus size={28} strokeWidth={2.5} className="md:w-8 md:h-8" />
          </button>

          {/* Counter Display */}
          <div className="w-40 h-40 md:w-56 md:h-56 rounded-full bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center shadow-xl">
            {loading ? (
              <Loader2 size={48} className="text-white animate-spin md:w-16 md:h-16" />
            ) : (
              <span className="text-7xl md:text-9xl font-bold text-white drop-shadow-lg">
                {count}
              </span>
            )}
          </div>

          {/* Plus Button */}
          <button
            onClick={handleIncrement}
            disabled={updating}
            className={`
              w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center
              bg-white/30 backdrop-blur-sm border border-white/40
              text-white text-3xl font-light
              transition-all duration-300 ease-out
              hover:scale-110 hover:bg-white/40 hover:shadow-lg
              active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            {updating ? (
              <Loader2 size={24} className="animate-spin" />
            ) : (
              <Plus size={28} strokeWidth={2.5} className="md:w-8 md:h-8" />
            )}
          </button>
        </div>

        {/* Label */}
        <p className="text-center text-white/80 mt-6 text-lg md:text-xl">
          Applications Today
        </p>
      </div>

      {/* Quick Stats */}
      <div className="bg-white/15 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20 mb-8">
        <p className="text-white/90 text-center">
          {count === 0 && "Start tracking your applications!"}
          {count === 1 && "Great start! Keep going!"}
          {count >= 2 && count < 5 && "You're on a roll!"}
          {count >= 5 && count < 10 && "Amazing progress today!"}
          {count >= 10 && "🔥 You're crushing it!"}
        </p>
      </div>

      {/* Calendar Navigation Button */}
      <button
        onClick={navigateToCalendar}
        className="
          flex items-center gap-3 px-6 py-3
          bg-white/20 backdrop-blur-sm rounded-full
          border border-white/30 text-white
          transition-all duration-300
          hover:bg-white/30 hover:scale-105 hover:shadow-lg
          active:scale-95
        "
      >
        <Calendar size={20} />
        <span className="font-medium">View Calendar</span>
      </button>

      {/* Footer */}
      <div className="absolute bottom-6 text-white/60 text-sm">
        Job Application Tracker
      </div>
    </div>
  );
}

export default CounterScreen;
