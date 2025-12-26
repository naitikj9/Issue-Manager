import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../src/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const STATUSES = ['Open', 'In Progress', 'Resolved'];

interface Issue {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  image: string | null;
  author_name: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export default function IssueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, user } = useAuth();
  const router = useRouter();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const fetchIssue = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/issues/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIssue(response.data);
      setSelectedStatus(response.data.status);
      setRemarks(response.data.remarks || '');
    } catch (error) {
      console.error('Error fetching issue:', error);
      Alert.alert('Error', 'Failed to load issue details');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!issue) return;
    
    setUpdating(true);
    try {
      await axios.put(
        `${API_URL}/api/issues/${id}`,
        { status: selectedStatus, remarks },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Alert.alert('Success', 'Issue updated successfully');
      fetchIssue();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update issue');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Issue',
      'Are you sure you want to delete this issue? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/api/issues/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              Alert.alert('Success', 'Issue deleted successfully');
              router.back();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.error || 'Failed to delete issue');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open':
        return '#e74c3c';
      case 'In Progress':
        return '#f39c12';
      case 'Resolved':
        return '#27ae60';
      default:
        return '#888';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Electrical':
        return 'flash';
      case 'Water':
        return 'water';
      case 'Internet':
        return 'wifi';
      case 'Infrastructure':
        return 'construct';
      default:
        return 'help-circle';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4a90d9" />
      </View>
    );
  }

  if (!issue) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Issue not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {issue.image && (
        <Image source={{ uri: issue.image }} style={styles.issueImage} />
      )}

      <View style={styles.header}>
        <View style={styles.badges}>
          <View style={styles.categoryBadge}>
            <Ionicons name={getCategoryIcon(issue.category) as any} size={16} color="#4a90d9" />
            <Text style={styles.categoryText}>{issue.category}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) + '20' }]}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(issue.status) }]} />
            <Text style={[styles.statusText, { color: getStatusColor(issue.status) }]}>
              {issue.status}
            </Text>
          </View>
        </View>
        <Text style={styles.title}>{issue.title}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{issue.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailRow}>
          <Ionicons name="person-outline" size={18} color="#888" />
          <Text style={styles.detailText}>Reported by: {issue.author_name}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={18} color="#888" />
          <Text style={styles.detailText}>
            Created: {new Date(issue.createdAt).toLocaleString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={18} color="#888" />
          <Text style={styles.detailText}>
            Updated: {new Date(issue.updatedAt).toLocaleString()}
          </Text>
        </View>
      </View>

      {issue.remarks && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Admin Remarks</Text>
          <View style={styles.remarksBox}>
            <Text style={styles.remarksText}>{issue.remarks}</Text>
          </View>
        </View>
      )}

      {user?.role === 'admin' && (
        <View style={styles.adminSection}>
          <Text style={styles.sectionTitle}>Admin Controls</Text>
          
          <Text style={styles.label}>Update Status</Text>
          <View style={styles.statusButtons}>
            {STATUSES.map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusButton,
                  selectedStatus === status && { backgroundColor: getStatusColor(status) },
                ]}
                onPress={() => setSelectedStatus(status)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    selectedStatus === status && { color: '#fff' },
                  ]}
                >
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Remarks</Text>
          <TextInput
            style={styles.remarksInput}
            placeholder="Add remarks..."
            placeholderTextColor="#666"
            value={remarks}
            onChangeText={setRemarks}
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity
            style={[styles.updateButton, updating && styles.updateButtonDisabled]}
            onPress={handleUpdate}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.updateButtonText}>Update Issue</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash" size={20} color="#fff" />
            <Text style={styles.deleteButtonText}>Delete Issue</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  content: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0f0f1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 16,
  },
  issueImage: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    marginBottom: 20,
  },
  header: {
    marginBottom: 24,
  },
  badges: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4a90d920',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 8,
  },
  categoryText: {
    color: '#4a90d9',
    fontSize: 13,
    marginLeft: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 13,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    lineHeight: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  description: {
    fontSize: 16,
    color: '#ccc',
    lineHeight: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    color: '#888',
    fontSize: 14,
    marginLeft: 12,
  },
  remarksBox: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4a90d9',
  },
  remarksText: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 22,
  },
  adminSection: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
  },
  label: {
    fontSize: 13,
    color: '#888',
    marginBottom: 10,
    marginTop: 16,
  },
  statusButtons: {
    flexDirection: 'row',
  },
  statusButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#0f0f1a',
    borderRadius: 10,
    marginRight: 8,
    alignItems: 'center',
  },
  statusButtonText: {
    color: '#888',
    fontSize: 13,
  },
  remarksInput: {
    backgroundColor: '#0f0f1a',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  updateButton: {
    flexDirection: 'row',
    backgroundColor: '#4a90d9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  updateButtonDisabled: {
    opacity: 0.7,
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  deleteButton: {
    flexDirection: 'row',
    backgroundColor: '#e74c3c',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
