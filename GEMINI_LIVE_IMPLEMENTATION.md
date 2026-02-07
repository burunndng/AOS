# Gemini Live API Implementation

## Summary

Replaced simple TTS audio playback with **bidirectional live voice chat** using Gemini Live API for practice guidance.

## Changes Made

### 1. ✅ Service Layer (`services/geminiLiveService.ts`)
**Already existed** - WebSocket-based Gemini Live API client with:
- Model: `gemini-2.5-flash-native-audio-preview-12-2025`
- Bidirectional audio streaming (16kHz input, 24kHz output)
- Real-time conversation support
- Reconnection logic
- Audio queue management

### 2. ✅ Voice Chat Modal (`components/shared/VoiceChatModal.tsx`)
**NEW** - Full-featured voice conversation interface:
- Microphone access and real-time audio streaming
- Visual feedback (audio level indicator, speaking animations)
- Text transcript of conversation (user + AI)
- Start/stop conversation controls
- Responsive design with mobile-first approach
- WebAudio API integration for audio playback

### 3. ✅ Updated PracticeAIButton (`components/shared/PracticeAIButton.tsx`)
**SIMPLIFIED** - Changed from TTS playback to voice session launcher:
- Button now opens VoiceChatModal instead of playing pre-recorded audio
- Changed icon from SynapseNetworkIcon to ResonatorIcon (voice metaphor)
- Changed button text from "Practice with AI" to "Voice Session"
- Removed all audio generation/playback code (now in modal)

### 4. ✅ Conversational System Instructions (`constants.ts`)
**CONVERTED** - All 8 aiPrompt entries changed from TTS scripts to conversational guides:

| Practice | Old (TTS Script) | New (Conversational Guide) |
|----------|------------------|----------------------------|
| Physiological Sigh | Scripted breath counts | Interactive breath guidance with questions |
| Coherent Breathing | Pre-recorded pacing | Real-time rhythm coaching with feedback |
| Somatic Awareness | Monologue body scan | Interactive body exploration with inquiry |
| Meditation | Scripted meditation | Responsive meditation coaching |
| Gratitude | Pre-written prompts | Conversational gratitude discovery |
| Loving-Kindness | Fixed metta script | Adaptive compassion practice |
| 3-2-1 Shadow Work | Monologue instructions | Interactive shadow integration dialogue |
| Self-Compassion | Pre-recorded phrases | Real-time self-compassion support |

**Key Conversion Pattern:**
- From: "Welcome to... Let's begin... Now do this..."
- To: "You are a [role] guiding someone... Ask open-ended questions... Listen and adapt..."

### 5. ✅ Dependencies
**No new dependencies needed** - Uses existing browser APIs:
- WebSocket (native)
- MediaDevices API (microphone access)
- Web Audio API (audio processing)
- AudioContext (playback)

## Technical Architecture

```
User speaks → Microphone → ScriptProcessorNode → Float32 to Int16 PCM
                                                          ↓
                                                   GeminiLiveClient
                                                          ↓
                                              WebSocket → Gemini API
                                                          ↓
AI responds ← AudioContext playback ← base64 decode ← Audio chunks
                                                          ↓
                                                   Text transcript
```

## Audio Configuration

- **Input:** 16-bit PCM, 16kHz, mono (microphone)
- **Output:** 24kHz, mono (AI voice)
- **Voice:** Kore (calm, therapeutic)
- **Processing:** 4096 sample buffer chunks

## Environment Variables

Already documented in `.env.example`:
- `VITE_GEMINI_API_KEY` - Required for Gemini Live API access

## User Experience Flow

1. User clicks "Voice Session" button on practice card
2. Modal opens, connects to Gemini Live API
3. System instruction (conversational guide) sent to AI
4. User taps microphone button to start speaking
5. Real-time audio streaming to Gemini
6. AI responds with voice + text transcript
7. Conversation continues bidirectionally
8. User can stop recording or close modal anytime

## Benefits Over TTS

| TTS (Old) | Live API (New) |
|-----------|----------------|
| One-way monologue | Two-way conversation |
| Pre-scripted content | Adaptive responses |
| No feedback loop | Real-time guidance |
| Fixed duration | User-paced |
| Playback only | Interactive coaching |

## Testing Checklist

- [x] Build passes (`npm run build`)
- [x] Type checking passes (no new errors)
- [ ] Manual test: Open voice session modal
- [ ] Manual test: Microphone permissions work
- [ ] Manual test: Audio streaming to/from Gemini
- [ ] Manual test: Transcript updates correctly
- [ ] Manual test: Mobile responsive design

## Files Modified

```
components/shared/PracticeAIButton.tsx       (simplified)
components/shared/VoiceChatModal.tsx         (NEW)
constants.ts                                 (8 aiPrompts converted)
services/geminiLiveService.ts                (already existed)
```

## Next Steps

1. Test with real VITE_GEMINI_API_KEY
2. Verify microphone permissions flow
3. Test on mobile devices (iOS Safari, Android Chrome)
4. Consider adding conversation history persistence
5. Add user feedback mechanism
