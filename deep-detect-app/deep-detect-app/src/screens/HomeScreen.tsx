import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../constants/colors';
import { Sizes } from '../constants/sizes';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  const navigateToUpload = () => {
    navigation.navigate('Upload' as never);
  };

  const navigateToHistory = () => {
    navigation.navigate('History' as never);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Welcome back, {user?.displayName || 'User'}!
        </Text>
        <Text style={styles.subtitle}>
          Detect deepfakes with advanced AI technology
        </Text>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionCard} onPress={navigateToUpload}>
          <View style={styles.actionIcon}>
            <Ionicons name="cloud-upload" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.actionTitle}>Upload Media</Text>
          <Text style={styles.actionDescription}>
            Upload images or videos for deepfake detection
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={navigateToHistory}>
          <View style={styles.actionIcon}>
            <Ionicons name="time" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.actionTitle}>View History</Text>
          <Text style={styles.actionDescription}>
            Check your previous detection results
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>Features</Text>
        
        <View style={styles.featureItem}>
          <Ionicons name="shield-checkmark" size={24} color={Colors.success} />
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>AI-Powered Detection</Text>
            <Text style={styles.featureDescription}>
              Advanced EfficientNet-B0 model for accurate deepfake detection
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <Ionicons name="images" size={24} color={Colors.primary} />
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Multiple Formats</Text>
            <Text style={styles.featureDescription}>
              Support for both images and videos up to 50MB
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <Ionicons name="cloud" size={24} color={Colors.warning} />
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Cloud Storage</Text>
            <Text style={styles.featureDescription}>
              Secure cloud storage with offline access
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <Ionicons name="analytics" size={24} color={Colors.error} />
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Detailed Analysis</Text>
            <Text style={styles.featureDescription}>
              Get confidence scores and probability breakdowns
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>How It Works</Text>
        <View style={styles.stepsContainer}>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <Text style={styles.stepText}>Upload your media</Text>
          </View>
          
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <Text style={styles.stepText}>AI analyzes content</Text>
          </View>
          
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <Text style={styles.stepText}>Get results instantly</Text>
          </View>
        </View>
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
    padding: Sizes.lg,
    backgroundColor: Colors.white,
    marginBottom: Sizes.md,
  },
  welcomeText: {
    fontSize: Sizes.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  subtitle: {
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
    gap: Sizes.md,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadiusLarge,
    padding: Sizes.lg,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.md,
  },
  actionTitle: {
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
    textAlign: 'center',
  },
  actionDescription: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  featuresSection: {
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
  },
  sectionTitle: {
    fontSize: Sizes.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.lg,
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
  featureText: {
    flex: 1,
    marginLeft: Sizes.md,
  },
  featureTitle: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  featureDescription: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  statsSection: {
    paddingHorizontal: Sizes.lg,
    marginBottom: Sizes.xl,
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  step: {
    flex: 1,
    alignItems: 'center',
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Sizes.sm,
  },
  stepNumberText: {
    color: Colors.white,
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
  },
  stepText: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

export default HomeScreen;
