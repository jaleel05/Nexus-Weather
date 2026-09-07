# FE-07 — Nexus Weather

Generative UI capstone step: a server-side AI SDK tool that fetches live
weather and renders as a typed, stateful UI component instead of raw
text/JSON.

## Tool contract

**Name:** `getWeather`

**Input schema (Zod):**
\`\`\`ts
z.object({
  location: z.string().describe(
    'City name, optionally with country, e.g. "Karachi" or "Lahore, Pakistan"'
  ),
})
\`\`\`

**Return shape (success):**
\`\`\`ts
{
  location: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  weatherCode: number;
  isDay: boolean;
}
\`\`\`

**On failure:** throws an `Error` with a human-readable message. Surfaced
as the `output-error` tool-part state.

**Data source:** Open-Meteo, no API key required.