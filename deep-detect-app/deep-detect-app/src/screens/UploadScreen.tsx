import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';

import { Colors } from '../constants/colors';
import { Sizes } from '../constants/sizes';
import { API_CONFIG } from '../constants/api';
import { DetectionService } from '../services/detectionService';
import { HistoryService } from '../services/historyService';
import { useAuth } from '../contexts/AuthContext';
import { DetectionResult } from '../types';

type UploadTab = 'general' | 'image' | 'record';

const UploadScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<UploadTab>('general');
  const [selectedFile, setSelectedFile] = useState<{
    uri: string;
    type: 'image' | 'video';
    name: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  const navigation = useNavigation<NavigationProp<any>>();
  const { user } = useAuth();

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedFile({
          uri: asset.uri,
          type: 'image',
          name: asset.fileName || 'image.jpg',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const pickVideo = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedFile({
          uri: asset.uri,
          type: 'video',
          name: asset.fileName || 'video.mp4',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick video');
    }
  };

  const recordVideo = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is needed to record videos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedFile({
          uri: asset.uri,
          type: 'video',
          name: asset.fileName || 'recorded_video.mp4',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to record video');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !user) {
      Alert.alert('Error', 'Please select a file first');
      return;
    }

    try {
      setUploading(true);

      // Check file size
      const maxSize = selectedFile.type === 'image' 
        ? API_CONFIG.MAX_FILE_SIZE.IMAGE 
        : API_CONFIG.MAX_FILE_SIZE.VIDEO;

      // Note: In a real app, you'd check the actual file size here
      // For now, we'll proceed with the upload

      // Call detection service
      const prediction = selectedFile.type === 'image'
        ? await DetectionService.predictImage(selectedFile.uri)
        : await DetectionService.predictVideo(selectedFile.uri);

      // Create detection result
      const result: DetectionResult = {
        id: Date.now().toString(),
        filename: selectedFile.name,
        fileType: selectedFile.type,
        fileUri: selectedFile.uri,
        prediction: prediction.prediction,
        confidence: prediction.confidence,
        classProbabilities: prediction.class_probabilities,
        timestamp: new Date(),
        userId: user.uid,
      };

      // Save to history
      await HistoryService.saveResult(result);

      // Navigate to result screen
      navigation.navigate('Result', { result });

      // Clear selected file
      setSelectedFile(null);
    } catch (error: any) {
      Alert.alert('Upload Failed', error.message);
    } finally {
      setUploading(false);
    }
  };

  const renderTabButton = (tab: UploadTab, title: string, icon: keyof typeof Ionicons.glyphMap) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === tab && styles.activeTab]}
      onPress={() => setActiveTab(tab)}
    >
      <Ionicons 
        name={icon} 
        size={Sizes.iconSize} 
        color={activeTab === tab ? Colors.primary : Colors.gray} 
      />
      <Text style={[
        styles.tabText, 
        activeTab === tab && styles.activeTabText
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <View style={styles.tabContent}>
            <Text style={styles.tabTitle}>Upload Any Media</Text>
            <Text style={styles.tabDescription}>
              Choose from your gallery or record a new video
            </Text>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                <Ionicons name="image-outline" size={32} color={Colors.primary} />
                <Text style={styles.uploadButtonText}>Pick Image</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.uploadButton} onPress={pickVideo}>
                <Ionicons name="videocam-outline" size={32} color={Colors.primary} />
                <Text style={styles.uploadButtonText}>Pick Video</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'image':
        return (
          <View style={styles.tabContent}>
            <Text style={styles.tabTitle}>Upload Image</Text>
            <Text style={styles.tabDescription}>
              Select an image from your gallery for deepfake detection
            </Text>
            
            <TouchableOpacity style={styles.primaryUploadButton} onPress={pickImage}>
              <Ionicons name="image" size={48} color={Colors.white} />
              <Text style={styles.primaryUploadButtonText}>Select Image</Text>
            </TouchableOpacity>
          </View>
        );

      case 'record':
        return (
          <View style={styles.tabContent}>
            <Text style={styles.tabTitle}>Record Video</Text>
            <Text style={styles.tabDescription}>
              Record a new video using your camera for analysis
            </Text>
            
            <TouchableOpacity style={styles.primaryUploadButton} onPress={recordVideo}>
              <Ionicons name="videocam" size={48} color={Colors.white} />
              <Text style={styles.primaryUploadButtonText}>Record Video</Text>
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Upload Media</Text>
        <Text style={styles.subtitle}>
          Upload images or videos for deepfake detection
        </Text>
      </View>

      <View style={styles.tabContainer}>
        {renderTabButton('general', 'Any Media', 'cloud-upload-outline')}
        {renderTabButton('image', 'Image', 'image-outline')}
        {renderTabButton('record', 'Record', 'videocam-outline')}
      </View>

      {renderTabContent()}

      {selectedFile && (
        <View style={styles.selectedFileContainer}>
          <View style={styles.selectedFileHeader}>
            <Ionicons 
              name={selectedFile.type === 'image' ? 'image' : 'videocam'} 
              size={24} 
              color={Colors.primary} 
            />
            <Text style={styles.selectedFileName}>{selectedFile.name}</Text>
          </View>
          
          <TouchableOpacity
            style={[styles.analyzeButton, uploading && styles.disabledButton]}
            onPress={handleUpload}
            disabled={uploading}
          >
            <Text style={styles.analyzeButtonText}>
              {uploading ? 'Analyzing...' : 'Analyze for Deepfakes'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
  title: {
    fontSize: Sizes.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  subtitle: {
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    marginHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.xs,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Sizes.md,
    paddingHorizontal: Sizes.sm,
    borderRadius: Sizes.borderRadiusSmall,
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.gray,
    marginLeft: Sizes.xs,
  },
  activeTabText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  tabContent: {
    padding: Sizes.lg,
    backgroundColor: Colors.white,
    marginHorizontal: Sizes.lg,
    marginBottom: Sizes.lg,
    borderRadius: Sizes.borderRadiusLarge,
    alignItems: 'center',
  },
  tabTitle: {
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  tabDescription: {
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Sizes.xl,
    lineHeight: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: Sizes.md,
  },
  uploadButton: {
    flex: 1,
    backgroundColor: Colors.lightGray,
    borderRadius: Sizes.borderRadius,
    padding: Sizes.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  uploadButtonText: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.primary,
    marginTop: Sizes.sm,
    fontWeight: 'bold',
  },
  primaryUploadButton: {
    backgroundColor: Colors.primary,
    borderRadius: Sizes.borderRadiusLarge,
    padding: Sizes.xl,
    alignItems: 'center',
    width: '100%',
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryUploadButtonText: {
    color: Colors.white,
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    marginTop: Sizes.sm,
  },
  selectedFileContainer: {
    margin: Sizes.lg,
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadiusLarge,
    padding: Sizes.lg,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedFileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.lg,
  },
  selectedFileName: {
    fontSize: Sizes.fontSize.md,
    color: Colors.text,
    marginLeft: Sizes.sm,
    flex: 1,
  },
  analyzeButton: {
    backgroundColor: Colors.primary,
    borderRadius: Sizes.borderRadius,
    paddingVertical: Sizes.md,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: Colors.gray,
  },
  analyzeButtonText: {
    color: Colors.white,
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
  },
});

export default UploadScreen;
