import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { DoseLog } from '../types';
import { StorageService } from '../services/storage';
import { formatDateTime } from '../utils/dateHelpers';
import { getTodayAdherence, getWeekAdherence } from '../utils/adherence';

type TimeFilter = 'today' | 'week' | 'all';

export default function HistoryScreen() {
  const [doseLogs, setDoseLogs] = useState<DoseLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<DoseLog[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('today');
  const [refreshing, setRefreshing] = useState(false);
  const [todayStats, setTodayStats] = useState({ adherencePercentage: 0, takenDoses: 0, totalDoses: 0 });
  const [weekStats, setWeekStats] = useState({ adherencePercentage: 0, takenDoses: 0, totalDoses: 0 });

  const loadData = async () => {
    try {
      const logs = await StorageService.getDoseLogs();
      // Sort by most recent first
      const sortedLogs = logs.sort((a, b) => 
        new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime()
      );
      
      setDoseLogs(sortedLogs);
      filterLogs(sortedLogs, timeFilter);

      // Calculate stats
      const today = getTodayAdherence(logs);
      const week = getWeekAdherence(logs);
      setTodayStats(today);
      setWeekStats(week);
    } catch (error) {
      console.error('Error loading dose logs:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const filterLogs = (logs: DoseLog[], filter: TimeFilter) => {
    const now = new Date();
    let filtered = logs;

    if (filter === 'today') {
      filtered = logs.filter(log => {
        const logDate = new Date(log.scheduledTime);
        return logDate.toDateString() === now.toDateString();
      });
    } else if (filter === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = logs.filter(log => {
        const logDate = new Date(log.scheduledTime);
        return logDate >= weekAgo;
      });
    }

    setFilteredLogs(filtered);
  };

  const handleFilterChange = (filter: TimeFilter) => {
    setTimeFilter(filter);
    filterLogs(doseLogs, filter);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'taken':
        return <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />;
      case 'missed':
        return <Ionicons name="close-circle" size={24} color="#FF5252" />;
      case 'pending':
        return <Ionicons name="time" size={24} color="#FFC107" />;
      default:
        return <Ionicons name="help-circle" size={24} color="#999" />;
    }
  };

  const getVerificationIcon = (method?: string) => {
    switch (method) {
      case 'voice':
        return <Ionicons name="mic" size={16} color="#4A90E2" />;
      case 'barcode':
        return <Ionicons name="scan" size={16} color="#9C27B0" />;
      case 'manual':
        return <Ionicons name="hand-left" size={16} color="#FF9800" />;
      default:
        return null;
    }
  };

  const renderLogItem = ({ item }: { item: DoseLog }) => (
    <View style={styles.logCard}>
      <View style={styles.logHeader}>
        <View style={styles.statusIcon}>{getStatusIcon(item.status)}</View>
        <View style={styles.logInfo}>
          <Text style={styles.medicationName}>{item.medicationName}</Text>
          <Text style={styles.timestamp}>{formatDateTime(item.scheduledTime)}</Text>
        </View>
        {item.verificationMethod && (
          <View style={styles.verificationBadge}>
            {getVerificationIcon(item.verificationMethod)}
            <Text style={styles.verificationText}>
              {item.verificationMethod}
            </Text>
          </View>
        )}
      </View>
      {item.takenTime && item.status === 'taken' && (
        <Text style={styles.takenTime}>
          Taken at {formatDateTime(item.takenTime)}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>History</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Today</Text>
          <Text style={styles.statValue}>{todayStats.adherencePercentage}%</Text>
          <Text style={styles.statSubtext}>
            {todayStats.takenDoses}/{todayStats.totalDoses} doses
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>This Week</Text>
          <Text style={styles.statValue}>{weekStats.adherencePercentage}%</Text>
          <Text style={styles.statSubtext}>
            {weekStats.takenDoses}/{weekStats.totalDoses} doses
          </Text>
        </View>
      </View>

      {/* Time Filter */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            timeFilter === 'today' && styles.filterButtonActive,
          ]}
          onPress={() => handleFilterChange('today')}
        >
          <Text
            style={[
              styles.filterButtonText,
              timeFilter === 'today' && styles.filterButtonTextActive,
            ]}
          >
            Today
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            timeFilter === 'week' && styles.filterButtonActive,
          ]}
          onPress={() => handleFilterChange('week')}
        >
          <Text
            style={[
              styles.filterButtonText,
              timeFilter === 'week' && styles.filterButtonTextActive,
            ]}
          >
            Week
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            timeFilter === 'all' && styles.filterButtonActive,
          ]}
          onPress={() => handleFilterChange('all')}
        >
          <Text
            style={[
              styles.filterButtonText,
              timeFilter === 'all' && styles.filterButtonTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
      </View>

      {/* Logs List */}
      {filteredLogs.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={64} color="#ccc" />
          <Text style={styles.emptyStateText}>No medication history</Text>
        </View>
      ) : (
        <FlatList
          data={filteredLogs}
          renderItem={renderLogItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 4,
  },
  statSubtext: {
    fontSize: 12,
    color: '#999',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    gap: 10,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  logCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: 12,
  },
  logInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 14,
    color: '#666',
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
  },
  verificationText: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  takenTime: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 8,
    marginLeft: 36,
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
  },
});
