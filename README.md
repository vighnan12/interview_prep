# Interview Practice Partner

> **Master Your Next Interview with AI-Powered Practice**

An enterprise-grade interview preparation platform featuring AI-powered mock interviews, real-time voice interaction, and personalized coaching. Built with Next.js and powered by Google Gemini.

---

## ✨ Features

### 🎯 Role-Specific Mock Interviews
Practice for your target position with tailored interview scenarios:
- **Software Engineer** - Technical questions and system design
- **Sales Representative** - Pitch practice and objection handling
- **Retail Associate** - Customer service scenarios
- **General Interview** - Universal behavioral questions

### 🎤 Natural Voice Interaction
- **Speech Recognition** - Speak naturally using browser-based Web Speech API
- **Real-time Transcription** - See your words as you speak
- **AI Voice Responses** - Natural text-to-speech feedback
- **Audio Visualization** - Real-time microphone activity display

### 📄 Resume-Aware Interviews
- Upload or paste your resume before interviews
- AI tailors questions to your experience and background
- Context-aware follow-up questions

### 💬 Interview Coach Mode
- Ask general interview preparation questions
- Get expert advice on interview strategies
- Practice specific scenarios without a full mock interview

### 🎨 Professional UI/UX
- Enterprise-grade aesthetic with modern gradients
- Smooth animations and transitions
- Responsive design for all devices
- Accessibility-first approach

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ installed
- **Google Gemini API Key** ([Get one here](https://makersuite.google.com/app/apikey))
- Modern browser with microphone support

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd interview_prep
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Add your API key to `.env.local`:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   
   > **Note**: If you encounter PowerShell execution policy errors, use `npm.cmd run dev` instead.

5. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework with App Router |
| **TypeScript** | Type-safe development |
| **Tailwind CSS** | Utility-first styling |
| **Google Gemini** | AI conversational model |
| **Web Speech API** | Browser-native speech recognition/synthesis |
| **Web Audio API** | Real-time audio visualization |
| **Lucide React** | Modern icon library |

---

## 📖 Usage Guide

### Starting a Mock Interview

1. Click **"Start Mock Interview"** on the homepage
2. Select your target role
3. Paste your resume (optional but recommended)
4. Click **"Start Interview"** and allow microphone access
5. Answer questions by speaking or typing
6. Click **"End Interview"** when done

### Using Interview Coach

1. Click **"Ask Interview Coach"** on the homepage
2. Type or speak your questions
3. Get instant expert advice
4. Practice specific scenarios

### Tips for Best Experience

- Use a quiet environment for voice recognition
- Speak clearly and at a moderate pace
- Review interim transcripts before sending
- Provide detailed answers for better feedback

---

## 🎯 Architecture & Design Decisions

### Why Next.js App Router?
- Server-side rendering for better SEO
- API routes for secure backend operations
- Built-in optimization and performance

### Why Web Speech API?
- Zero latency for speech recognition
- No external API costs
- Privacy-friendly (local processing)
- Seamless browser integration

### Why Google Gemini?
- Fast inference times
- High-quality conversational abilities
- Cost-effective for AI interactions
- Supports long context windows

### State Management
- React hooks for local state
- LocalStorage for session persistence
- No complex state management needed for MVP

---

## 🔧 Development

### Project Structure

```
interview_prep/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── mock-interview/          # Role selection
│   ├── interview/               # Interview session
│   ├── coach/                   # Coach Q&A mode
│   └── api/
│       ├── chat/                # AI chat endpoint
│       └── parse-resume/        # Resume parser
├── components/
│   └── AudioVisualizer.tsx      # Audio visualization
└── app/globals.css              # Global styles
```

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Create production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | ✅ Yes |

---

## 🎨 UI Design Philosophy

The application follows enterprise-grade design principles:

- **Professional Color Palette** - Purple/indigo gradients for trustworthiness
- **Modern Typography** - Clean, readable font hierarchy
- **Depth & Shadows** - Multi-layer shadows for visual hierarchy
- **Micro-interactions** - Smooth hover and transition effects
- **Accessibility** - ARIA labels and keyboard navigation

---

## 🐛 Troubleshooting

### PowerShell Script Execution Error
```
Error: running scripts is disabled on this system
```
**Solution**: Use `npm.cmd run dev` instead of `npm run dev`

### Microphone Not Working
- Check browser permissions
- Ensure HTTPS or localhost
- Verify microphone is not used by another app

### Build Warnings
- `@napi-rs/canvas` warnings are expected and can be ignored
- Related to PDF parsing dependencies

---

## 📝 License

This project is built for educational and interview preparation purposes.

---

## 🙏 Acknowledgments

- **Google Gemini** for AI capabilities
- **Next.js Team** for the amazing framework
- **Tailwind CSS** for utility-first styling
- **Lucide** for beautiful icons

---

**Built with ❤️ for interview success**
