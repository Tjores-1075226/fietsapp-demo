import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings as SettingsIcon, Bike, Cookie, Dumbbell } from 'lucide-react';
import { API_ENDPOINTS } from './config';

const Settings = () => {
  const [formData, setFormData] = useState({
    time: '08:00',
    maxWindSpeed: 3.0,
    maxRainChance: 25,
    minTemp: 5,
    maxTemp: 30,
    maxSnowChance: 10,
    city: '',
  });

  const navigate = useNavigate();

  const presets = {
    vanSuiker: {
      maxWindSpeed: 2.0,
      maxRainChance: 10,
      minTemp: 15,
      maxTemp: 25,
      maxSnowChance: 0,
    },
    bikkel: {
      maxWindSpeed: 8.0,
      maxRainChance: 70,
      minTemp: -5,
      maxTemp: 35,
      maxSnowChance: 40,
    }
  };

  const applyPreset = (presetName) => {
    setFormData(prev => ({
      ...prev,
      ...presets[presetName]
    }));
  };

  useEffect(() => {
    const loadSettings = async () => {
      const sessionId = localStorage.getItem('sessionId');
      if (!sessionId) return;

      try {
        const response = await fetch(API_ENDPOINTS.SETTINGS, {
          headers: {
            'X-Session-ID': sessionId
          }
        });
        
        if (response.ok) {
          const settings = await response.json();
          setFormData(settings);
        }
      } catch (error) {
        console.error('laden niet gelukt:', error);
      }
    };

    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await fetch(API_ENDPOINTS.SETTINGS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId || ''
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (!sessionId && data.session_id) {
        localStorage.setItem('sessionId', data.session_id);
      }

      navigate('/');
    } catch (error) {
      console.error('Fout met opslaan:', error);
      alert('Fout met opslaan');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg">
        <div className="flex items-center justify-center mb-8">
          <SettingsIcon className="w-8 h-8 text-indigo-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Instellingen voor Fietsweer</h1>
        </div>

        {/* Preset knoppen */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <button
            type="button"
            onClick={() => applyPreset('vanSuiker')}
            className="flex items-center justify-center space-x-3 p-4 border-2 border-pink-200 rounded-lg hover:bg-pink-50 transition-colors"
          >
            <Cookie className="w-6 h-6 text-pink-500" />
            <div className="text-left">
              <p className="font-semibold text-gray-900">Van Suiker</p>
              <p className="text-sm text-gray-500">Voor de voorzichtige fietser</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => applyPreset('bikkel')}
            className="flex items-center justify-center space-x-3 p-4 border-2 border-purple-200 rounded-lg hover:bg-purple-50 transition-colors"
          >
            <Dumbbell className="w-6 h-6 text-purple-500" />
            <div className="text-left">
              <p className="font-semibold text-gray-900">Bikkel</p>
              <p className="text-sm text-gray-500">Voor de doorgewinterde fietser</p>
            </div>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="mb-6">
              <label htmlFor="city" className="block text-sm font-medium text-gray-700">Stad</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="time" className="block text-sm font-medium text-gray-700">
                  Tijdstip van de weerpeiling
                </label>
                <input
                  type="time"
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="maxWindSpeed" className="block text-sm font-medium text-gray-700">
                  Maximale windsnelheid (m/s)
                </label>
                <input
                  type="number"
                  id="maxWindSpeed"
                  name="maxWindSpeed"
                  value={formData.maxWindSpeed}
                  onChange={handleChange}
                  step="0.1"
                  min="0"
                  className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="maxRainChance" className="block text-sm font-medium text-gray-700">
                  Maximale regenkans (%)
                </label>
                <input
                  type="number"
                  id="maxRainChance"
                  name="maxRainChance"
                  value={formData.maxRainChance}
                  onChange={handleChange}
                  step="1"
                  min="0"
                  max="100"
                  className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="maxSnowChance" className="block text-sm font-medium text-gray-700">
                  Maximale kans op sneeuw (%)
                </label>
                <input
                  type="number"
                  id="maxSnowChance"
                  name="maxSnowChance"
                  value={formData.maxSnowChance}
                  onChange={handleChange}
                  step="1"
                  min="0"
                  max="100"
                  className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="minTemp" className="block text-sm font-medium text-gray-700">
                  Minimale temperatuur (°C)
                </label>
                <input
                  type="number"
                  id="minTemp"
                  name="minTemp"
                  value={formData.minTemp}
                  onChange={handleChange}
                  step="1"
                  className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="maxTemp" className="block text-sm font-medium text-gray-700">
                  Maximale temperatuur (°C)
                </label>
                <input
                  type="number"
                  id="maxTemp"
                  name="maxTemp"
                  value={formData.maxTemp}
                  onChange={handleChange}
                  step="1"
                  className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <Bike className="w-5 h-5 mr-2" />
            Instellingen Opslaan
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
