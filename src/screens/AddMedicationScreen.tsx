import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Medication, MedicationSchedule } from '../types';
import { StorageService } from '../services/storage';
import { NotificationService } from '../services/notifications';
import { generateMedicationId, getDayShortName } from '../utils/dateHelpers';

export default function AddMedicationScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [barcode, setBarcode] = useState('');
  const [notes, setNotes] = useState('');
  const [schedules, setSchedules] = useState<MedicationSchedule[]>([
    { time: '08:00', days: [1, 2, 3, 4, 5] }, // Default: weekdays at 8 AM
  ]);

  const handleScanBarcode = () => {
    navigation.navigate('BarcodeScanner', {
      onScan: (scannedBarcode: string) => {
        setBarcode(scannedBarcode);
      },
    });
  };

  const toggleDay = (scheduleIndex: number, day: number) => {
    const newSchedules = [...schedules];
    const schedule = newSchedules[scheduleIndex];
    
    if (schedule.days.includes(day)) {
      schedule.days = schedule.days.filter(d => d !== day);
    } else {
      schedule.days = [...schedule.days, day].sort();
    }
    
    setSchedules(newSchedules);
  };

  const updateTime = (scheduleIndex: number, time: string) => {
    const newSchedules = [...schedules];
    newSchedules[scheduleIndex].time = time;
    setSchedules(newSchedules);
  };

  const addSchedule = () => {
    setSchedules([...schedules, { time: '12:00', days: [1, 2, 3, 4, 5] }]);
  };

  const removeSchedule = (index: number) => {
    if (schedules.length > 1) {
      setSchedules(schedules.filter((_, i) => i !== index));
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter medication name');
      return;
    }

    if (!dosage.trim()) {
      Alert.alert('Error', 'Please enter dosage');
      return;
    }

    if (schedules.some(s => s.days.length === 0)) {
      Alert.alert('Error', 'Please select at least one day for each schedule');
      return;
    }

    try {
      const medication: Medication = {
        id: generateMedicationId(),
        name: name.trim(),
        dosage: dosage.trim(),
        barcode: barcode.trim() || undefined,
        schedule: schedules,
        createdAt: new Date().toISOString(),
        notes: notes.trim() || undefined,
      };

      await StorageService.saveMedication(medication);
      
      // Schedule notifications
      const hasPermission = await NotificationService.requestPermissions();
      if (hasPermission) {
        await NotificationService.scheduleMedicationReminders(medication);
      }

      Alert.alert('Success', 'Medication added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error saving medication:', error);
      Alert.alert('Error', 'Failed to save medication');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Medication</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.form}>
        {/* Medication Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Medication Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Metformin"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </View>

        {/* Dosage */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Dosage *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 500 mg"
            value={dosage}
            onChangeText={setDosage}
          />
        </View>

        {/* Barcode */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Barcode (Optional)</Text>
          <View style={styles.barcodeContainer}>
            <TextInput
              style={[styles.input, styles.barcodeInput]}
              placeholder="Scan or enter barcode"
              value={barcode}
              onChangeText={setBarcode}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.scanButton} onPress={handleScanBarcode}>
              <Ionicons name="scan" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Schedules */}
        <View style={styles.inputGroup}>
          <View style={styles.schedulesHeader}>
            <Text style={styles.label}>Schedule *</Text>
            <TouchableOpacity onPress={addSchedule}>
              <Ionicons name="add-circle" size={24} color="#4A90E2" />
            </TouchableOpacity>
          </View>

          {schedules.map((schedule, index) => (
            <View key={index} style={styles.scheduleCard}>
              {schedules.length > 1 && (
                <TouchableOpacity
                  style={styles.removeScheduleButton}
                  onPress={() => removeSchedule(index)}
                >
                  <Ionicons name="close-circle" size={24} color="#FF5252" />
                </TouchableOpacity>
              )}

              {/* Time Picker */}
              <Text style={styles.scheduleLabel}>Time</Text>
              <TextInput
                style={styles.timeInput}
                placeholder="HH:MM"
                value={schedule.time}
                onChangeText={(text) => updateTime(index, text)}
                keyboardType="numbers-and-punctuation"
              />

              {/* Day Selector */}
              <Text style={styles.scheduleLabel}>Days</Text>
              <View style={styles.daysContainer}>
                {[0, 1, 2, 3, 4, 5, 6].map(day => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayButton,
                      schedule.days.includes(day) && styles.dayButtonActive,
                    ]}
                    onPress={() => toggleDay(index, day)}
                  >
                    <Text
                      style={[
                        styles.dayButtonText,
                        schedule.days.includes(day) && styles.dayButtonTextActive,
                      ]}
                    >
                      {getDayShortName(day)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Notes */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Additional instructions..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Medication</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  barcodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  barcodeInput: {
    flex: 1,
    marginRight: 10,
  },
  scanButton: {
    backgroundColor: '#4A90E2',
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  schedulesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  scheduleCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  removeScheduleButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
  },
  scheduleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 10,
    marginBottom: 8,
  },
  timeInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dayButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  dayButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  dayButtonTextActive: {
    color: '#fff',
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
