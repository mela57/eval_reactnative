import { Text, View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Obstacle {
  id: string;
  type: string;
  description: string;
  dateAdded: string;
  latitude?: number;
  longitude?: number;
}

const getObstacleIcon = (type: string): AppIconName => {
  switch (type) {
    case 'Feu tricolore à démonter': return 'lightbulb.fill';
    case 'Route à couper': return 'road.lanes';
    case 'Personne à appeler': return 'phone.fill';
    case 'Voie ferrée à traverser': return 'tram.fill';
    case 'Travaux en cours': return 'hammer.fill';
    case 'Pont-bascule': return 'scalemass.fill';
    case 'Contrôle police': return 'shield.fill';
    case 'Péage spécial': return 'creditcard.fill';
    case 'Zone de livraison': return 'shippingbox.fill';
    default: return 'exclamationmark.triangle.fill';
  }
};

export default function ObstacleDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const [obstacle, setObstacle] = useState<Obstacle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadObstacleDetails();
  }, [id]);

  const loadObstacleDetails = async () => {
    try {
      const storedObstacles = await AsyncStorage.getItem('obstacles');
      if (storedObstacles) {
        const obstacles: Obstacle[] = JSON.parse(storedObstacles);
        const foundObstacle = obstacles.find((obs) => obs.id === id);
        setObstacle(foundObstacle || null);
      } else {
        setObstacle(null);
      }
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      Alert.alert('Erreur', 'Impossible de charger les détails de l\'obstacle');
    } finally {
      setLoading(false);
    }
  };

  const deleteObstacle = () => {
    Alert.alert(
      'Supprimer l\'obstacle',
      'Êtes-vous sûr de vouloir supprimer cet obstacle ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: confirmDelete }
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      const storedObstacles = await AsyncStorage.getItem('obstacles');
      if (storedObstacles) {
        const obstacles: Obstacle[] = JSON.parse(storedObstacles);
        const updatedObstacles = obstacles.filter((obs) => obs.id !== id);
        await AsyncStorage.setItem('obstacles', JSON.stringify(updatedObstacles));
        router.back();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      Alert.alert('Erreur', 'Impossible de supprimer l\'obstacle');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Chargement...' }} />
        <ThemedView style={styles.loadingContainer}>
          <ThemedText>Chargement des détails...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (!obstacle) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Obstacle introuvable' }} />
        <ThemedView style={styles.errorContainer}>
          <AppIcon name="exclamationmark.triangle" size={64} color="#ff4444" />
          <ThemedText style={styles.errorTitle} type="title">
            Obstacle introuvable
          </ThemedText>
          <ThemedText style={styles.errorText}>
            L&apos;obstacle demandé n&apos;existe plus ou a été supprimé.
          </ThemedText>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
            onPress={() => router.back()}
          >
            <ThemedText style={styles.backButtonText}>Retour</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Détails obstacle',
          headerRight: () => (
            <TouchableOpacity onPress={deleteObstacle} style={styles.deleteHeaderButton}>
              <AppIcon name="trash" size={20} color="#ff4444" />
            </TouchableOpacity>
          ),
        }}
      />

      <ThemedView style={styles.content}>
        {/* Header */}
        <ThemedView style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={[styles.iconContainer, { backgroundColor: Colors[colorScheme ?? 'light'].tint + '20' }]}>
              <AppIcon
                name={getObstacleIcon(obstacle.type)}
                size={32}
                color={Colors[colorScheme ?? 'light'].tint}
              />
            </View>
            <View style={styles.headerText}>
              <ThemedText style={styles.obstacleType} type="title">
                {obstacle.type}
              </ThemedText>
              <ThemedText style={styles.obstacleDate} type="default">
                Créé le {formatDate(obstacle.dateAdded)}
              </ThemedText>
            </View>
          </View>
        </ThemedView>

        {/* Description */}
        <ThemedView style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppIcon name="text.alignleft" size={20} color={Colors[colorScheme ?? 'light'].tint} />
            <ThemedText style={styles.sectionTitle} type="defaultSemiBold">
              Description
            </ThemedText>
          </View>
          <ThemedText style={styles.description}>
            {obstacle.description}
          </ThemedText>
        </ThemedView>

        {/* GPS */}
        {!!obstacle.latitude && !!obstacle.longitude && (
          <ThemedView style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppIcon name="location.fill" size={20} color={Colors[colorScheme ?? 'light'].tint} />
              <ThemedText style={styles.sectionTitle} type="defaultSemiBold">
                Position GPS
              </ThemedText>
            </View>
            <View style={styles.coordinatesContainer}>
              <View style={styles.coordinateRow}>
                <ThemedText style={styles.coordinateLabel} type="default">Latitude</ThemedText>
                <ThemedText style={styles.coordinateValue}>{obstacle.latitude.toFixed(6)}</ThemedText>
              </View>
              <View style={styles.coordinateRow}>
                <ThemedText style={styles.coordinateLabel} type="default">Longitude</ThemedText>
                <ThemedText style={styles.coordinateValue}>{obstacle.longitude.toFixed(6)}</ThemedText>
              </View>
            </View>
          </ThemedView>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={deleteObstacle}>
            <AppIcon name="trash.fill" size={20} color="white" />
            <Text style={styles.deleteButtonText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  errorTitle: { marginTop: 16, textAlign: 'center' },
  errorText: { marginTop: 8, textAlign: 'center', opacity: 0.7 },
  backButton: { marginTop: 24, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  backButtonText: { color: 'white', fontWeight: '600' },
  deleteHeaderButton: { padding: 8, marginRight: -8 },
  content: { flex: 1, padding: 16 },
  headerCard: {
    borderRadius: 16, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  headerContent: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: {
    width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginRight: 16,
  },
  headerText: { flex: 1 },
  obstacleType: { fontSize: 20, marginBottom: 4 },
  obstacleDate: { opacity: 0.7 },
  section: {
    borderRadius: 16, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, marginLeft: 8 },
  description: { fontSize: 15, lineHeight: 22 },
  coordinatesContainer: { gap: 8 },
  coordinateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  coordinateLabel: { opacity: 0.7 },
  coordinateValue: { fontFamily: 'monospace', fontSize: 14 },
  actions: { marginTop: 'auto', paddingTop: 16 },
  actionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 12, gap: 8 },
  deleteButton: { backgroundColor: '#ff4444' },
  deleteButtonText: { color: 'white', fontWeight: '600', fontSize: 16 },
});
