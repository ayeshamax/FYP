import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../constants/colors';
import { Sizes } from '../constants/sizes';
import { DetectionResult } from '../types';

const { width } = Dimensions.get('window');

const ResultScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { result } = route.params as { result: DetectionResult };

  const isReal = result.prediction === 'real';
  const confidencePercentage = Math.round(result.confidence * 100);

  const getStatusColor = () => {
    return isReal ? Colors.success : Colors.error;
  };

  const getStatusIcon = () => {
    return isReal ? 'checkmark-circle' : 'close-circle';
  };

  const getStatusText = () => {
    return isReal ? 'REAL' : 'FAKE';
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
          <Ionicons name={getStatusIcon()} size={32} color={Colors.white} />
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>
        
        <Text style={styles.filename}>{result.filename}</Text>
        <Text style={styles.timestamp}>{formatDate(result.timestamp)}</Text>
      </View>

      {result.fileType === 'image' && (
        <View style={styles.mediaContainer}>
          <Image source={{ uri: result.fileUri }} style={styles.mediaPreview} />
        </View>
      )}

      <View style={styles.resultsContainer}>
        <View style={styles.confidenceSection}>
          <Text style={styles.sectionTitle}>Confidence Score</Text>
          <View style={styles.confidenceMeter}>
            <View style={styles.confidenceBar}>
              <View 
                style={[
                  styles.confidenceFill, 
                  { 
                    width: `${confidencePercentage}%`,
                    backgroundColor: getStatusColor(),
                  }
                ]} 
              />
            </View>
            <Text style={styles.confidenceText}>{confidencePercentage}%</Text>
          </View>
        </View>

        <View style={styles.probabilitiesSection}>
          <Text style={styles.sectionTitle}>Detailed Analysis</Text>
          
          <View style={styles.probabilityItem}>
            <View style={styles.probabilityHeader}>
              <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
              <Text style={styles.probabilityLabel}>Real</Text>
            </View>
            <View style={styles.probabilityBar}>
              <View 
                style={[
                  styles.probabilityFill, 
                  { 
                    width: `${Math.round(result.classProbabilities.real * 100)}%`,
                    backgroundColor: Colors.success,
                  }
                ]} 
              />
            </View>
            <Text style={styles.probabilityText}>
              {Math.round(result.classProbabilities.real * 100)}%
            </Text>
          </View>

          <View style={styles.probabilityItem}>
            <View style={styles.probabilityHeader}>
              <Ionicons name="close-circle" size={20} color={Colors.error} />
              <Text style={styles.probabilityLabel}>Fake</Text>
            </View>
            <View style={styles.probabilityBar}>
              <View 
                style={[
                  styles.probabilityFill, 
                  { 
                    width: `${Math.round(result.classProbabilities.fake * 100)}%`,
                    backgroundColor: Colors.error,
                  }
                ]} 
              />
            </View>
            <Text style={styles.probabilityText}>
              {Math.round(result.classProbabilities.fake * 100)}%
            </Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Analysis Information</Text>
          
          <View style={styles.infoItem}>
            <Ionicons name="document-text" size={20} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>File Type</Text>
              <Text style={styles.infoValue}>
                {result.fileType === 'image' ? 'Image' : 'Video'}
              </Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="time" size={20} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Analysis Time</Text>
              <Text style={styles.infoValue}>{formatDate(result.timestamp)}</Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="shield-checkmark" size={20} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Model Used</Text>
              <Text style={styles.infoValue}>EfficientNet-B0</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color={Colors.primary} />
          <Text style={styles.actionButtonText}>Back to Upload</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.primaryActionButton]}
          onPress={() => navigation.navigate('History' as never)}
        >
          <Ionicons name="time" size={20} color={Colors.white} />
          <Text style={[styles.actionButtonText, styles.primaryActionButtonText]}>
            View History
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'center',
    padding: Sizes.lg,
    backgroundColor: Colors.white,
    marginBottom: Sizes.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    borderRadius: Sizes.borderRadiusLarge,
    marginBottom: Sizes.md,
  },
  statusText: {
    color: Colors.white,
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    marginLeft: Sizes.sm,
  },
  filename: {
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
    textAlign: 'center',
  },
  timestamp: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
  },
  mediaContainer: {
    marginHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
    borderRadius: Sizes.borderRadiusLarge,
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mediaPreview: {
    width: '100%',
    height: 200,
    backgroundColor: Colors.lightGray,
  },
  resultsContainer: {
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
  },
  sectionTitle: {
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.md,
  },
  confidenceSection: {
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadiusLarge,
    padding: Sizes.lg,
    marginBottom: Sizes.lg,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  confidenceMeter: {
    alignItems: 'center',
  },
  confidenceBar: {
    width: '100%',
    height: 20,
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: Sizes.sm,
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 10,
  },
  confidenceText: {
    fontSize: Sizes.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  probabilitiesSection: {
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadiusLarge,
    padding: Sizes.lg,
    marginBottom: Sizes.lg,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  probabilityItem: {
    marginBottom: Sizes.lg,
  },
  probabilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.sm,
  },
  probabilityLabel: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
    marginLeft: Sizes.sm,
  },
  probabilityBar: {
    height: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: Sizes.xs,
  },
  probabilityFill: {
    height: '100%',
    borderRadius: 6,
  },
  probabilityText: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'right',
  },
  infoSection: {
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadiusLarge,
    padding: Sizes.lg,
    marginBottom: Sizes.lg,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.lg,
  },
  infoContent: {
    flex: 1,
    marginLeft: Sizes.md,
  },
  infoLabel: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Sizes.xs,
  },
  infoValue: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Sizes.lg,
    paddingBottom: Sizes.xl,
    gap: Sizes.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Sizes.md,
    borderRadius: Sizes.borderRadius,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  primaryActionButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  actionButtonText: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: Sizes.sm,
  },
  primaryActionButtonText: {
    color: Colors.white,
  },
});

export default ResultScreen;
