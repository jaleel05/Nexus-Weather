import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { streamText, convertToModelMessages } from 'ai';
import { weatherTool } from '@/app/weather-tool';

export const maxDuration = 30;

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: Request) {
  const body = await req.json();
  console.log("API ROUTE RECEIVED BODY:", JSON.stringify(body));
  const { messages } = body;

  const result = await streamText({
    model: openrouter.chat('openrouter/free'),
    messages: await convertToModelMessages(messages),
    tools: {
      getWeather: weatherTool,
    },
  });

  return result.toUIMessageStreamResponse();
}
