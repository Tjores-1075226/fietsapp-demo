import React, { useState, useCallback } from 'react';
import { StyleSheet, ScrollView, ActivityIndicator, Pressable } from 'react-native';
import { Text, View } from '../../components/Themed';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

interface Weather {
  temperature: number;
  wind_speed: number;
  rain_chance: number;
  description: string;
}

interface Forecast {
  date: string;
  suitable: boolean;
  weather: Weather;
}

interface WeatherData {
  city: string;
  forecasts: Forecast[];
}

const API_URL = 'http://10.0.2.2:5000';

export default function WeatherScreen() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const checkWeather = useCallback(async () => {
    const sessionId = await AsyncStorage.getItem('sessionId');
    if (!sessionId) {
      router.replace('/settings');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const response = await fetch(`${API_URL}/api/weather/check`, {
        headers: {
          'X-Session-ID': sessionId
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Weer data kon niet worden opgehaald');
      }

      const data = await response.json();
      setWeatherData(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Er is een fout opgetreden');
      if (error instanceof Error && error.message.includes('Stad niet gevonden')) {
        router.replace('/settings');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      checkWeather();
    }, [checkWeather])
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Fout: {error}</Text>
        <Pressable
          onPress={() => router.push('/settings')}
          style={styles.button}>
          <Text style={styles.buttonText}>Ga naar instellingen</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {weatherData && (
        <View style={styles.content}>
          <Text style={styles.title}>Fietsweer in {weatherData.city}</Text>
          
          {weatherData.forecasts.map((forecast) => (
            <View 
              key={forecast.date}
              style={[
                styles.forecastCard,
                { borderLeftColor: forecast.suitable ? '#22c55e' : '#ef4444' }
              ]}
            >
              <Text style={styles.dateText}>
                {new Date(forecast.date).toLocaleDateString('nl-NL', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'long' 
                })}
              </Text>
              
              <FontAwesome5 
                name={forecast.suitable ? "bicycle" : "times-circle"} 
                size={48} 
                color={forecast.suitable ? "#22c55e" : "#ef4444"}
                style={styles.icon}
              />
              
              <Text style={[
                styles.suitableText,
                { color: forecast.suitable ? '#22c55e' : '#ef4444' }
              ]}>
                {forecast.suitable ? '👍 Goed fietsweer!' : '👎 Geen fietsweer'}
              </Text>

              <View style={styles.weatherDetails}>
                <View style={styles.weatherRow}>
                  <FontAwesome5 name="thermometer-half" size={16} color="#666" />
                  <Text style={styles.weatherText}>
                    Temperatuur: {forecast.weather.temperature}°C
                  </Text>
                </View>

                <View style={styles.weatherRow}>
                  <FontAwesome5 name="wind" size={16} color="#666" />
                  <Text style={styles.weatherText}>
                    Wind: {forecast.weather.wind_speed} m/s
                  </Text>
                </View>

                <View style={styles.weatherRow}>
                  <FontAwesome5 name="cloud" size={16} color="#666" />
                  <Text style={styles.weatherText}>
                    Regen: {forecast.weather.rain_chance}%
                  </Text>
                </View>

                <Text style={styles.descriptionText}>
                  {forecast.weather.description}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  forecastCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  icon: {
    alignSelf: 'center',
    marginVertical: 12,
  },
  suitableText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  weatherDetails: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
  },
  weatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  weatherText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#374151',
  },
  descriptionText: {
    fontSize: 16,
    color: '#374151',
    marginTop: 8,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
});
