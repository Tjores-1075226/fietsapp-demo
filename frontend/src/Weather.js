import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bike, X, Settings, Cloud, Wind, Thermometer } from 'lucide-react';
import { API_ENDPOINTS } from './config';

const Weather = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkWeather = async () => {
      const sessionId = localStorage.getItem('sessionId');
      if (!sessionId) {
        navigate('/settings');
        return;
      }

      try {
        const response = await fetch(API_ENDPOINTS.WEATHER_CHECK, {
          headers: {
            'X-Session-ID': sessionId
          }
        });

        if (!response.ok) {
          throw new Error('Weer data kon niet worden opgehaald');
        }

        const data = await response.json();
        setWeatherData(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    checkWeather();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-pulse text-lg text-gray-600">Laden...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <p className="text-red-500 mb-4 font-medium">Fout: {error}</p>
          <button 
            onClick={() => navigate('/settings')}
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            <Settings className="w-5 h-5 mr-2" /> Ga naar instellingen
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Fietsweer in {weatherData.city}
          </h1>
          <button 
            onClick={() => navigate('/settings')}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            <Settings className="w-4 h-4 mr-2" /> Instellingen
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {weatherData.forecasts.map((forecast) => (
            <div 
              key={forecast.date}
              className={`bg-white shadow-lg rounded-xl p-6 transform transition-all duration-200 hover:scale-105 ${
                forecast.suitable ? 'border-l-4 border-green-500' : 'border-l-4 border-red-500'
              }`}
            >
              <div className="flex flex-col items-center">
                <p className="text-lg font-semibold text-gray-900 mb-4">
                  {new Date(forecast.date).toLocaleDateString('nl-NL', { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long' 
                  })}
                </p>
                <div className={forecast.suitable ? "text-green-500 mb-4" : "text-red-500 mb-4"}>
                  {forecast.suitable ? (
                    <Bike className="w-20 h-20" />
                  ) : (
                    <X className="w-20 h-20" />
                  )}
                </div>
                <p className={`text-lg font-medium mb-6 ${
                  forecast.suitable ? 'text-green-600' : 'text-red-600'
                }`}>
                  {forecast.suitable ? '👍 Goed fietsweer!' : '👎 Geen fietsweer'}
                </p>
              </div>

              <div className="space-y-4 text-sm text-gray-600">
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Thermometer className="w-4 h-4 mr-2 text-gray-500" />
                    <span>Temperatuur</span>
                  </div>
                  <span className="font-medium">{forecast.weather.temperature}°C</span>
                </div>
                
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Wind className="w-4 h-4 mr-2 text-gray-500" />
                    <span>Windsnelheid</span>
                  </div>
                  <span className="font-medium">{forecast.weather.wind_speed} m/s</span>
                </div>
                
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Cloud className="w-4 h-4 mr-2 text-gray-500" />
                    <span>Kans op regen</span>
                  </div>
                  <span className="font-medium">{forecast.weather.rain_chance}%</span>
                </div>
                
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <span>Weersomschrijving</span>
                  <span className="font-medium">{forecast.weather.description}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Weather;
