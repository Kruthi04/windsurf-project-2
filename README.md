# 💊 AI-Powered Medication Tracker

A senior-friendly medication tracking app built with React Native, featuring voice-based interaction powered by Vapi and barcode verification.

## 🎯 Features

### Core Features (MVP)
- **📱 Medication Management**: Add, edit, and manage medications with dosage and schedule
- **⏰ Smart Reminders**: Local push notifications at scheduled times
- **🎤 Voice Confirmation**: Voice-first interface using Vapi for hands-free operation
- **📷 Barcode Verification**: Scan pill bottles to verify correct medication
- **📊 Adherence Tracking**: View daily and weekly adherence percentages
- **📜 History Log**: Complete history of taken and missed doses

### User Experience
- **Large, Senior-Friendly UI**: Big buttons, clear text, high contrast
- **Multiple Confirmation Methods**: Voice, barcode scan, or manual tap
- **Visual Feedback**: Success animations and clear status indicators
- **Accessibility First**: Designed for ease of use by seniors

## 🏗️ Tech Stack

- **Frontend**: React Native with Expo
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **Voice AI**: Vapi SDK + Expo Speech (TTS fallback)
- **Camera**: Expo Camera + Barcode Scanner
- **Storage**: AsyncStorage (local)
- **Notifications**: Expo Notifications
- **Language**: TypeScript

## 📋 Prerequisites

- Node.js (v18+)
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator
- Physical device for full camera/notification testing

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Development Server

```bash
npm start
```

### 3. Run on Device/Simulator

- **iOS**: Press `i` or scan QR code with Expo Go app
- **Android**: Press `a` or scan QR code with Expo Go app
- **Web**: Press `w` (limited functionality)

## 📱 App Structure

```
medication-tracker/
├── src/
│   ├── navigation/
│   │   └── AppNavigator.tsx          # Navigation setup
│   ├── screens/
│   │   ├── HomeScreen.tsx            # Today's medications
│   │   ├── AddMedicationScreen.tsx   # Add/edit medications
│   │   ├── BarcodeScannerScreen.tsx  # Barcode scanning
│   │   ├── TakeDoseScreen.tsx        # Dose confirmation
│   │   └── HistoryScreen.tsx         # Adherence history
│   ├── services/
│   │   ├── storage.ts                # AsyncStorage wrapper
│   │   ├── notifications.ts          # Push notifications
│   │   └── vapi.ts                   # Voice AI integration
│   ├── types/
│   │   └── index.ts                  # TypeScript types
│   └── utils/
│       ├── adherence.ts              # Adherence calculations
│       └── dateHelpers.ts            # Date/time utilities
├── App.tsx                           # Root component
├── app.json                          # Expo configuration
└── package.json                      # Dependencies
```

## 🎮 Usage Guide

### Adding a Medication

1. Tap the **+** icon on the Home screen
2. Enter medication name and dosage
3. (Optional) Scan barcode with camera
4. Set schedule times and days
5. Add notes if needed
6. Tap **Save Medication**

### Taking a Medication

1. Tap on a medication card from the Home screen
2. Choose confirmation method:
   - **🎤 Voice**: Say "I took it" when prompted
   - **📷 Barcode**: Scan the pill bottle to verify
   - **👆 Manual**: Tap to confirm manually
3. See success animation and voice confirmation

### Viewing History

1. Navigate to the **History** tab
2. Filter by Today, Week, or All
3. View adherence percentage and dose logs
4. See verification methods used

## 🔧 Configuration

### Vapi Integration

To enable full voice AI features:

1. Sign up at [vapi.ai](https://vapi.ai)
2. Get your API key
3. Update `App.tsx`:

```typescript
getVapiService({ apiKey: 'your-actual-vapi-api-key' });
```

### Notifications

Notifications are automatically configured. For production:

1. Configure push notification credentials in `app.json`
2. Set up APNs (iOS) or FCM (Android) certificates
3. Test on physical devices

## 🎯 Demo Script (Hackathon Pitch)

### 2-Minute Demo Flow

1. **Show Home Screen** (5s)
   - "This is the medication tracker home screen showing today's medications"

2. **Add Medication** (30s)
   - Tap + button
   - Enter "Metformin 500 mg"
   - Set schedule for 8:00 PM
   - Scan barcode (or skip)
   - Save

3. **Trigger Notification** (15s)
   - Show scheduled notification
   - Voice reminder: "Time to take your Metformin"

4. **Voice Confirmation** (30s)
   - Tap medication card
   - Select voice option
   - Say "I took it"
   - Show success animation

5. **View History** (20s)
   - Navigate to History tab
   - Show 100% adherence
   - Display dose log with voice verification

6. **Barcode Demo** (20s)
   - Take another dose
   - Show barcode scanning
   - Verify and confirm

## 🎨 Design Highlights

- **Large Touch Targets**: 50px+ for easy tapping
- **High Contrast**: WCAG AA compliant colors
- **Clear Typography**: 16px+ font sizes
- **Visual Hierarchy**: Important info stands out
- **Feedback**: Animations and voice confirmations
- **Error Prevention**: Confirmation dialogs for critical actions

## 🔮 Stretch Features (Future)

- [ ] **Voice-Only Mode**: Fully hands-free operation
- [ ] **OCR Recognition**: Detect text on pill bottles with MLKit
- [ ] **Caregiver Dashboard**: Firebase sync for family members
- [ ] **Drug Information**: Weaviate integration for semantic search
- [ ] **Medication Interactions**: Check for drug interactions
- [ ] **Refill Reminders**: Alert when running low
- [ ] **Health Integration**: Sync with Apple Health/Google Fit

## 📊 Success Metrics

- ✅ Voice-first flow works smoothly with Vapi
- ✅ Barcode verification matches correctly
- ✅ Logs update reliably
- ✅ MVP demo completes in <2 minutes
- ✅ Senior-friendly UI with large buttons
- ✅ 100% adherence tracking accuracy

## 🐛 Troubleshooting

### Camera Not Working
- Grant camera permissions in device settings
- Test on physical device (simulators have limited camera support)

### Notifications Not Showing
- Grant notification permissions
- Test on physical device
- Check notification settings in device preferences

### Voice Not Working
- Ensure microphone permissions are granted
- Check device volume
- Vapi requires API key for full functionality

## 📄 License

MIT License - feel free to use for hackathons and personal projects!

## 🙏 Acknowledgments

- Built with React Native & Expo
- Voice AI powered by Vapi
- Icons by Expo Vector Icons
- Designed for accessibility and senior users

## 📞 Support

For questions or issues, please open a GitHub issue or contact the development team.

---

**Built with ❤️ for seniors and caregivers**
