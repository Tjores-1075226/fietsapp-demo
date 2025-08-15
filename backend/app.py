from flask import Flask, request, jsonify
from flask_cors import CORS
from controller.controller import controller
import os
from dotenv import load_dotenv
from functools import wraps
import time
from collections import defaultdict

# Laad environment variables
load_dotenv()

app = Flask(__name__)

# Simple in-memory rate limiting
request_counts = defaultdict(list)

def get_remote_address():
    """Get client IP address"""
    if request.headers.get('X-Forwarded-For'):
        return request.headers.get('X-Forwarded-For').split(',')[0]
    return request.remote_addr

def rate_limit(max_requests, window_seconds):
    """Simple rate limiting decorator"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Get client IP
            client_ip = get_remote_address()
            current_time = time.time()
            
            # Clean old requests
            request_counts[client_ip] = [
                req_time for req_time in request_counts[client_ip] 
                if current_time - req_time < window_seconds
            ]
            
            # Check if limit exceeded
            if len(request_counts[client_ip]) >= max_requests:
                return jsonify({
                    'error': f'Rate limit exceeded. Max {max_requests} requests per {window_seconds} seconds.'
                }), 429
            
            # Add current request
            request_counts[client_ip].append(current_time)
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator

# Veiligere CORS configuratie
allowed_origins = [
    "http://localhost:3000",  # Development
    "https://*.vercel.app",
    "https://fietsapp-eight.vercel.app",  # Alle Vercel subdomains
    "https://*.railway.app",  # Alle Railway subdomains
    "https://your-domain.com",  # Vervang met je echte domain
    "https://www.your-domain.com"  # Vervang met je echte domain
]

CORS(app, resources={
    r"/api/*": {
        "origins": allowed_origins,
        "methods": ["GET", "POST", "PUT", "OPTIONS"],
        "allow_headers": ["Content-Type", "X-Session-ID"]
    }
})

# Register blueprint with rate limiting
app.register_blueprint(controller)

# Apply rate limiting to specific routes after registration
@app.before_request
def apply_rate_limiting():
    """Apply rate limiting based on route"""
    if request.endpoint:
        if 'save_settings' in request.endpoint:
            # 10 requests per minute for settings POST
            client_ip = get_remote_address()
            current_time = time.time()
            
            request_counts[client_ip] = [
                req_time for req_time in request_counts[client_ip] 
                if current_time - req_time < 60
            ]
            
            if len(request_counts[client_ip]) >= 10:
                return jsonify({
                    'error': 'Rate limit exceeded. Max 10 requests per minute.'
                }), 429
            
            request_counts[client_ip].append(current_time)
            
        elif 'check_weather' in request.endpoint:
            # 10 requests per minute for weather check
            client_ip = get_remote_address()
            current_time = time.time()
            
            request_counts[client_ip] = [
                req_time for req_time in request_counts[client_ip] 
                if current_time - req_time < 60
            ]
            
            if len(request_counts[client_ip]) >= 10:
                return jsonify({
                    'error': 'Rate limit exceeded. Max 10 requests per minute.'
                }), 429
            
            request_counts[client_ip].append(current_time)

if __name__ == '__main__':
    # Gebruik environment variables voor configuratie
    debug_mode = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    port = int(os.environ.get('PORT', 5000))
    
    app.run(host='0.0.0.0', port=port, debug=debug_mode)