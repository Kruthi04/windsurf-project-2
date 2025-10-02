import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Medication, DoseLog } from '../types';
import { StorageService } from '../services/storage';
import { formatTime, isScheduledForToday } from '../utils/dateHelpers';
import { getTodayAdherence } from '../utils/adherence';
import { getVapiService } from '../services/vapi';

export default function HomeScreen({ navigation }: any) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [todayMeds, setTodayMeds] = useState<Medication[]>([]);
  const [doseLogs, setDoseLogs] = useState<DoseLog[]>([]);
  const [adherencePercentage, setAdherencePercentage] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [isVapiActive, setIsVapiActive] = useState(false);
  const pulseAnim = useState(new Animated.Value(1))[0];

  const loadData = async () => {
    try {
      const meds = await StorageService.getMedications();
      const logs = await StorageService.getDoseLogs();
      
      setMedications(meds);
      setDoseLogs(logs);

      // Filter medications scheduled for today
      const today = meds.filter(med =>
        med.schedule.some(s => isScheduledForToday(s.time, s.days))
      );
      setTodayMeds(today);

      // Calculate today's adherence
      const stats = getTodayAdherence(logs);
      setAdherencePercentage(stats.adherencePercentage);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load medications');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleTakeMedication = (medication: Medication) => {
    navigation.navigate('TakeDose', { medication });
  };

  const handleAddMedication = () => {
    navigation.navigate('AddMedication');
  };

  const handleVapiAssistant = async () => {
    try {
      const vapiService = getVapiService();
      
      // If call is already active, stop it
      if (vapiService.isCallInProgress()) {
        await vapiService.stopVapiCall();
        setIsVapiActive(false);
        pulseAnim.stopAnimation();
        pulseAnim.setValue(1);
        return;
      }

      setIsVapiActive(true);
      
      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      // Get today's medication summary
      const pendingMeds = todayMeds.filter(med => getMedicationStatus(med) !== 'completed');
      
      let firstMessage = '';
      if (pendingMeds.length === 0) {
        firstMessage = "Great job! You've taken all your medications for today. Keep up the excellent work!";
      } else {
        const medNames = pendingMeds.map(m => m.name).join(', ');
        firstMessage = `You have ${pendingMeds.length} medication${pendingMeds.length > 1 ? 's' : ''} remaining today: ${medNames}. Would you like to take one now?`;
      }
      
      // Start Vapi voice call (will fallback to speech if no API key)
      await vapiService.startVapiCall(firstMessage);
      
      // Animation will stop when call ends via event listener
      // For now, stop after a delay if using fallback speech
      setTimeout(() => {
        if (!vapiService.isCallInProgress()) {
          setIsVapiActive(false);
          pulseAnim.stopAnimation();
          pulseAnim.setValue(1);
        }
      }, 5000);
      
    } catch (error) {
      console.error('Vapi error:', error);
      setIsVapiActive(false);
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
      Alert.alert(
        'Voice Assistant', 
        'Voice assistant started. If you have configured your Vapi API key, you can have a conversation. Otherwise, you will hear a text-to-speech message.'
      );
    }
  };

  const getMedicationStatus = (medication: Medication): string => {
    const todayLogs = doseLogs.filter(log => {
      const logDate = new Date(log.scheduledTime);
      const today = new Date();
      return (
        log.medicationId === medication.id &&
        logDate.toDateString() === today.toDateString()
      );
    });

    const takenCount = todayLogs.filter(log => log.status === 'taken').length;
    const totalScheduled = medication.schedule.filter(s =>
      isScheduledForToday(s.time, s.days)
    ).length;

    if (takenCount === totalScheduled && totalScheduled > 0) {
      return 'completed';
    } else if (takenCount > 0) {
      return 'partial';
    }
    return 'pending';
  };

  const renderMedicationCard = ({ item }: { item: Medication }) => {
    const status = getMedicationStatus(item);
    const todaySchedules = item.schedule.filter(s =>
      isScheduledForToday(s.time, s.days)
    );

    return (
      <TouchableOpacity
        style={[
          styles.medicationCard,
          status === 'completed' && styles.completedCard,
        ]}
        onPress={() => handleTakeMedication(item)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.pillIcon}>
            <Ionicons name="medical" size={32} color="#4A90E2" />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.medicationName}>{item.name}</Text>
            <Text style={styles.dosage}>{item.dosage}</Text>
          </View>
          {status === 'completed' && (
            <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
          )}
        </View>

        <View style={styles.scheduleContainer}>
          {todaySchedules.map((schedule, index) => (
            <View key={index} style={styles.scheduleItem}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.scheduleTime}>{formatTime(schedule.time)}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[
            styles.takeButton,
            status === 'completed' && styles.completedButton,
          ]}
          onPress={() => handleTakeMedication(item)}
        >
          <Text style={styles.takeButtonText}>
            {status === 'completed' ? 'Completed ✓' : 'Take Now'}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Today's Medications</Text>
        <TouchableOpacity onPress={handleAddMedication}>
          <Ionicons name="add-circle" size={32} color="#4A90E2" />
        </TouchableOpacity>
      </View>

      {/* Adherence Card */}
      <View style={styles.adherenceCard}>
        <Text style={styles.adherenceTitle}>Today's Adherence</Text>
        <View style={styles.adherenceCircle}>
          <Text style={styles.adherencePercentage}>{adherencePercentage}%</Text>
        </View>
        <Text style={styles.adherenceSubtitle}>
          {todayMeds.length} medication{todayMeds.length !== 1 ? 's' : ''} scheduled
        </Text>
      </View>

      {/* Medications List */}
      {todayMeds.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyStateText}>No medications scheduled for today</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAddMedication}>
            <Text style={styles.addButtonText}>Add Medication</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={todayMeds}
          renderItem={renderMedicationCard}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      {/* Floating Vapi Voice Assistant Button */}
      <Animated.View style={[styles.vapiButton, { transform: [{ scale: pulseAnim }] }]}>
        <TouchableOpacity
          style={[styles.vapiButtonInner, isVapiActive && styles.vapiButtonActive]}
          onPress={handleVapiAssistant}
          disabled={isVapiActive}
        >
          <Ionicons 
            name={isVapiActive ? "mic" : "mic-outline"} 
            size={32} 
            color="#fff" 
          />
          {isVapiActive && (
            <Text style={styles.vapiButtonText}>Listening...</Text>
          )}
        </TouchableOpacity>
      </Animated.View>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  adherenceCard: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  adherenceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  adherenceCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  adherencePercentage: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  adherenceSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  medicationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  completedCard: {
    backgroundColor: '#F1F8F4',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  pillIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  dosage: {
    fontSize: 16,
    color: '#666',
  },
  scheduleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    marginBottom: 5,
  },
  scheduleTime: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  takeButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  completedButton: {
    backgroundColor: '#4CAF50',
  },
  takeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  addButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  vapiButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  vapiButtonInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
  },
  vapiButtonActive: {
    backgroundColor: '#4CAF50',
  },
  vapiButtonText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
});
