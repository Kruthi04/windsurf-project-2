import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Medication, DoseLog } from '../types';
import { StorageService } from '../services/storage';
import { getVapiService } from '../services/vapi';
import { generateDoseId } from '../utils/dateHelpers';

export default function TakeDoseScreen({ navigation, route }: any) {
  const { medication } = route.params as { medication: Medication };
  const [isRecording, setIsRecording] = useState(false);
  const [success, setSuccess] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(1));
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording]);

  const handleVoiceConfirmation = async () => {
    try {
      setIsRecording(true);
      
      // Initialize Vapi service
      const vapi = getVapiService({ apiKey: 'demo-key' });
      
      // Speak the reminder
      await vapi.speakMedicationReminder(medication.name, medication.dosage);
      
      // In a real implementation, this would listen for voice input
      // For demo purposes, we'll simulate a 3-second delay
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setIsRecording(false);
      await logDose('voice');
      
    } catch (error) {
      console.error('Voice confirmation error:', error);
      setIsRecording(false);
      Alert.alert('Error', 'Voice confirmation failed. Please try again.');
    }
  };

  const handleBarcodeVerification = () => {
    navigation.navigate('BarcodeScanner', {
      onScan: async (scannedBarcode: string) => {
        if (medication.barcode && medication.barcode !== scannedBarcode) {
          Alert.alert(
            'Barcode Mismatch',
            'The scanned barcode does not match the stored medication barcode. Are you sure you want to continue?',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Continue',
                onPress: () => logDose('barcode', scannedBarcode),
              },
            ]
          );
        } else {
          await logDose('barcode', scannedBarcode);
        }
      },
    });
  };

  const handleManualConfirmation = () => {
    Alert.alert(
      'Confirm Dose',
      `Did you take ${medication.name} (${medication.dosage})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes, I took it', onPress: () => logDose('manual') },
      ]
    );
  };

  const logDose = async (
    method: 'voice' | 'barcode' | 'manual',
    barcode?: string
  ) => {
    try {
      const doseLog: DoseLog = {
        id: generateDoseId(),
        medicationId: medication.id,
        medicationName: medication.name,
        scheduledTime: new Date().toISOString(),
        takenTime: new Date().toISOString(),
        status: 'taken',
        verificationMethod: method,
        barcode,
      };

      await StorageService.saveDoseLog(doseLog);

      // Speak confirmation
      const vapi = getVapiService({ apiKey: 'demo-key' });
      await vapi.speakConfirmation(medication.name);

      // Show success animation
      setSuccess(true);
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.3,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => {
        navigation.goBack();
      }, 2000);
    } catch (error) {
      console.error('Error logging dose:', error);
      Alert.alert('Error', 'Failed to log medication dose');
    }
  };

  if (success) {
    return (
      <View style={styles.successContainer}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons name="checkmark-circle" size={120} color="#4CAF50" />
        </Animated.View>
        <Text style={styles.successTitle}>Great Job!</Text>
        <Text style={styles.successMessage}>
          You've taken {medication.name}
        </Text>
        <Text style={styles.successSubtitle}>Stay healthy! 💪</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Take Medication</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        {/* Medication Info */}
        <View style={styles.medicationCard}>
          <View style={styles.pillIconLarge}>
            <Ionicons name="medical" size={48} color="#4A90E2" />
          </View>
          <Text style={styles.medicationName}>{medication.name}</Text>
          <Text style={styles.dosage}>{medication.dosage}</Text>
          {medication.notes && (
            <Text style={styles.notes}>{medication.notes}</Text>
          )}
        </View>

        {/* Confirmation Options */}
        <View style={styles.optionsContainer}>
          <Text style={styles.optionsTitle}>How would you like to confirm?</Text>

          {/* Voice Confirmation */}
          <TouchableOpacity
            style={[styles.optionButton, styles.voiceButton]}
            onPress={handleVoiceConfirmation}
            disabled={isRecording}
          >
            <Animated.View
              style={[
                styles.optionIconContainer,
                { transform: [{ scale: isRecording ? pulseAnim : 1 }] },
              ]}
            >
              <Ionicons
                name={isRecording ? 'mic' : 'mic-outline'}
                size={32}
                color="#fff"
              />
            </Animated.View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Voice Confirmation</Text>
              <Text style={styles.optionDescription}>
                {isRecording ? 'Listening...' : 'Say "I took it"'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Barcode Verification */}
          {medication.barcode && (
            <TouchableOpacity
              style={[styles.optionButton, styles.barcodeButton]}
              onPress={handleBarcodeVerification}
            >
              <View style={styles.optionIconContainer}>
                <Ionicons name="scan-outline" size={32} color="#fff" />
              </View>
              <View style={styles.optionTextContainer}>
                <Text style={styles.optionTitle}>Scan Barcode</Text>
                <Text style={styles.optionDescription}>
                  Verify with pill bottle
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Manual Confirmation */}
          <TouchableOpacity
            style={[styles.optionButton, styles.manualButton]}
            onPress={handleManualConfirmation}
          >
            <View style={styles.optionIconContainer}>
              <Ionicons name="hand-left-outline" size={32} color="#fff" />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Manual Confirmation</Text>
              <Text style={styles.optionDescription}>Tap to confirm</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  medicationCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  pillIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  medicationName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  dosage: {
    fontSize: 20,
    color: '#666',
    marginBottom: 10,
  },
  notes: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
  },
  optionsContainer: {
    flex: 1,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  voiceButton: {
    backgroundColor: '#4A90E2',
  },
  barcodeButton: {
    backgroundColor: '#9C27B0',
  },
  manualButton: {
    backgroundColor: '#FF9800',
  },
  optionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  successContainer: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  successTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 30,
    marginBottom: 10,
  },
  successMessage: {
    fontSize: 20,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  successSubtitle: {
    fontSize: 18,
    color: '#4CAF50',
    marginTop: 10,
  },
});
