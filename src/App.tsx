import React, { useState, useEffect } from 'react';
import { Search, MapPin, Wind, Droplets, Sun, Cloud, CloudRain, CloudLightning, Snowflake, Thermometer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getWeatherData, type WeatherData } from './services/weatherService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const WeatherIcon = ({ condition, className }: { condition: string; className?: string }) => {
  const cond = condition.toLowerCase();
  if (cond.includes('clear')) return <Sun className={cn("text-yellow-400", className)} />;
  if (cond.includes('cloud')) return <Cloud className={cn("text-gray-300", className)} />;
  if (cond.includes('rain')) return <CloudRain className={cn("text-blue-400", className)} />;
  if (cond.includes('storm')) return <CloudLightning className={cn("text-purple-400", className)} />;
  if (cond.includes('snow')) return <Snowflake className={cn("text-blue-100", className)} />;
  return <Cloud className={cn("text-gray-300", className)} />;
};

export default function App() {
  const [search, setSearch] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = async (location: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWeatherData(location);
      setWeather(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Default location
    fetchWeather('New York');
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      fetchWeather(search);
    }
  };

  const getBgClass = () => {
    if (!weather) return 'bg-night';
    const cond = weather.condition.toLowerCase();
    if (cond.includes('clear')) return 'bg-clear';
    if (cond.includes('cloud')) return 'bg-cloudy';
    if (cond.includes('rain')) return 'bg-rainy';
    return 'bg-night';
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Dynamic Background */}
      <div className={cn("atmosphere blur-[100px] opacity-60", getBgClass())} />

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header / Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center border border-white/30">
              <Cloud className="text-white" />
            </div>
            <h1 className="text-3xl font-display font-bold tracking-tight">SkyCast</h1>
          </div>

          <form onSubmit={handleSearch} className="relative w-full max-w-md">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city..."
              className="glass-input w-full pr-12"
            />
            <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors">
              <Search size={20} />
            </button>
          </form>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin" />
            <p className="text-white/60 font-medium">Consulting the clouds...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <p className="text-red-400 text-xl mb-4">{error}</p>
            <button onClick={() => fetchWeather('New York')} className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-all">
              Try Again
            </button>
          </div>
        ) : weather && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Main Weather Card */}
            <div className="lg:col-span-2 space-y-8">
              <div className="glass-card p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-white/60 mb-2">
                    <MapPin size={16} />
                    <span className="font-medium uppercase tracking-widest text-xs">{weather.location}</span>
                  </div>
                  <h2 className="text-8xl md:text-9xl font-display font-extrabold tracking-tighter mb-2">
                    {Math.round(weather.temperature)}°
                  </h2>
                  <p className="text-2xl text-white/80 font-medium capitalize">{weather.description}</p>
                  <p className="text-white/40 mt-1">{format(new Date(), 'EEEE, d MMMM')}</p>
                </div>
                
                <div className="relative z-10 animate-float">
                  <WeatherIcon condition={weather.condition} className="w-48 h-48 drop-shadow-2xl" />
                </div>

                {/* Decorative element */}
                <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard icon={<Thermometer size={20} />} label="Feels Like" value={`${Math.round(weather.feelsLike)}°`} />
                <MetricCard icon={<Droplets size={20} />} label="Humidity" value={`${weather.humidity}%`} />
                <MetricCard icon={<Wind size={20} />} label="Wind Speed" value={`${weather.windSpeed} km/h`} />
                <MetricCard icon={<Sun size={20} />} label="UV Index" value={weather.uvIndex.toString()} />
              </div>
            </div>

            {/* Forecast Sidebar */}
            <div className="glass-card p-8">
              <h3 className="text-xl font-display font-bold mb-6">5-Day Forecast</h3>
              <div className="space-y-6">
                {weather.forecast.map((day, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="flex flex-col">
                      <span className="font-medium text-white/80">{day.day}</span>
                      <span className="text-xs text-white/40 uppercase tracking-wider">{day.condition}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <WeatherIcon condition={day.condition} className="w-6 h-6" />
                      <span className="text-xl font-display font-bold w-12 text-right">{Math.round(day.temp)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <footer className="relative z-10 text-center py-8 text-white/20 text-xs uppercase tracking-[0.2em]">
        Powered by Gemini AI & Google Search • © {new Date().getFullYear()} SkyCast
      </footer>
    </div>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass-card p-6 flex flex-col items-center text-center gap-3 hover:bg-white/15 transition-all cursor-default">
      <div className="text-white/40">{icon}</div>
      <div>
        <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">{label}</p>
        <p className="text-xl font-display font-bold">{value}</p>
      </div>
    </div>
  );
}
