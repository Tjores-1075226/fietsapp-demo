export interface WeatherForecast {
  date: string;
  suitable: boolean;
  weather: {
    temperature: number;
    wind_speed: number;
    rain_chance: number;
    description: string;
  };
}

export interface WeatherData {
  city: string;
  forecasts: WeatherForecast[];
}

export interface FormData {
  time: string;
  maxWindSpeed: string;
  maxRainChance: string;
  minTemp: string;
  maxTemp: string;
  maxSnowChance: string;
  city: string;
} 