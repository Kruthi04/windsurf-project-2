# Vapi Voice Assistant Integration

## Overview

The medication tracker app now features a **floating voice assistant button** powered by Vapi AI on the Home screen. This provides seniors with an easy, voice-first way to interact with their medication schedule.

## Features

### 🎤 Voice Assistant Button

A prominent **red floating button** appears in the bottom-right corner of the Home screen with:
- **Microphone icon** - Easy to recognize for voice interaction
- **Pulse animation** - Draws attention and indicates activity
- **Color changes** - Red when idle, green when active
- **"Listening..." text** - Clear feedback when processing

### 🗣️ Voice Capabilities

When tapped, the assistant:

1. **Checks medication status** for the day
2. **Provides personalized feedback:**
   - If all medications taken: Congratulates the user
   - If medications pending: Lists remaining medications by name
3. **Uses natural, friendly language** optimized for seniors

### Example Interactions

**All medications completed:**
> "Great job! You've taken all your medications for today. Keep up the excellent work!"

**Medications pending:**
> "You have 2 medications remaining today: Aspirin, Metformin. Would you like to take one now?"

## Technical Implementation

### Components Used

```typescript
// Voice service integration
import { getVapiService } from '../services/vapi';

// Animated floating button
<Animated.View style={[styles.vapiButton, { transform: [{ scale: pulseAnim }] }]}>
  <TouchableOpacity onPress={handleVapiAssistant}>
    <Ionicons name={isVapiActive ? "mic" : "mic-outline"} />
  </TouchableOpacity>
</Animated.View>
```

### Voice Logic

```typescript
const handleVapiAssistant = async () => {
  const vapiService = getVapiService();
  const pendingMeds = todayMeds.filter(med => 
    getMedicationStatus(med) !== 'completed'
  );
  
  if (pendingMeds.length === 0) {
    await vapiService.speak("Congratulations message...");
  } else {
    const medNames = pendingMeds.map(m => m.name).join(', ');
    await vapiService.speak(`You have ${pendingMeds.length} medications...`);
  }
};
```

## Configuration

### Environment Variables

Make sure your `.env` file contains your Vapi API keys:

```env
EXPO_PUBLIC_VAPI_PUBLIC_KEY=your_public_key
EXPO_PUBLIC_VAPI_PRIVATE_KEY=your_private_key
EXPO_PUBLIC_VAPI_ASSISTANT_ID=your_assistant_id
```

See `ENV_SETUP.md` for detailed setup instructions.

### Customization Options

You can customize the voice assistant behavior in `src/services/vapi.ts`:

```typescript
// Change voice settings
Speech.speak(text, {
  language: 'en-US',
  pitch: 1.0,      // Adjust pitch (0.5 - 2.0)
  rate: 0.9,       // Adjust speed (0.1 - 2.0)
});
```

## UI Design

### Button Styling

- **Size:** 70x70 pixels - Large enough for seniors to tap easily
- **Color:** Red (#FF6B6B) - High contrast, attention-grabbing
- **Active Color:** Green (#4CAF50) - Clear visual feedback
- **Position:** Bottom-right corner - Accessible but not intrusive
- **Shadow:** Prominent shadow for depth perception

### Accessibility Features

✅ **Large touch target** (70x70px) - Easy to tap  
✅ **High contrast colors** - Visible for low vision users  
✅ **Clear visual feedback** - Color change and animation  
✅ **Voice output** - Audio feedback for all interactions  
✅ **Disabled state** - Prevents double-taps during processing

## Future Enhancements

### Potential Improvements

1. **Full Vapi Integration**
   - Two-way voice conversation
   - Speech-to-text for user responses
   - Natural language understanding

2. **Advanced Features**
   - "Take medication" voice command
   - "Show my history" query
   - "Add new medication" via voice
   - Medication reminders via voice

3. **Personalization**
   - Custom wake word
   - Voice preference settings
   - Language selection

## Testing

### How to Test

1. **Start the app** and navigate to the Home screen
2. **Tap the red microphone button** in the bottom-right
3. **Listen** to the voice feedback
4. **Verify** the button turns green and shows "Listening..."
5. **Check** that appropriate message plays based on medication status

### Test Scenarios

- ✅ No medications scheduled
- ✅ All medications completed
- ✅ Some medications pending
- ✅ Multiple medications pending
- ✅ Button disabled during playback

## Troubleshooting

### Voice Not Playing

1. Check device volume is turned up
2. Verify Expo Speech permissions
3. Check console for errors
4. Ensure `.env` file is configured

### Button Not Responding

1. Check if `isVapiActive` is stuck in true state
2. Restart the app
3. Clear Metro bundler cache: `npm start -- --reset-cache`

### Animation Issues

1. Verify `useNativeDriver: true` is set
2. Check for animation conflicts
3. Restart the app

## Code Location

- **Home Screen:** `src/screens/HomeScreen.tsx`
- **Vapi Service:** `src/services/vapi.ts`
- **Environment Config:** `.env` (create from `.env.example`)
- **Type Definitions:** `src/types/env.d.ts`

## Demo Tips

For your hackathon presentation:

1. 🎯 **Show the button** - Point out the prominent red microphone
2. 🗣️ **Tap and listen** - Demonstrate the voice feedback
3. 🎨 **Highlight UX** - Mention senior-friendly design (large, colorful)
4. 🔊 **Emphasize accessibility** - Voice-first for seniors with vision issues
5. 🚀 **Future vision** - Explain full Vapi integration potential

---

**Built with ❤️ for seniors to manage their medications with ease!**
