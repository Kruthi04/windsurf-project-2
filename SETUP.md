# 🚀 Setup Guide

## Step-by-Step Installation

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- React Native & Expo
- Navigation libraries
- Camera & barcode scanner
- Notifications
- AsyncStorage
- TypeScript

### 2. Install Expo CLI (if not already installed)

```bash
npm install -g expo-cli
```

Or use npx (no global install needed):
```bash
npx expo start
```

### 3. Set Up Development Environment

#### For iOS (Mac only):
- Install Xcode from App Store
- Install iOS Simulator
- Run: `npm run ios`

#### For Android:
- Install Android Studio
- Set up Android Emulator
- Run: `npm run android`

#### For Physical Device:
- Install Expo Go app from App Store or Google Play
- Scan QR code from terminal

### 4. Configure Vapi (Optional but Recommended)

1. Visit [vapi.ai](https://vapi.ai) and sign up
2. Create a new assistant
3. Get your API key
4. Update `App.tsx`:

```typescript
getVapiService({ apiKey: 'your-vapi-api-key-here' });
```

### 5. Test Permissions

The app requires:
- **Camera**: For barcode scanning
- **Microphone**: For voice commands (Vapi)
- **Notifications**: For medication reminders

These will be requested on first use.

## 🧪 Testing

### Test on Simulator/Emulator
```bash
npm start
# Then press 'i' for iOS or 'a' for Android
```

### Test on Physical Device
1. Install Expo Go app
2. Run `npm start`
3. Scan QR code with camera (iOS) or Expo Go (Android)

### Test Notifications
```bash
# Notifications work best on physical devices
# Simulators have limited notification support
```

## 🎯 Quick Demo Data

To quickly test the app, add a medication:
- **Name**: Metformin
- **Dosage**: 500 mg
- **Schedule**: 8:00 AM, Monday-Friday
- **Barcode**: 123456789 (or scan a real barcode)

## 🔧 Troubleshooting

### "Module not found" errors
```bash
rm -rf node_modules
npm install
```

### Expo cache issues
```bash
expo start -c
```

### TypeScript errors
```bash
npm run tsc --noEmit
```

### Camera not working
- Use a physical device (simulators have limited camera support)
- Check permissions in device settings

## 📱 Building for Production

### iOS
```bash
expo build:ios
```

### Android
```bash
expo build:android
```

### Using EAS Build (Recommended)
```bash
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```

## 🎨 Customization

### Change App Colors
Edit the color scheme in each screen's StyleSheet:
- Primary: `#4A90E2` (blue)
- Success: `#4CAF50` (green)
- Warning: `#FFC107` (yellow)
- Error: `#FF5252` (red)

### Change App Name
Update `app.json`:
```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug"
  }
}
```

### Add App Icon
1. Create 1024x1024 PNG icon
2. Save as `assets/icon.png`
3. Expo will auto-generate all sizes

## 📚 Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Vapi Documentation](https://docs.vapi.ai/)
- [React Native](https://reactnative.dev/)

## ✅ Verification Checklist

- [ ] Dependencies installed successfully
- [ ] App starts without errors
- [ ] Can add a medication
- [ ] Can scan barcode (on device)
- [ ] Notifications work (on device)
- [ ] Voice confirmation works
- [ ] History shows correctly
- [ ] Adherence calculates properly

## 🎉 Ready to Demo!

Once setup is complete, you're ready to demo the app. Follow the demo script in README.md for a smooth 2-minute presentation.

Good luck with your hackathon! 🚀
