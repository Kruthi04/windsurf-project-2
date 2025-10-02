# Environment Variables Setup Guide

This guide will help you set up your Vapi API keys for the medication tracker app.

## Step 1: Get Your Vapi API Keys

1. Go to [https://vapi.ai](https://vapi.ai)
2. Sign up or log in to your account
3. Navigate to your dashboard
4. Copy your **Public Key** and **Private Key**
5. (Optional) If you've created a custom assistant, copy the **Assistant ID**

## Step 2: Create Your .env File

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit the `.env` file** and replace the placeholder values with your actual Vapi keys:
   ```bash
   # Open in your editor
   nano .env
   # or
   code .env
   ```

3. **Add your keys:**
   ```env
   # Vapi AI Configuration
   EXPO_PUBLIC_VAPI_PUBLIC_KEY=your_actual_public_key_here
   EXPO_PUBLIC_VAPI_PRIVATE_KEY=your_actual_private_key_here
   EXPO_PUBLIC_VAPI_ASSISTANT_ID=your_assistant_id_here
   ```

## Step 3: Restart the Development Server

After creating/updating your `.env` file, you **must restart** the Expo development server:

```bash
# Stop the current server (Ctrl+C)
# Then start it again
npm start
```

**Important:** Environment variables are loaded at build time, so you need to restart the server for changes to take effect.

## How It Works

The app automatically loads your Vapi keys from the `.env` file:

```typescript
// In src/services/vapi.ts
import { EXPO_PUBLIC_VAPI_PUBLIC_KEY, EXPO_PUBLIC_VAPI_ASSISTANT_ID } from '@env';

// The service automatically uses these keys
const vapiService = getVapiService();
```

## Security Best Practices

✅ **DO:**
- Keep your `.env` file in `.gitignore` (already configured)
- Never commit API keys to version control
- Use different keys for development and production
- Share `.env.example` with your team (without actual keys)

❌ **DON'T:**
- Hardcode API keys in your source code
- Share your `.env` file publicly
- Commit `.env` to Git

## Troubleshooting

### "Cannot find module '@env'"
- Make sure you've installed `react-native-dotenv`: `npm install react-native-dotenv`
- Restart the Metro bundler
- Clear the cache: `npm start -- --reset-cache`

### Environment variables are undefined
- Check that your `.env` file exists in the project root
- Verify the variable names match exactly (including `EXPO_PUBLIC_` prefix)
- Restart the development server

### Changes not taking effect
- Stop the server completely (Ctrl+C)
- Clear the cache: `npm start -- --reset-cache`
- Restart: `npm start`

## Example .env File

```env
# Vapi AI Configuration
EXPO_PUBLIC_VAPI_PUBLIC_KEY=pk_1234567890abcdef
EXPO_PUBLIC_VAPI_PRIVATE_KEY=sk_abcdef1234567890
EXPO_PUBLIC_VAPI_ASSISTANT_ID=asst_xyz123
```

## Using Vapi in Your App

The Vapi service is already integrated in the `TakeDoseScreen`:

```typescript
// Voice confirmation when taking medication
const handleVoiceConfirmation = async () => {
  const vapiService = getVapiService();
  await vapiService.speakMedicationReminder(
    medication.name,
    medication.dosage
  );
};
```

## Next Steps

1. ✅ Create your `.env` file with your Vapi keys
2. ✅ Restart the development server
3. ✅ Test the voice features in the app
4. 🚀 Ready for your hackathon demo!

---

**Need help?** Check the [Vapi Documentation](https://docs.vapi.ai) for more information.
