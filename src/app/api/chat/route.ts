import {
    convertToModelMessages,
    createUIMessageStreamResponse,
    streamText,
    toUIMessageStream,
    UIMessage,
} from 'ai';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { weatherTool } from '@/app/weather-tool';

export const maxDuration = 30;

const openrouter = createOpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY,
});

function errorHandler(error: unknown) {
    if (error == null) return 'Something went wrong.';
    if (typeof error === 'string') return error;
    if (error instanceof Error) return error.message;
    return 'Something went wrong.';
}

export async function POST(req: Request) {
    const { messages }: { messages: UIMessage[] } = await req.json();

    const result = streamText({
        model: openrouter('openai/gpt-4o-mini'), // FE-06 mein jo model use kiya tha, wahi laga sakte ho
        system:
            'You are Nexus Weather Assistant. Whenever the user asks about weather, temperature, rain, or what to wear/carry for a place, call the getWeather tool with a clean city name. Keep replies short and natural.',
        messages: await convertToModelMessages(messages),
        tools: {
            getWeather: weatherTool,
        },
    });

    return createUIMessageStreamResponse({
        stream: toUIMessageStream({ stream: result.stream, onError: errorHandler }),
    });
}