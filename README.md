# 🚴‍♂️ Fietsweer App - Slim Weeradvies voor Fietsers

Een intelligente web-applicatie die fietsers helpt te bepalen of het weer geschikt is om te fietsen. De app combineert verschillende weersfactoren zoals temperatuur, windsnelheid, regenkans en sneeuwkans om een duidelijk advies te geven voor de komende 3 dagen.


## ✨ Features

- 🌤️ **3-daagse weersverwachting** - Bekijk het weer voor de komende dagen
- 🚴‍♂️ **Slim fietsadvies** - Duidelijke indicatie of het goed fietsweer is
- ⚙️ **Persoonlijke voorkeuren** - Stel je eigen grenzen in voor:
  - 🌡️ Temperatuurbereik (min/max)
  - 💨 Maximale windsnelheid
  - 🌧️ Maximale regenkans
  - ❄️ Maximale sneeuwkans
  - 🕐 Tijdstip van weerpeiling
- 📍 **Locatie-specifiek** - Weer voor jouw stad
- 💾 **Persistente instellingen** - Je voorkeuren worden onthouden
- 📱 **Responsive design** - Werkt op desktop, tablet en mobiel
- 🎨 **Moderne UI** - Mooie interface met Tailwind CSS

## 🛡️ Veiligheidsfeatures

- ✅ Input validatie en sanitization
- ✅ CORS beveiliging
- ✅ Rate limiting (API call beperking)
- ✅ Environment variables voor API keys
- ✅ SQL injection bescherming
- ✅ XSS bescherming

## 🏗️ Technische Stack

### Backend
- **Python Flask** - REST API server
- **SQLite** - Database voor gebruikersinstellingen
- **OpenWeatherMap API** - Weerdata
- **Flask-CORS** - Cross-origin request handling
- **Python-dotenv** - Environment variable management

### Frontend
- **React.js** - Moderne UI framework
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Moderne iconen
- **React Router** - Client-side routing

## 🚀 Quick Start

### Vereisten
- Python 3.9+
- Node.js 16+
- OpenWeatherMap API key (gratis op [openweathermap.org](https://openweathermap.org/api))

### Stap 1: Repository clonen
```bash
git clone https://github.com/your-username/fietsweer-app.git
cd fietsweer-app
```

### Stap 2: Environment configuratie
```bash
# Backend environment
cd backend
cp env.example .env
# Vul je OpenWeather API key in het .env bestand
```

### Stap 3: Dependencies installeren
```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # Op Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

### Stap 4: Applicatie starten
```bash
# Terug naar root directory
cd ..
./start.sh
```

De applicatie is nu beschikbaar op:
- 🌐 **Frontend**: http://localhost:3000
- 🔧 **Backend API**: http://localhost:5000

## 📖 Gebruik

1. **Instellingen configureren**
   - Ga naar de instellingen pagina
   - Vul je stad in
   - Stel je voorkeuren in voor weercondities
   - Kies uit vooraf ingestelde profielen ("Van Suiker" of "Bikkel")

2. **Weer bekijken**
   - Ga naar de hoofdpagina
   - Bekijk de 3-daagse voorspelling
   - Groene fiets = goed fietsweer
   - Rode X = niet geschikt om te fietsen

## 🐳 Docker Deployment

Voor productie deployment:

```bash
# Build en start met Docker Compose
docker-compose up --build

# Of alleen backend
docker-compose up backend
```

## 🌐 Live Demo

[\[Demo link\]](https://fietsapp-eight.vercel.app)


## 🔧 API Endpoints

### `POST /api/settings`
Sla gebruikersinstellingen op
```json
{
  "city": "Amsterdam",
  "time": "08:00",
  "maxWindSpeed": 3.0,
  "maxRainChance": 25,
  "minTemp": 5,
  "maxTemp": 30,
  "maxSnowChance": 10
}
```

### `GET /api/settings`
Haal opgeslagen instellingen op

### `GET /api/weather/check`
Controleer weer voor opgeslagen instellingen

## 🛡️ Veiligheidsmaatregelen

- **Rate Limiting**: Maximaal 10 API calls per minuut per gebruiker
- **Input Validatie**: Alle gebruikersinvoer wordt gevalideerd
- **CORS**: Beperkt tot specifieke domains
- **Environment Variables**: Gevoelige data buiten code
- **SQL Injection**: Prepared statements gebruikt


### Aanbevolen hosting:
- **Frontend**: Vercel (gratis)
- **Backend**: Railway of Render (gratis tier)



## 🙏 Dankbetuigingen

- [OpenWeatherMap](https://openweathermap.org/) voor weerdata
- [Tailwind CSS](https://tailwindcss.com/) voor styling
- [Lucide](https://lucide.dev/) voor iconen
- [React](https://reactjs.org/) voor het frontend framework

## 📞 Contact

Tjores - Info@tjores.nl


