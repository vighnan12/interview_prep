"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Send, ArrowLeft, MessageSquare } from "lucide-react";
import Link from "next/link";
import { AudioVisualizer } from "@/components/AudioVisualizer";
import { cn } from "@/lib/utils";

interface Message {
    role: "user" | "assistant";
    content: string;
}

function CoachContent() {
    const router = useRouter();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [interimTranscript, setInterimTranscript] = useState("");
    const [debugLogs, setDebugLogs] = useState<string[]>([]);

    const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
    const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
    const shouldBeRecording = useRef(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);

    const addLog = (message: string) => {
        setDebugLogs(prev => [`[${new Date().toLocaleTimeString()}] ${message}`, ...prev].slice(0, 50));
        console.log(message);
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initial greeting
    useEffect(() => {
        if (messages.length === 0) {
            const greeting = "Hello! I'm your Interview Coach. I can help you prepare for interviews, answer questions about common scenarios, or give you tips on how to improve. What's on your mind?";
            setMessages([{ role: "assistant", content: greeting }]);
            speak(greeting);
        }
    }, []);

    const speak = (text: string) => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const userMessage: Message = { role: "user", content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: [...messages, userMessage], role: "coach" }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to fetch response");
            }

            const data = await response.json();
            const assistantMessage: Message = { role: "assistant", content: data.response };

            setMessages((prev) => [...prev, assistantMessage]);
            speak(data.response);
        } catch (error) {
            console.error("Error:", error);
            const errorMessage = error instanceof Error ? error.message : "An error occurred";
            setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${errorMessage}. Please check your API key and try again.` }]);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const startRecording = async () => {
        try {
            shouldBeRecording.current = true;

            // 1. Get User Media for Visualization
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setAudioStream(stream);

            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const source = audioContext.createMediaStreamSource(stream);
            const newAnalyser = audioContext.createAnalyser();
            newAnalyser.fftSize = 32;
            source.connect(newAnalyser);
            setAnalyser(newAnalyser);

            // 2. Start Speech Recognition
            if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
                // @ts-ignore
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                const recognition = new SpeechRecognition();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = "en-US";

                recognition.onstart = () => {
                    addLog("Speech recognition started");
                    setIsRecording(true);
                    setInterimTranscript("");
                };

                recognition.onend = () => {
                    addLog("Speech recognition ended");
                    if (shouldBeRecording.current) {
                        addLog("Auto-restarting speech recognition...");
                        recognition.start();
                    } else {
                        setIsRecording(false);
                        setInterimTranscript("");
                    }
                };

                recognition.onerror = (event: any) => {
                    addLog(`Speech recognition error: ${event.error}`);
                    if (event.error === 'no-speech') {
                        // Do nothing
                    } else {
                        setIsRecording(false);
                        shouldBeRecording.current = false;
                    }
                };

                recognition.onresult = (event: any) => {
                    let finalTranscript = "";
                    let currentInterim = "";

                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            finalTranscript += event.results[i][0].transcript;
                            addLog(`Final result: "${event.results[i][0].transcript}"`);
                        } else {
                            currentInterim += event.results[i][0].transcript;
                        }
                    }

                    if (finalTranscript) {
                        setInput((prev) => prev + (prev ? " " : "") + finalTranscript);
                    }
                    setInterimTranscript(currentInterim);
                };

                recognitionRef.current = recognition;
                recognition.start();
                addLog("Speech recognition initialized");
            } else {
                addLog("Speech recognition not supported");
                alert("Speech recognition is not supported in this browser.");
            }
        } catch (err) {
            addLog(`Error accessing microphone: ${err}`);
            console.error("Error accessing microphone:", err);
            alert("Could not access microphone. Please check permissions.");
            shouldBeRecording.current = false;
        }
    };

    const stopRecording = () => {
        shouldBeRecording.current = false;
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }

        if (audioStream) {
            audioStream.getTracks().forEach(track => track.stop());
            setAudioStream(null);
        }
        if (analyser) {
            analyser.disconnect();
            setAnalyser(null);
        }

        setIsRecording(false);
        setInterimTranscript("");
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="font-semibold text-gray-900">Interview Coach</h1>
                        <p className="text-xs text-gray-500">Ask me anything about interviewing</p>
                    </div>
                </div>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={cn(
                            "flex w-full",
                            msg.role === "user" ? "justify-end" : "justify-start"
                        )}
                    >
                        <div
                            className={cn(
                                "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
                                msg.role === "user"
                                    ? "bg-blue-600 text-white rounded-br-none"
                                    : "bg-white text-gray-800 border border-gray-100 rounded-bl-none"
                            )}
                        >
                            {msg.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                            <div className="flex gap-1">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-white border-t p-4">
                <div className="max-w-3xl mx-auto flex flex-col gap-4">
                    <div className="flex items-center justify-center">
                        <AudioVisualizer isSpeaking={isSpeaking || isRecording} analyser={analyser} className={cn("opacity-0 transition-opacity", (isSpeaking || isRecording) && "opacity-100")} />
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleRecording}
                            className={cn(
                                "p-3 rounded-full transition-all duration-200",
                                isRecording
                                    ? "bg-red-100 text-red-600 animate-pulse ring-2 ring-red-200"
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            )}
                        >
                            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        </button>

                        <div className="relative w-full">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                                placeholder="Ask your coach anything..."
                                className="w-full bg-gray-100 text-gray-900 border-0 rounded-full px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                            />
                            {interimTranscript && (
                                <div className="absolute inset-0 pointer-events-none flex items-center px-4 text-gray-400 overflow-hidden whitespace-nowrap">
                                    <span className="invisible">{input}</span>
                                    <span>{interimTranscript}</span>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleSendMessage}
                            disabled={!input.trim() || isLoading}
                            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Debug Log */}
            <div className="bg-black text-green-400 p-4 text-xs h-32 overflow-y-auto font-mono opacity-80 border-t border-gray-800">
                <div className="font-bold mb-1">Debug Log:</div>
                {debugLogs.map((log, i) => (
                    <div key={i}>{log}</div>
                ))}
            </div>
        </div>
    );
}

export default function CoachPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <CoachContent />
        </Suspense>
    );
}
