import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../constants/colors';
import { Sizes } from '../constants/sizes';

const LoadingScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Ionicons name="shield-checkmark" size={80} color={Colors.primary} />
        <Text style={styles.title}>DeepDetect</Text>
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
        <Text style={styles.subtitle}>Loading...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  title: {
    fontSize: Sizes.fontSize.xxxl,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: Sizes.lg,
    marginBottom: Sizes.xl,
  },
  loader: {
    marginBottom: Sizes.lg,
  },
  subtitle: {
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
  },
});

export default LoadingScreen;
