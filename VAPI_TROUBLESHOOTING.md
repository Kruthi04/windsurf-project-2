# Vapi Integration Troubleshooting Guide

## Current Status

Your app now has **two modes** for the voice assistant:

1. **Full Vapi Mode** - Real voice conversation (requires API key)
2. **Fallback Mode** - Text-to-speech only (works without API key)

## How to Tell Which Mode You're In

### ✅ Full Vapi Mode (Working)
- You can **speak** to the assistant
- The assistant **responds** to your questions
- You see console logs: `"Vapi call started"`
- The button stays green during the conversation

### 📢 Fallback Mode (Text-to-Speech Only)
- You hear a **one-way message**
- No conversation possible
- Console shows: `"Vapi client not initialized, using fallback speech"`
- The button returns to red after the message

## Setup Steps to Enable Full Vapi

### Step 1: Get Your Vapi API Key

1. Go to [https://vapi.ai](https://vapi.ai)
2. Sign up or log in
3. Go to your dashboard
4. Copy your **Public API Key**

### Step 2: Create .env File

```bash
# In your project root
cp .env.example .env
```

Edit `.env` and add your key:

```env
EXPO_PUBLIC_VAPI_PUBLIC_KEY=your_actual_public_key_here
EXPO_PUBLIC_VAPI_ASSISTANT_ID=  # Optional
```

### Step 3: Restart Everything

**Important:** Environment variables are loaded at build time!

```bash
# Stop the current server (Ctrl+C)
# Clear cache and restart
npm start -- --reset-cache
```

### Step 4: Test the Button

1. Open the app on your device
2. Tap the red microphone button
3. **Listen** for the first message
4. **Speak** your response
5. The assistant should respond!

## Common Issues & Solutions

### Issue 1: "Vapi client not initialized"

**Symptoms:**
- Console shows: `"Vapi client not initialized, using fallback speech"`
- Only hear text-to-speech, can't have conversation

**Solutions:**
1. Check `.env` file exists in project root
2. Verify `EXPO_PUBLIC_VAPI_PUBLIC_KEY` is set
3. Make sure the key starts with `pk_` or similar
4. Restart Metro bundler: `npm start -- --reset-cache`
5. Check console for any initialization errors

### Issue 2: "Failed to start Vapi call"

**Symptoms:**
- Error in console
- Falls back to text-to-speech
- Alert shows error message

**Possible Causes:**
- Invalid API key
- Network connectivity issues
- Vapi service is down
- Missing permissions (microphone)

**Solutions:**
1. Verify API key is correct
2. Check internet connection
3. Check Vapi status: [https://status.vapi.ai](https://status.vapi.ai)
4. Grant microphone permissions in device settings
5. Try on a different network

### Issue 3: No Sound/Voice

**Symptoms:**
- Button works but no audio
- No error messages

**Solutions:**
1. Check device volume
2. Check app permissions (microphone, audio)
3. Try with headphones
4. Restart the app
5. Check console for audio errors

### Issue 4: Button Doesn't Respond

**Symptoms:**
- Tapping button does nothing
- Button stays in one state

**Solutions:**
1. Check console for JavaScript errors
2. Restart the app
3. Clear Metro cache: `npm start -- --reset-cache`
4. Check if `isVapiActive` is stuck (check state)

### Issue 5: Environment Variables Not Loading

**Symptoms:**
- `.env` file exists but values are undefined
- Console shows empty string for API key

**Solutions:**
1. Verify file is named exactly `.env` (not `.env.txt`)
2. Check `babel.config.js` has `react-native-dotenv` plugin
3. Restart Metro bundler completely
4. Try: `npm start -- --reset-cache`
5. Check for syntax errors in `.env` file

## Debugging Commands

### Check Environment Variables

Add this temporarily to `HomeScreen.tsx`:

```typescript
import { EXPO_PUBLIC_VAPI_PUBLIC_KEY } from '@env';

console.log('Vapi Key:', EXPO_PUBLIC_VAPI_PUBLIC_KEY ? 'SET' : 'NOT SET');
```

### Check Vapi Client Status

```typescript
const vapiService = getVapiService();
console.log('Call in progress:', vapiService.isCallInProgress());
console.log('Is listening:', vapiService.isCurrentlyListening());
```

### View Console Logs

Look for these messages:
- ✅ `"Vapi call started"` - Good!
- ✅ `"User started speaking"` - Working!
- ⚠️ `"Vapi client not initialized"` - Need API key
- ❌ `"Failed to start Vapi call"` - Check error details

## Testing Without API Key

The app works in **fallback mode** without a Vapi API key:

- ✅ Button appears and works
- ✅ Plays text-to-speech messages
- ✅ Shows medication summary
- ❌ No conversation (one-way only)
- ❌ Can't ask questions

This is perfect for **testing the UI** before getting your API key!

## Permissions Required

### iOS
- Microphone access (for voice input)
- Speech recognition (automatic)

### Android
- Record audio permission
- Internet access

**Grant permissions:**
- iOS: Settings → Your App → Microphone → Allow
- Android: App will prompt on first use

## Advanced Debugging

### Enable Verbose Logging

In `src/services/vapi.ts`, the event listeners already log:
- Call start/end
- Speech start/end
- Errors
- Messages

Check your console for these logs!

### Test with Simple Message

Try this in `handleVapiAssistant`:

```typescript
await vapiService.startVapiCall("Hello, this is a test message.");
```

If this works, the issue is with the medication summary logic.

## Network Requirements

Vapi requires:
- ✅ Active internet connection
- ✅ Access to Vapi servers
- ✅ WebRTC support (for voice streaming)

**Test on:**
- WiFi (recommended for testing)
- Cellular data (may have restrictions)

## What's Working vs. What Needs API Key

### Works WITHOUT API Key:
- ✅ Button appears
- ✅ Animation works
- ✅ Text-to-speech plays
- ✅ Medication summary generated

### Needs API Key:
- 🔑 Two-way conversation
- 🔑 Voice recognition
- 🔑 AI responses
- 🔑 Natural language understanding

## Quick Test Checklist

- [ ] `.env` file created
- [ ] API key added to `.env`
- [ ] Metro bundler restarted with cache clear
- [ ] App reloaded on device
- [ ] Microphone permission granted
- [ ] Volume turned up
- [ ] Internet connected
- [ ] Button tapped
- [ ] Console checked for logs

## Still Not Working?

1. **Check the console** - Most issues show error messages
2. **Try fallback mode** - Verify basic functionality works
3. **Test API key** - Try it in Vapi dashboard first
4. **Check dependencies** - Run `npm install` again
5. **Ask for help** - Share console logs and error messages

## Contact & Resources

- **Vapi Docs:** https://docs.vapi.ai
- **Vapi Dashboard:** https://dashboard.vapi.ai
- **Vapi Status:** https://status.vapi.ai
- **GitHub Issues:** https://github.com/VapiAI/client-sdk-react-native/issues

---

**Remember:** The app works in fallback mode without an API key. Get your Vapi key to enable full voice conversation features!
