import { tool } from 'ai';
import { z } from 'zod';

export type WeatherOutput = {
    location: string;
    country: string;
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    condition: string;
    weatherCode: number;
    isDay: boolean;
};

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export const weatherTool = tool({
    description:
        'Get the current live weather (temperature, condition, humidity, wind) for a city. Call this whenever the user asks about weather, temperature, rain, or what to wear/carry for a specific place.',
    inputSchema: z.object({
        location: z
            .string()
            .describe('City name, optionally with country, e.g. "Karachi" or "Lahore, Pakistan"'),
    }),
    execute: async ({ location }): Promise<WeatherOutput> => {
        // 1. Turn the city name into coordinates
        const geoRes = await fetch(
            `${GEOCODE_URL}?name=${encodeURIComponent(location)}&count=1&language=en&format=json`,
        );
        const geoData = await geoRes.json();

        if (!geoData.results?.length) {
            throw new Error(`Couldn't find a place called "${location}". Try a bigger nearby city.`);
        }

        const place = geoData.results[0];

        // 2. Fetch the current reading for those coordinates
        const weatherRes = await fetch(
            `${FORECAST_URL}?latitude=${place.latitude}&longitude=${place.longitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day` +
            `&timezone=auto`,
        );

        if (!weatherRes.ok) {
            throw new Error('Weather service is unavailable right now. Try again in a bit.');
        }

        const weatherData = await weatherRes.json();
        const c = weatherData.current;

        return {
            location: place.name,
            country: place.country ?? '',
            temperature: Math.round(c.temperature_2m),
            feelsLike: Math.round(c.apparent_temperature),
            humidity: c.relative_humidity_2m,
            windSpeed: Math.round(c.wind_speed_10m),
            condition: describeWeatherCode(c.weather_code),
            weatherCode: c.weather_code,
            isDay: c.is_day === 1,
        };
    },
});

export function describeWeatherCode(code: number): string {
    const map: Record<number, string> = {
        0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
        45: 'Fog', 48: 'Depositing rime fog',
        51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
        56: 'Freezing drizzle', 57: 'Freezing drizzle',
        61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
        66: 'Freezing rain', 67: 'Freezing rain',
        71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow', 77: 'Snow grains',
        80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
        85: 'Slight snow showers', 86: 'Heavy snow showers',
        95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
    };
    return map[code] ?? 'Unknown';
}