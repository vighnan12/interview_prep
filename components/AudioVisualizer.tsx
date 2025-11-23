"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

interface AudioVisualizerProps {
    isSpeaking: boolean;
    className?: string;
}

export function AudioVisualizer({ isSpeaking, analyser, className }: { isSpeaking: boolean; analyser?: AnalyserNode | null; className?: string }) {
    const visualizerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!analyser || !visualizerRef.current) return;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        const bars = visualizerRef.current.children;
        let animationId: number;

        const animate = () => {
            analyser.getByteFrequencyData(dataArray);

            // We have 5 bars, so we'll sample the frequency data at 5 points
            // We focus on the lower frequencies where voice usually is
            const step = Math.floor(bufferLength / 8);

            for (let i = 0; i < 5; i++) {
                const index = i * step;
                const value = dataArray[index];
                const height = Math.max(8, (value / 255) * 100); // Min 8px, Max 100%

                const bar = bars[i] as HTMLElement;
                if (bar) {
                    bar.style.height = `${height}%`;
                    bar.style.backgroundColor = value > 10 ? "rgb(59, 130, 246)" : "rgb(209, 213, 219)";
                }
            }

            animationId = requestAnimationFrame(animate);
        };

        animate();

        return () => cancelAnimationFrame(animationId);
    }, [analyser]);

    return (
        <div ref={visualizerRef} className={cn("flex items-center justify-center gap-1 h-12", className)}>
            {[...Array(5)].map((_, i) => (
                <div
                    key={i}
                    className={cn(
                        "w-2 bg-gray-300 rounded-full transition-all duration-75",
                        !analyser && isSpeaking && "animate-pulse bg-blue-500" // Fallback animation if no analyser
                    )}
                    style={{
                        height: !analyser && isSpeaking ? `${Math.random() * 100}%` : "8px",
                        animationDelay: `${i * 0.1}s`,
                    }}
                />
            ))}
        </div>
    );
}
