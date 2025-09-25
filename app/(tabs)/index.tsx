import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, useFocusEffect } from 'expo-router';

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

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadObstacles = useCallback(async () => {
    try {
      const storedObstacles = await AsyncStorage.getItem('obstacles');
      if (storedObstacles) {
        setObstacles(JSON.parse(storedObstacles));
      } else {
        setObstacles([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des obstacles:', error);
      Alert.alert('Erreur', 'Impossible de charger les obstacles');
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadObstacles();
    setRefreshing(false);
  }, [loadObstacles]);

  useFocusEffect(
    useCallback(() => {
      loadObstacles();
    }, [loadObstacles])
  );

  useEffect(() => {
    loadObstacles();
  }, [loadObstacles]);

  const deleteObstacle = (id: string) => {
    Alert.alert(
      'Supprimer l\'obstacle',
      'Êtes-vous sûr de vouloir supprimer cet obstacle ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => confirmDelete(id)
        }
      ]
    );
  };

  const confirmDelete = async (id: string) => {
    try {
      const updatedObstacles = obstacles.filter(obstacle => obstacle.id !== id);
      setObstacles(updatedObstacles);
      await AsyncStorage.setItem('obstacles', JSON.stringify(updatedObstacles));
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      Alert.alert('Erreur', 'Impossible de supprimer l\'obstacle');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderObstacle = ({ item }: { item: Obstacle }) => (
    <TouchableOpacity
      onPress={() => router.push(`/(tabs)/obstacle/${item.id}`)}
      activeOpacity={0.7}
    >
      <ThemedView style={styles.obstacleCard}>
        <View style={styles.obstacleHeader}>
          <View style={[styles.obstacleIconContainer, { backgroundColor: Colors[colorScheme ?? 'light'].tint + '20' }]}>
            <AppIcon
              name={getObstacleIcon(item.type)}
              size={24}
              color={Colors[colorScheme ?? 'light'].tint}
            />
          </View>
          <View style={styles.obstacleInfo}>
            <ThemedText style={styles.obstacleTitle} type="defaultSemiBold">
              {item.type}
            </ThemedText>
            <ThemedText style={styles.obstacleDescription}>
              {item.description}
            </ThemedText>
            {!!item.latitude && !!item.longitude && (
              <View style={styles.coordinatesContainer}>
                <AppIcon name="location.fill" size={12} color={Colors[colorScheme ?? 'light'].tint} />
                <ThemedText style={[styles.coordinates, { color: Colors[colorScheme ?? 'light'].tint }]}>
                  {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
                </ThemedText>
              </View>
            )}
            <ThemedText style={styles.obstacleDate} type="default">
              {formatDate(item.dateAdded)}
            </ThemedText>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteObstacle(item.id)}
          >
            <AppIcon name="trash.fill" size={20} color="#ff4444" />
          </TouchableOpacity>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <ThemedText type="title">Obstacles du Parcours</ThemedText>
          <ThemedText type="default" style={styles.subtitle}>
            {obstacles.length} obstacle(s) enregistré(s)
          </ThemedText>
        </View>
      </View>

      {obstacles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AppIcon name="exclamationmark.triangle" size={64} color="#ccc" />
          <ThemedText style={styles.emptyTitle} type="subtitle">
            Aucun obstacle enregistré
          </ThemedText>
          <ThemedText style={styles.emptyText}>
            Utilisez le bouton + pour enregistrer votre premier obstacle du parcours
          </ThemedText>

          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
            onPress={() => router.push('/(tabs)/obstacle/add-obstacle')}
          >
            <AppIcon name="plus" size={20} color="white" />
            <Text style={styles.addButtonText}>Ajouter un obstacle</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={obstacles}
          renderItem={renderObstacle}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors[colorScheme ?? 'light'].tint}
            />
          }
        />
      )}

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
        onPress={() => router.push('/(tabs)/obstacle/add-obstacle')}
      >
        <AppIcon name="plus" size={28} color="white" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  header: { gap: 4 },
  subtitle: { opacity: 0.7 },
  listContent: { padding: 16, paddingBottom: 100 },
  obstacleCard: {
    borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  obstacleHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  obstacleIconContainer: {
    width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  obstacleInfo: { flex: 1 },
  obstacleTitle: { fontSize: 17, marginBottom: 4 },
  obstacleDescription: { fontSize: 15, lineHeight: 20, marginBottom: 8, opacity: 0.8 },
  coordinatesContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  coordinates: { fontSize: 12, fontFamily: 'monospace', marginLeft: 4 },
  obstacleDate: { opacity: 0.6, fontSize: 12 },
  deleteButton: { padding: 8, borderRadius: 20, backgroundColor: '#ffebee', marginLeft: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyTitle: { marginTop: 16, textAlign: 'center' },
  emptyText: { marginTop: 8, textAlign: 'center', opacity: 0.7, lineHeight: 22 },
  addButton: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 25, marginTop: 24,
  },
  addButtonText: { color: 'white', fontWeight: '600', marginLeft: 8, fontSize: 16 },
  fab: {
    position: 'absolute', bottom: 34, right: 20, width: 56, height: 56,
    borderRadius: 28, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
  },
});
