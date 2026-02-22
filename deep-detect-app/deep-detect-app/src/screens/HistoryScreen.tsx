import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../constants/colors';
import { Sizes } from '../constants/sizes';
import { useAuth } from '../contexts/AuthContext';
import { HistoryService } from '../services/historyService';
import { DetectionResult, HistoryFilter } from '../types';

const HistoryScreen: React.FC = () => {
  const [history, setHistory] = useState<DetectionResult[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<DetectionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>({ type: 'all' });

  const navigation = useNavigation<NavigationProp<any>>();
  const { user } = useAuth();

  const loadHistory = async () => {
    if (!user) return;

    try {
      const results = await HistoryService.getHistory(user.uid, filter);
      setHistory(results);
      setFilteredHistory(results);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [user, filter])
  );

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredHistory(history);
    } else {
      const filtered = history.filter(item =>
        item.filename.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredHistory(filtered);
    }
  }, [searchQuery, history]);

  const handleItemPress = (item: DetectionResult) => {
    navigation.navigate('Result', { result: item });
  };

  const handleDeleteItem = async (item: DetectionResult) => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this detection result?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await HistoryService.deleteResult(item.id);
              await loadHistory();
            } catch (error: any) {
              Alert.alert('Error', 'Failed to delete item');
            }
          },
        },
      ]
    );
  };

  const handleClearHistory = () => {
    if (!user) return;

    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all detection history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await HistoryService.clearHistory(user.uid);
              await loadHistory();
            } catch (error: any) {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getStatusColor = (prediction: 'real' | 'fake') => {
    return prediction === 'real' ? Colors.success : Colors.error;
  };

  const getStatusIcon = (prediction: 'real' | 'fake') => {
    return prediction === 'real' ? 'checkmark-circle' : 'close-circle';
  };

  const renderFilterButton = (type: 'all' | 'image' | 'video', label: string, icon: keyof typeof Ionicons.glyphMap) => (
    <TouchableOpacity
      style={[styles.filterButton, filter.type === type && styles.activeFilter]}
      onPress={() => setFilter({ ...filter, type })}
    >
      <Ionicons 
        name={icon} 
        size={16} 
        color={filter.type === type ? Colors.white : Colors.primary} 
      />
      <Text style={[
        styles.filterText, 
        filter.type === type && styles.activeFilterText
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderHistoryItem = ({ item }: { item: DetectionResult }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => handleItemPress(item)}
    >
      <View style={styles.itemLeft}>
        {item.fileType === 'image' ? (
          <Image source={{ uri: item.fileUri }} style={styles.itemThumbnail} />
        ) : (
          <View style={styles.videoThumbnail}>
            <Ionicons name="videocam" size={24} color={Colors.primary} />
          </View>
        )}
        
        <View style={styles.itemInfo}>
          <Text style={styles.itemFilename} numberOfLines={1}>
            {item.filename}
          </Text>
          <Text style={styles.itemDate}>{formatDate(item.timestamp)}</Text>
          
          <View style={styles.itemStatus}>
            <Ionicons 
              name={getStatusIcon(item.prediction)} 
              size={16} 
              color={getStatusColor(item.prediction)} 
            />
            <Text style={[
              styles.itemStatusText, 
              { color: getStatusColor(item.prediction) }
            ]}>
              {item.prediction.toUpperCase()}
            </Text>
            <Text style={styles.itemConfidence}>
              ({Math.round(item.confidence * 100)}%)
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteItem(item)}
      >
        <Ionicons name="trash-outline" size={20} color={Colors.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="time-outline" size={80} color={Colors.gray} />
      <Text style={styles.emptyStateTitle}>No History Yet</Text>
      <Text style={styles.emptyStateText}>
        Your detection results will appear here
      </Text>
      <TouchableOpacity
        style={styles.uploadButton}
        onPress={() => navigation.navigate('Upload' as never)}
      >
        <Text style={styles.uploadButtonText}>Start Detecting</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.gray} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search history..."
            placeholderTextColor={Colors.gray}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filtersContainer}>
          {renderFilterButton('all', 'All', 'list-outline')}
          {renderFilterButton('image', 'Images', 'image-outline')}
          {renderFilterButton('video', 'Videos', 'videocam-outline')}
        </View>

        {history.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearHistory}
          >
            <Ionicons name="trash" size={16} color={Colors.error} />
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {filteredHistory.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={filteredHistory}
          renderItem={renderHistoryItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
  },
  header: {
    backgroundColor: Colors.white,
    padding: Sizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    borderRadius: Sizes.borderRadius,
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    marginBottom: Sizes.md,
  },
  searchInput: {
    flex: 1,
    fontSize: Sizes.fontSize.md,
    color: Colors.text,
    marginLeft: Sizes.sm,
  },
  filtersContainer: {
    flexDirection: 'row',
    marginBottom: Sizes.md,
    gap: Sizes.sm,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.sm,
    borderRadius: Sizes.borderRadius,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  activeFilter: {
    backgroundColor: Colors.primary,
  },
  filterText: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.primary,
    marginLeft: Sizes.xs,
  },
  activeFilterText: {
    color: Colors.white,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  clearButtonText: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.error,
    marginLeft: Sizes.xs,
  },
  listContainer: {
    padding: Sizes.lg,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.md,
    marginBottom: Sizes.md,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  itemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemThumbnail: {
    width: 50,
    height: 50,
    borderRadius: Sizes.borderRadiusSmall,
    backgroundColor: Colors.lightGray,
  },
  videoThumbnail: {
    width: 50,
    height: 50,
    borderRadius: Sizes.borderRadiusSmall,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: Sizes.md,
  },
  itemFilename: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  itemDate: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Sizes.xs,
  },
  itemStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemStatusText: {
    fontSize: Sizes.fontSize.sm,
    fontWeight: 'bold',
    marginLeft: Sizes.xs,
  },
  itemConfidence: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    marginLeft: Sizes.xs,
  },
  deleteButton: {
    padding: Sizes.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Sizes.xl,
  },
  emptyStateTitle: {
    fontSize: Sizes.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Sizes.lg,
    marginBottom: Sizes.sm,
  },
  emptyStateText: {
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Sizes.xl,
  },
  uploadButton: {
    backgroundColor: Colors.primary,
    borderRadius: Sizes.borderRadius,
    paddingHorizontal: Sizes.xl,
    paddingVertical: Sizes.md,
  },
  uploadButtonText: {
    color: Colors.white,
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
  },
});

export default HistoryScreen;
