import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
  Alert,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Contact {
  id: string;
  name: string;
  phone: string;
  role: string;
  icon: AppIconName;
  description: string;
}

const FIXED_CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'Dispatch Central',
    phone: '+33 1 23 45 67 89',
    role: 'Coordination',
    icon: 'phone.connection',
    description: 'Centre de coordination des transports exceptionnels'
  },
  {
    id: '2',
    name: 'Service Technique',
    phone: '+33 1 23 45 67 90',
    role: 'Maintenance',
    icon: 'wrench.fill',
    description: 'Support technique et dépannage sur route'
  },
  {
    id: '3',
    name: 'Urgences Route',
    phone: '+33 1 23 45 67 91',
    role: 'Incidents',
    icon: 'exclamationmark.triangle.fill',
    description: 'Gestion des incidents et signalisation'
  },
  {
    id: '4',
    name: 'Police Route',
    phone: '17',
    role: 'Sécurité',
    icon: 'shield.fill',
    description: 'Forces de l\'ordre et sécurité routière'
  },
  {
    id: '5',
    name: 'SNCF Travaux',
    phone: '+33 1 23 45 67 92',
    role: 'Passages à niveau',
    icon: 'tram.fill',
    description: 'Coordination passages à niveau et voies ferrées'
  },
  {
    id: '6',
    name: 'Pompiers',
    phone: '18',
    role: 'Urgences',
    icon: 'flame.fill',
    description: 'Services de secours d\'urgence'
  },
  {
    id: '7',
    name: 'SAMU',
    phone: '15',
    role: 'Médical',
    icon: 'cross.case.fill',
    description: 'Urgences médicales et premiers secours'
  },
];

export default function TabTwoScreen() {
  const colorScheme = useColorScheme();

  const makePhoneCall = (phone: string, name: string) => {
    Alert.alert(
      `Appeler ${name}`,
      `Voulez-vous appeler le ${phone} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Appeler',
          onPress: () => {
            Linking.openURL(`tel:${phone}`).catch(err => {
              Alert.alert('Erreur', 'Impossible de passer l\'appel');
              console.error('Erreur appel:', err);
            });
          }
        }
      ]
    );
  };

  const getIconBackgroundColor = (role: string) => {
    switch (role) {
      case 'Coordination': return '#2196F3';
      case 'Maintenance': return '#FF9800';
      case 'Incidents': return '#F44336';
      case 'Sécurité': return '#3F51B5';
      case 'Passages à niveau': return '#9C27B0';
      case 'Urgences': return '#F44336';
      case 'Médical': return '#4CAF50';
      default: return '#757575';
    }
  };

  const renderContact = ({ item }: { item: Contact }) => (
    <ThemedView style={styles.contactCard}>
      <View style={styles.contactHeader}>
        <View style={[styles.iconContainer, { backgroundColor: getIconBackgroundColor(item.role) }]}>
          <AppIcon name={item.icon} size={24} color="white" />
        </View>
        <View style={styles.contactInfo}>
          <ThemedText style={styles.contactName} type="defaultSemiBold">
            {item.name}
          </ThemedText>
          <ThemedText style={[styles.contactRole, { color: Colors[colorScheme ?? 'light'].tint }]} type="default">
            {item.role}
          </ThemedText>
          <ThemedText style={styles.contactDescription} type="default">
            {item.description}
          </ThemedText>
          <View style={styles.phoneContainer}>
            <AppIcon name="phone.fill" size={14} color="#4CAF50" />
            <Text style={styles.contactPhone}>{item.phone}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.callButton}
          onPress={() => makePhoneCall(item.phone, item.name)}
        >
          <AppIcon name="phone.fill" size={20} color="#4CAF50" />
        </TouchableOpacity>
      </View>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <ThemedText type="title">Contacts Utiles</ThemedText>
          <ThemedText type="default" style={styles.subtitle}>
            Services d&apos;assistance et d&apos;urgence
          </ThemedText>
        </View>
      </View>

      <FlatList
        data={FIXED_CONTACTS}
        renderItem={renderContact}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Bannière d'urgence */}
      <View style={styles.footer}>
        <ThemedView style={styles.emergencyBanner}>
          <AppIcon name="exclamationmark.triangle.fill" size={18} color="#F44336" />
          <ThemedText style={styles.emergencyText} type="defaultSemiBold">
            En cas d&apos;urgence vitale, composez le 112
          </ThemedText>
        </ThemedView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  header: { gap: 4 },
  subtitle: { opacity: 0.7 },
  listContent: { padding: 16, paddingBottom: 100 },
  contactCard: {
    borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  contactHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  iconContainer: {
    width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16,
  },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 17, marginBottom: 2 },
  contactRole: { fontSize: 14, marginBottom: 6 },
  contactDescription: { lineHeight: 18, marginBottom: 8, opacity: 0.7, fontSize: 13 },
  phoneContainer: { flexDirection: 'row', alignItems: 'center' },
  contactPhone: { fontSize: 15, color: '#4CAF50', fontWeight: '600', marginLeft: 6, fontFamily: 'monospace' },
  callButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#e8f5e8', justifyContent: 'center', alignItems: 'center' },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 34,
  },
  emergencyBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#ffebee', padding: 12, borderRadius: 12,
    borderLeftWidth: 4, borderLeftColor: '#F44336',
  },
  emergencyText: { color: '#F44336', marginLeft: 8, fontSize: 14 },
});
