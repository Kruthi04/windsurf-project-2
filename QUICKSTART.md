# ⚡ Quick Start Guide

## Get Running in 3 Steps

### 1️⃣ Install Dependencies (First Time Only)
```bash
npm install
```
⏱️ This takes 2-3 minutes

### 2️⃣ Start the App
```bash
npm start
```

### 3️⃣ Choose Your Platform

**Option A: iOS Simulator (Mac only)**
- Press `i` in the terminal
- Or run: `npm run ios`

**Option B: Android Emulator**
- Press `a` in the terminal
- Or run: `npm run android`

**Option C: Your Phone (Recommended for full features)**
- Install "Expo Go" app from App Store or Google Play
- Scan the QR code shown in terminal
- Camera and notifications work best on real devices!

## 🎯 First Time Using the App?

1. **Add a Test Medication**
   - Tap the + button
   - Name: "Vitamin D"
   - Dosage: "1000 IU"
   - Time: Current time + 1 minute
   - Days: Select today
   - Save

2. **Wait for Notification**
   - You'll get a notification in ~1 minute
   - Tap the notification or open the app

3. **Take the Medication**
   - Tap the medication card
   - Choose "Voice Confirmation" or "Manual"
   - See the success animation!

4. **Check History**
   - Tap the "History" tab at bottom
   - See your 100% adherence 🎉

## 🎤 Voice Features (Optional)

To enable full voice AI:
1. Sign up at [vapi.ai](https://vapi.ai)
2. Get your API key
3. Edit `App.tsx` line 15:
   ```typescript
   getVapiService({ apiKey: 'your-key-here' });
   ```

Without Vapi, the app uses basic text-to-speech (still works great!).

## 📱 Best Experience

For the **full demo experience**:
- ✅ Use a physical device
- ✅ Enable camera permissions (for barcode scanning)
- ✅ Enable microphone (for voice)
- ✅ Enable notifications

## 🐛 Issues?

**App won't start?**
```bash
rm -rf node_modules
npm install
npm start
```

**Stuck on "Building JavaScript bundle"?**
- Wait 30 seconds, it's compiling
- Or press `r` to reload

**Can't scan QR code?**
- Make sure Expo Go app is installed
- Try typing the URL manually in Expo Go

## 🚀 Ready to Demo!

Your app is now ready for the hackathon demo. Check out `README.md` for the full 2-minute demo script.

**Pro Tip**: Practice the demo flow once before presenting. It takes about 90 seconds to show all features!

---

Need help? Check `SETUP.md` for detailed troubleshooting.
