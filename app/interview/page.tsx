"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Mic, MicOff, Send, StopCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { AudioVisualizer } from "@/components/AudioVisualizer";
import { cn } from "@/lib/utils";

interface Message {
    role: "user" | "assistant";
    content: string;
}

import { Suspense } from "react";

function InterviewContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const role = searchParams.get("role") || "general";

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [interviewStep, setInterviewStep] = useState<"setup" | "interview">("setup");
    const [resumeText, setResumeText] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initial greeting
    useEffect(() => {
        if (interviewStep === "interview" && messages.length === 0) {
            const greeting = `Hello! I'm your AI interviewer for the ${role} position. I've reviewed your resume. Let's get started. Tell me a little about yourself.`;
            setMessages([{ role: "assistant", content: greeting }]);
            speak(greeting);
        }
    }, [role, interviewStep]);

    const speak = (text: string) => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleStartInterview = () => {
        setInterviewStep("interview");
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
                body: JSON.stringify({
                    messages: [...messages, userMessage],
                    role,
                    resumeText // Pass resume text to API
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to fetch response");
            }

            const data = await response.json();
            const assistantMessage: Message = { role: "assistant", content: data.response };

            // Update messages and save to localStorage
            setMessages((prev) => {
                const newMessages = [...prev, assistantMessage];
                localStorage.setItem("interview_messages", JSON.stringify(newMessages));
                return newMessages;
            });
            speak(data.response);
        } catch (error) {
            console.error("Error:", error);
            const errorMessage = error instanceof Error ? error.message : "An error occurred";
            setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${errorMessage}. Please check your API key and try again.` }]);
        } finally {
            setIsLoading(false);
        }
    };

    // ... (rest of the recording logic remains the same) ...
    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    // ... (SpeechRecognition logic) ...
    const [interimTranscript, setInterimTranscript] = useState("");
    const [debugLogs, setDebugLogs] = useState<string[]>([]);

    const addLog = (message: string) => {
        setDebugLogs(prev => [`[${new Date().toLocaleTimeString()}] ${message}`, ...prev].slice(0, 50));
        console.log(message);
    };

    const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
    const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
    const shouldBeRecording = useRef(false);

    const recognitionRef = useRef<any>(null);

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



    if (interviewStep === "setup") {
        return (
            <div className="flex flex-col h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 items-center justify-center p-4">
                <div className="max-w-2xl w-full bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-gray-100 p-10 space-y-8">
                    <div className="space-y-3 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-full border border-purple-100 mb-2">
                            <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="text-sm font-medium text-purple-700">Step 1 of 2</span>
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Resume Setup</h1>
                        <p className="text-gray-600 text-lg">Share your background so I can tailor the interview to your experience.</p>
                    </div>

                    <textarea
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste your resume here... (e.g., work experience, skills, education)"
                        className="w-full h-72 p-5 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none text-gray-700 placeholder-gray-400 transition-all"
                    />

                    <div className="flex justify-between items-center gap-4 pt-4">
                        <Link href="/mock-interview" className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-full font-medium transition-all border-2 border-transparent hover:border-gray-200">
                            ← Back
                        </Link>
                        <button
                            onClick={handleStartInterview}
                            className="px-10 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-xl hover:scale-105 transition-all shadow-lg"
                        >
                            Start Interview →
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 to-indigo-50">
            {/* Header */}
            <header className="bg-white/90 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href="/mock-interview" className="p-2 hover:bg-gray-100 rounded-full transition-all hover:shadow-sm">
                        <ArrowLeft className="w-5 h-5 text-gray-700" />
                    </Link>
                    <div>
                        <h1 className="font-bold text-gray-900 capitalize text-lg">{role} Interview</h1>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                            AI Practice Partner
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => router.push(`/feedback?role=${role}`)}
                    className="text-sm font-semibold text-red-600 hover:bg-red-50 px-4 py-2 rounded-full transition-all border-2 border-transparent hover:border-red-200"
                >
                    End Interview
                </button>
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
                                "max-w-[80%] rounded-2xl px-5 py-4 text-sm leading-relaxed",
                                msg.role === "user"
                                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none shadow-lg"
                                    : "bg-white text-gray-800 border-2 border-gray-100 rounded-bl-none shadow-md"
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
                                placeholder="Type your answer or speak..."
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

export default function InterviewPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <InterviewContent />
        </Suspense>
    );
}
