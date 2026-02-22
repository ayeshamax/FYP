import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../constants/colors';
import { Sizes } from '../constants/sizes';
import { useAuth } from '../contexts/AuthContext';
import { HistoryService } from '../services/historyService';

const ProfileScreen: React.FC = () => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [loading, setLoading] = useState(false);

  const { user, signOut } = useAuth();

  const handleEditProfile = () => {
    setEditName(user?.displayName || '');
    setShowEditModal(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Please enter a valid name');
      return;
    }

    try {
      setLoading(true);
      // In a real app, you would update the user's profile in Firestore here
      // For now, we'll just show a success message
      Alert.alert('Success', 'Profile updated successfully');
      setShowEditModal(false);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error: any) {
              Alert.alert('Error', 'Failed to logout');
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
      'Are you sure you want to clear all your detection history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await HistoryService.clearHistory(user.uid);
              Alert.alert('Success', 'History cleared successfully');
            } catch (error: any) {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This will permanently delete all your data and cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Account Deletion',
              'Account deletion is not implemented in this demo. In a real app, this would delete your account and all associated data.',
              [{ text: 'OK' }]
            );
          },
        },
      ]
    );
  };

  const renderProfileItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    destructive?: boolean
  ) => (
    <TouchableOpacity
      style={styles.profileItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.profileItemLeft}>
        <View style={[
          styles.profileItemIcon,
          destructive && styles.destructiveIcon
        ]}>
          <Ionicons 
            name={icon} 
            size={Sizes.iconSize} 
            color={destructive ? Colors.error : Colors.primary} 
          />
        </View>
        <View style={styles.profileItemText}>
          <Text style={[
            styles.profileItemTitle,
            destructive && styles.destructiveText
          ]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={styles.profileItemSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      {onPress && (
        <Ionicons 
          name="chevron-forward" 
          size={Sizes.iconSize} 
          color={Colors.gray} 
        />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={Colors.primary} />
          </View>
        </View>
        
        <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        {renderProfileItem(
          'person-outline',
          'Edit Profile',
          'Update your personal information',
          handleEditProfile
        )}
        
        {renderProfileItem(
          'shield-checkmark-outline',
          'Privacy & Security',
          'Manage your privacy settings',
          () => Alert.alert('Privacy', 'Privacy settings not implemented in demo')
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        
        {renderProfileItem(
          'time-outline',
          'Detection History',
          'View your analysis history',
          () => Alert.alert('History', 'History screen is accessible from the bottom tab')
        )}
        
        {renderProfileItem(
          'trash-outline',
          'Clear History',
          'Delete all detection results',
          handleClearHistory,
          true
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        {renderProfileItem(
          'help-circle-outline',
          'Help & Support',
          'Get help and contact support',
          () => Alert.alert('Support', 'Support not implemented in demo')
        )}
        
        {renderProfileItem(
          'information-circle-outline',
          'About',
          'App version and information',
          () => Alert.alert('About', 'DeepDetect v1.0.0\nDeepfake Detection App')
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        
        {renderProfileItem(
          'log-out-outline',
          'Logout',
          'Sign out of your account',
          handleLogout,
          true
        )}
        
        {renderProfileItem(
          'trash-outline',
          'Delete Account',
          'Permanently delete your account',
          handleDeleteAccount,
          true
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          DeepDetect v1.0.0
        </Text>
        <Text style={styles.footerText}>
          Powered by EfficientNet-B0
        </Text>
      </View>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowEditModal(false)}
              style={styles.modalCancelButton}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            
            <Text style={styles.modalTitle}>Edit Profile</Text>
            
            <TouchableOpacity
              onPress={handleSaveProfile}
              style={styles.modalSaveButton}
              disabled={loading}
            >
              <Text style={styles.modalSaveText}>
                {loading ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Enter your full name"
                placeholderTextColor={Colors.gray}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={[styles.textInput, styles.disabledInput]}
                value={user?.email || ''}
                editable={false}
                placeholderTextColor={Colors.gray}
              />
              <Text style={styles.inputNote}>
                Email cannot be changed
              </Text>
            </View>
          </View>
        </View>
      </Modal>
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
    padding: Sizes.xl,
    backgroundColor: Colors.white,
    marginBottom: Sizes.md,
  },
  avatarContainer: {
    marginBottom: Sizes.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: Sizes.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  userEmail: {
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
  },
  section: {
    backgroundColor: Colors.white,
    marginBottom: Sizes.md,
  },
  sectionTitle: {
    fontSize: Sizes.fontSize.sm,
    fontWeight: 'bold',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: Sizes.lg,
    paddingTop: Sizes.lg,
    paddingBottom: Sizes.sm,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  profileItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Sizes.md,
  },
  destructiveIcon: {
    backgroundColor: Colors.error + '20',
  },
  profileItemText: {
    flex: 1,
  },
  profileItemTitle: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  destructiveText: {
    color: Colors.error,
  },
  profileItemSubtitle: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
  },
  footer: {
    alignItems: 'center',
    padding: Sizes.xl,
  },
  footerText: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Sizes.xs,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalCancelButton: {
    padding: Sizes.sm,
  },
  modalCancelText: {
    fontSize: Sizes.fontSize.md,
    color: Colors.primary,
  },
  modalTitle: {
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalSaveButton: {
    padding: Sizes.sm,
  },
  modalSaveText: {
    fontSize: Sizes.fontSize.md,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
    padding: Sizes.lg,
  },
  inputContainer: {
    marginBottom: Sizes.lg,
  },
  inputLabel: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  textInput: {
    backgroundColor: Colors.white,
    borderRadius: Sizes.borderRadius,
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.md,
    fontSize: Sizes.fontSize.md,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  disabledInput: {
    backgroundColor: Colors.lightGray,
    color: Colors.textSecondary,
  },
  inputNote: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Sizes.xs,
  },
});

export default ProfileScreen;
