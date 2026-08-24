'use client';

import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect } from 'react';
import { MapPin, AlertTriangle } from 'lucide-react';

type WeatherOutput = {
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

type WeatherPart = {
    type: 'tool-getWeather';
    toolCallId: string;
    state: 'input-streaming' | 'input-available' | 'output-available' | 'output-error';
    input?: { location?: string };
    output?: WeatherOutput;
    errorText?: string;
};

function conditionAccent(code?: number, isDay = true) {
    if (code === undefined) return '#7a3e14';
    if (code === 0) return isDay ? '#7a3e14' : '#5c3a2e'; // clear day dark caramel / clear night deep umber
    if ([1, 2, 3].includes(code)) return '#a6957f'; // cloudy - warm taupe
    if ([45, 48].includes(code)) return '#b8afa0'; // fog - soft grey-beige
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return '#5b7a99'; // rain - muted denim (deliberate cool contrast)
    if ([71, 73, 75, 77, 85, 86].includes(code)) return '#c9b8a0'; // snow - pale warm ivory
    if ([95, 96, 99].includes(code)) return '#a6371f'; // storm - deep rust
    return '#8a7864';
}

// Count-up numeral — the "signature" motion moment
function TempReadout({ value }: { value: number }) {
    const count = useMotionValue(0);
    const rounded = useTransform(count, (v) => Math.round(v));
    useEffect(() => {
        const controls = animate(count, value, { duration: 0.7, ease: 'easeOut' });
        return () => controls.stop();
    }, [value]);
    return <motion.span>{rounded}</motion.span>;
}

export function WeatherToolCard({ part }: { part: WeatherPart }) {
    return (
        <AnimatePresence mode="wait">
            {part.state === 'input-streaming' && (
                <motion.div
                    key="input-streaming"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="wpanel"
                >
                    <div className="wpanel__row">
                        <span className="led led--pending" />
                        Preparing weather lookup{part.input?.location ? ` for "${part.input.location}"` : '…'}
                    </div>
                </motion.div>
            )}

            {part.state === 'input-available' && (
                <motion.div
                    key="input-available"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="wpanel"
                >
                    <div className="wpanel__row">
                        <span className="led led--pending" />
                        Reading live data for
                        <span className="wpanel__chip">{part.input?.location}</span>
                    </div>
                </motion.div>
            )}

            {part.state === 'output-available' && part.output && (
                <motion.div
                    key="output-available"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="wpanel wpanel--result"
                    style={{ ['--accent' as string]: conditionAccent(part.output.weatherCode, part.output.isDay) }}
                >
                    <div className="wpanel__row" style={{ paddingBottom: 0 }}>
                        <span className="led led--ok" />
                        Live reading
                    </div>
                    <div className="wpanel__header">
                        <div>
                            <div className="wpanel__place">
                                <MapPin size={13} />
                                {part.output.location}
                                {part.output.country ? `, ${part.output.country}` : ''}
                            </div>
                            <div className="wpanel__condition">{part.output.condition}</div>
                        </div>
                    </div>
                    <div className="wpanel__temp">
                        <TempReadout value={part.output.temperature} />
                        <span>°C</span>
                    </div>
                    <div className="wpanel__stats">
                        <div className="wpanel__stat">Feels like<b>{part.output.feelsLike}°</b></div>
                        <div className="wpanel__stat">Humidity<b>{part.output.humidity}%</b></div>
                        <div className="wpanel__stat">Wind<b>{part.output.windSpeed} km/h</b></div>
                    </div>
                </motion.div>
            )}

            {part.state === 'output-error' && (
                <motion.div
                    key="output-error"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="wpanel wpanel--error"
                >
                    <AlertTriangle size={16} color="#b5432a" />
                    <div>
                        <div className="title">Couldn&apos;t get the weather</div>
                        <div className="text">{part.errorText ?? 'Something went wrong.'}</div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
