import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { Text, View } from '../../components/Themed';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';

type PresetName = 'vanSuiker' | 'bikkel';

interface Preset {
  maxWindSpeed: number;
  maxRainChance: number;
  minTemp: number;
  maxTemp: number;
  maxSnowChance: number;
}

const presets: Record<PresetName, Preset> = {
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

const API_URL = 'http://10.0.2.2:5000';

export default function SettingsScreen() {
  const [formData, setFormData] = useState({
    time: '08:00',
    maxWindSpeed: '3.0',
    maxRainChance: '25',
    minTemp: '5',
    maxTemp: '30',
    maxSnowChance: '10',
    city: '',
  });
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const sessionId = await AsyncStorage.getItem('sessionId');
    if (!sessionId) return;

    try {
      const response = await fetch(`${API_URL}/api/settings`, {
        headers: {
          'X-Session-ID': sessionId
        }
      });
      
      if (response.ok) {
        const settings = await response.json();
        setFormData({
          time: settings.time,
          maxWindSpeed: settings.maxWindSpeed.toString(),
          maxRainChance: settings.maxRainChance.toString(),
          minTemp: settings.minTemp.toString(),
          maxTemp: settings.maxTemp.toString(),
          maxSnowChance: settings.maxSnowChance.toString(),
          city: settings.city,
        });
      }
    } catch (error) {
      console.error('Laden mislukt:', error);
    }
  };

  const applyPreset = (presetName: PresetName) => {
    const preset = presets[presetName];
    setFormData(prev => ({
      ...prev,
      maxWindSpeed: preset.maxWindSpeed.toString(),
      maxRainChance: preset.maxRainChance.toString(),
      minTemp: preset.minTemp.toString(),
      maxTemp: preset.maxTemp.toString(),
      maxSnowChance: preset.maxSnowChance.toString(),
    }));
  };

  const handleSubmit = async () => {
    try {
      setError(null);
      const sessionId = await AsyncStorage.getItem('sessionId');
      const response = await fetch(`${API_URL}/api/settings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId || ''
        },
        body: JSON.stringify({
          ...formData,
          maxWindSpeed: parseFloat(formData.maxWindSpeed),
          maxRainChance: parseInt(formData.maxRainChance),
          minTemp: parseInt(formData.minTemp),
          maxTemp: parseInt(formData.maxTemp),
          maxSnowChance: parseInt(formData.maxSnowChance),
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Er is iets misgegaan');
      }
      
      if (!sessionId && data.session_id) {
        await AsyncStorage.setItem('sessionId', data.session_id);
      }

      await new Promise(resolve => setTimeout(resolve, 100));
      router.replace('/(tabs)/');
    } catch (error) {
      console.error('Opslaan mislukt:', error);
      setError(error instanceof Error ? error.message : 'Opslaan mislukt');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Instellingen voor Fietsweer</Text>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.presetContainer}>
          <Pressable
            style={[styles.presetButton, styles.presetSuiker]}
            onPress={() => applyPreset('vanSuiker')}
          >
            <FontAwesome5 name="cookie" size={24} color="#ec4899" />
            <View style={styles.presetTextContainer}>
              <Text style={styles.presetTitle}>Van Suiker</Text>
              <Text style={styles.presetSubtitle}>Voor de voorzichtige fietser</Text>
            </View>
          </Pressable>

          <Pressable
            style={[styles.presetButton, styles.presetBikkel]}
            onPress={() => applyPreset('bikkel')}
          >
            <FontAwesome5 name="bicycle" size={24} color="#8b5cf6" />
            <View style={styles.presetTextContainer}>
              <Text style={styles.presetTitle}>Bikkel</Text>
              <Text style={styles.presetSubtitle}>Voor de doorgewinterde fietser</Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Stad</Text>
            <TextInput
              style={styles.input}
              value={formData.city}
              onChangeText={(text) => setFormData(prev => ({ ...prev, city: text }))}
              placeholder="Voer een stad in"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tijdstip van de weerpeiling</Text>
            <TextInput
              style={styles.input}
              value={formData.time}
              onChangeText={(text) => setFormData(prev => ({ ...prev, time: text }))}
              placeholder="08:00"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Maximale windsnelheid (m/s)</Text>
            <TextInput
              style={styles.input}
              value={formData.maxWindSpeed}
              onChangeText={(text) => setFormData(prev => ({ ...prev, maxWindSpeed: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Maximale regenkans (%)</Text>
            <TextInput
              style={styles.input}
              value={formData.maxRainChance}
              onChangeText={(text) => setFormData(prev => ({ ...prev, maxRainChance: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Minimale temperatuur (°C)</Text>
            <TextInput
              style={styles.input}
              value={formData.minTemp}
              onChangeText={(text) => setFormData(prev => ({ ...prev, minTemp: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Maximale temperatuur (°C)</Text>
            <TextInput
              style={styles.input}
              value={formData.maxTemp}
              onChangeText={(text) => setFormData(prev => ({ ...prev, maxTemp: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Maximale kans op sneeuw (%)</Text>
            <TextInput
              style={styles.input}
              value={formData.maxSnowChance}
              onChangeText={(text) => setFormData(prev => ({ ...prev, maxSnowChance: text }))}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Pressable style={styles.submitButton} onPress={handleSubmit}>
          <FontAwesome5 name="save" size={20} color="white" style={styles.submitIcon} />
          <Text style={styles.submitButtonText}>Instellingen Opslaan</Text>
        </Pressable>
      </View>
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
    textAlign: 'center',
    marginBottom: 24,
  },
  presetContainer: {
    marginBottom: 24,
  },
  presetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
  },
  presetSuiker: {
    borderColor: '#fbcfe8',
    backgroundColor: '#fdf2f8',
  },
  presetBikkel: {
    borderColor: '#ddd6fe',
    backgroundColor: '#f5f3ff',
  },
  presetTextContainer: {
    marginLeft: 12,
  },
  presetTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  presetSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  formContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#374151',
  },
  input: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
  },
  submitIcon: {
    marginRight: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    textAlign: 'center',
  },
}); 