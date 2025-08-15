from flask import Blueprint, request, jsonify
from model.model import get_db
import uuid
from datetime import datetime
import requests
import os
import re

controller = Blueprint('controller', __name__)

def validate_city(city):
    """Valideer stad naam"""
    if not city or len(city.strip()) < 2 or len(city) > 100:
        return False
    # Alleen letters, spaties, en enkele speciale karakters
    return bool(re.match(r'^[a-zA-Z\s\-\.\']+$', city.strip()))

def validate_time(time_str):
    """Valideer tijd formaat"""
    try:
        if not re.match(r'^([01]?[0-9]|2[0-3]):[0-5][0-9]$', time_str):
            return False
        return True
    except:
        return False

def validate_numeric_range(value, min_val, max_val, field_name):
    """Valideer numerieke waarden"""
    try:
        num_val = float(value)
        if min_val <= num_val <= max_val:
            return True, num_val
        return False, None
    except (ValueError, TypeError):
        return False, None

@controller.route('/api/health', methods=['GET'])
def health_check():
    """Eenvoudige healthcheck endpoint voor Railway"""
    try:
        # Test database verbinding
        db = get_db()
        cursor = db.cursor()
        cursor.execute('SELECT 1')
        cursor.fetchone()
        
        return jsonify({
            'status': 'healthy',
            'message': 'Fietsweer API is operationeel',
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'message': 'Database verbinding mislukt',
            'error': str(e)
        }), 500

@controller.route('/api/settings', methods=['POST'])
def save_settings():
    try:
        db = get_db()
        cursor = db.cursor()
        data = request.json
        
        if not data:
            return jsonify({'error': 'Geen data ontvangen'}), 400

        # Input validatie
        required_fields = ['city', 'time', 'maxWindSpeed', 'maxRainChance', 'minTemp', 'maxTemp', 'maxSnowChance']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Veld {field} is verplicht'}), 400

        # Valideer stad
        if not validate_city(data['city']):
            return jsonify({'error': 'Ongeldige stad naam'}), 400

        # Valideer tijd
        if not validate_time(data['time']):
            return jsonify({'error': 'Ongeldig tijd formaat (HH:MM)'}), 400

        # Valideer numerieke waarden
        validations = [
            ('maxWindSpeed', data['maxWindSpeed'], 0, 50),
            ('maxRainChance', data['maxRainChance'], 0, 100),
            ('minTemp', data['minTemp'], -50, 50),
            ('maxTemp', data['maxTemp'], -50, 50),
            ('maxSnowChance', data['maxSnowChance'], 0, 100)
        ]

        validated_data = {}
        for field, value, min_val, max_val in validations:
            is_valid, num_val = validate_numeric_range(value, min_val, max_val, field)
            if not is_valid:
                return jsonify({'error': f'Ongeldige waarde voor {field}'}), 400
            validated_data[field] = num_val

        # Controleer of min temp < max temp
        if validated_data['minTemp'] >= validated_data['maxTemp']:
            return jsonify({'error': 'Minimale temperatuur moet lager zijn dan maximale temperatuur'}), 400

        session_id = request.headers.get('X-Session-ID')
        if not session_id:
            session_id = str(uuid.uuid4())

        cursor.execute('SELECT id FROM users WHERE session_id = ?', (session_id,))
        existing_user = cursor.fetchone()
        
        current_time = datetime.utcnow().isoformat()
        
        if existing_user:
            cursor.execute('''
                UPDATE users 
                SET location = ?, weather_time = ?, max_wind_speed = ?, 
                    max_rain_chance = ?, min_temperature = ?, max_temperature = ?,
                    max_snow_chance = ?, updated_at = ?
                WHERE session_id = ?
            ''', (
                data['city'].strip(), data['time'], validated_data['maxWindSpeed'],
                validated_data['maxRainChance'], validated_data['minTemp'], validated_data['maxTemp'],
                validated_data['maxSnowChance'], current_time, session_id
            ))
        else:
            cursor.execute('''
                INSERT INTO users (
                    session_id, location, weather_time, max_wind_speed,
                    max_rain_chance, min_temperature, max_temperature,
                    max_snow_chance, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                session_id, data['city'].strip(), data['time'], validated_data['maxWindSpeed'],
                validated_data['maxRainChance'], validated_data['minTemp'], validated_data['maxTemp'],
                validated_data['maxSnowChance'], current_time, current_time
            ))
        
        db.commit()
        
        return jsonify({
            'message': 'Instellingen opgeslagen',
            'session_id': session_id
        }), 200

    except Exception as e:
        return jsonify({'error': 'Interne server fout'}), 500

@controller.route('/api/settings', methods=['GET'])
def get_settings():
    try:
        session_id = request.headers.get('X-Session-ID')
        if not session_id:
            return jsonify({'error': 'Geen sessie-ID gevonden'}), 400
            
        db = get_db()
        cursor = db.cursor()
        cursor.execute('''
            SELECT location, weather_time, max_wind_speed, max_rain_chance,
                   min_temperature, max_temperature, max_snow_chance
            FROM users WHERE session_id = ?
        ''', (session_id,))
        
        settings = cursor.fetchone()
        if settings:
            return jsonify({
                'city': settings[0],
                'time': settings[1],
                'maxWindSpeed': settings[2],
                'maxRainChance': settings[3],
                'minTemp': settings[4],
                'maxTemp': settings[5],
                'maxSnowChance': settings[6]
            })
        
        return jsonify({'error': 'Geen instellingen gevonden'}), 404

    except Exception as e:
        return jsonify({'error': 'Interne server fout'}), 500

@controller.route('/api/weather/check', methods=['GET'])
def check_weather():
    try:
        session_id = request.headers.get('X-Session-ID')
        if not session_id:
            return jsonify({'error': 'Geen sessie-ID gevonden'}), 400
        
        db = get_db()
        cursor = db.cursor()
        cursor.execute('''
            SELECT location, weather_time, max_wind_speed, max_rain_chance,
                   min_temperature, max_temperature, max_snow_chance
            FROM users WHERE session_id = ?
        ''', (session_id,))
        
        user_settings = cursor.fetchone()
        if not user_settings:
            return jsonify({'error': 'Geen instellingen gevonden'}), 404

        # Gebruik environment variable voor API key
        api_key = os.environ.get('OPENWEATHER_API_KEY')
        if not api_key:
            return jsonify({'error': 'API configuratie niet beschikbaar'}), 500

        # Valideer stad naam voordat we API aanroepen
        if not validate_city(user_settings[0]):
            return jsonify({'error': 'Ongeldige stad naam in instellingen'}), 400

        geocoding_url = f"http://api.openweathermap.org/geo/1.0/direct?q={user_settings[0]}&limit=1&appid={api_key}"
        geo_response = requests.get(geocoding_url, timeout=10)
        
        if not geo_response.ok or not geo_response.json():
            return jsonify({'error': 'Stad niet gevonden'}), 404

        location = geo_response.json()[0]
        lat, lon = location['lat'], location['lon']

        weather_url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&units=metric&appid={api_key}"
        weather_response = requests.get(weather_url, timeout=10)
        
        if not weather_response.ok:
            return jsonify({'error': 'Weer data niet beschikbaar'}), 503

        weather_data = weather_response.json()
        
        daily_forecasts = {}
        target_time = user_settings[1]
        
        for item in weather_data['list']:
            date = datetime.fromtimestamp(item['dt']).strftime('%Y-%m-%d')
            time = datetime.fromtimestamp(item['dt']).strftime('%H:%M')
            if date not in daily_forecasts or abs(int(time.replace(':', '')) - int(target_time.replace(':', ''))) < abs(int(daily_forecasts[date]['time'].replace(':', '')) - int(target_time.replace(':', ''))):
                daily_forecasts[date] = {
                    'time': time,
                    'temp': item['main']['temp'],
                    'wind_speed': item['wind']['speed'],
                    'rain_chance': item.get('pop', 0) * 100,
                    'snow': item.get('snow', {}).get('3h', 0),
                    'description': item['weather'][0]['description']
                }

        sorted_dates = sorted(daily_forecasts.keys())[:3]
        weather_results = []
        
        for date in sorted_dates:
            forecast = daily_forecasts[date]
            conditions = {
                'temperature_ok': user_settings[4] <= forecast['temp'] <= user_settings[5],
                'wind_ok': forecast['wind_speed'] <= user_settings[2],
                'rain_ok': forecast['rain_chance'] <= user_settings[3],
                'snow_ok': forecast['snow'] <= user_settings[6]
            }
            
            is_suitable = all(conditions.values())
            
            weather_results.append({
                'date': date,
                'suitable': is_suitable,
                'conditions': conditions,
                'weather': {
                    'temperature': forecast['temp'],
                    'wind_speed': forecast['wind_speed'],
                    'rain_chance': forecast['rain_chance'],
                    'description': forecast['description']
                }
            })

        return jsonify({
            'city': user_settings[0],
            'forecasts': weather_results
        })

    except requests.Timeout:
        return jsonify({'error': 'Timeout bij ophalen weer data'}), 504
    except requests.RequestException as e:
        return jsonify({'error': 'Fout bij ophalen weer data'}), 503
    except Exception as e:
        return jsonify({'error': 'Interne server fout'}), 500