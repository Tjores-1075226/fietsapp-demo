FROM python:3.9-slim

# Installeer system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Maak een niet-root gebruiker
RUN useradd --create-home --shell /bin/bash app

WORKDIR /app

# Kopieer requirements eerst voor betere caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Kopieer applicatie code
COPY . .

# Maak database directory en geef rechten aan app gebruiker
RUN mkdir -p database && chown -R app:app /app

# Wissel naar app gebruiker
USER app

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

# Start applicatie
CMD ["python", "app.py"] 