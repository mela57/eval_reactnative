import React, { useState ,useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { Picker } from '@react-native-picker/picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, Stack, useFocusEffect } from 'expo-router';

const OBSTACLE_TYPES = [
  'Feu tricolore à démonter',
  'Route à couper',
  'Personne à appeler',
  'Voie ferrée à traverser',
  'Travaux en cours',
  'Pont-bascule',
  'Contrôle police',
  'Péage spécial',
  'Zone de livraison',
  'Autre obstacle',
];

interface Obstacle {
  id: string;
  type: string;
  description: string;
  dateAdded: string;
  latitude?: number;
  longitude?: number;
}

type Coord = { latitude: number; longitude: number };

const getObstacleIcon = (type: string): AppIconName => {
  switch (type) {
    case 'Feu tricolore à démonter': return 'lightbulb.fill';
    case 'Route à couper': return 'road.lanes';
    case 'Personne à appeler': return 'phone.fill';
    case 'Voie ferrée à traverser': return 'tram.fill';
    case 'Travaux en cours': return 'hammer.fill';
    case 'Pont-bascule': return 'scale.3d';
    case 'Contrôle police': return 'shield.fill';
    case 'Péage spécial': return 'creditcard.fill';
    case 'Zone de livraison': return 'shippingbox.fill';
    default: return 'exclamationmark.triangle.fill';
  }
};


const validateCoordinates = (lat: string, lon: string): Coord | null => {
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lon);

  if (
    Number.isNaN(latitude) || Number.isNaN(longitude) ||
    latitude < -90 || latitude > 90 ||
    longitude < -180 || longitude > 180
  ) {
    return null;
  }
  return { latitude, longitude };
};

export default function AddObstacle() {
  const colorScheme = useColorScheme();
  const [obstacleType, setObstacleType] = useState(OBSTACLE_TYPES[0]);
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const resetForm = useCallback(() => {
  setObstacleType(OBSTACLE_TYPES[0]);
  setDescription('');
  setLatitude('');
  setLongitude('');
  setIsLoadingLocation(false);
  setIsSaving(false);
}, []);

useFocusEffect(
  useCallback(() => {
    resetForm();
    return () => {};
  }, [resetForm])
);

  const getCurrentLocation = async () => {
    try {
      setIsLoadingLocation(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission GPS requise',
          "L'accès à la localisation est nécessaire pour utiliser le GPS."
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLatitude(location.coords.latitude.toFixed(6));
      setLongitude(location.coords.longitude.toFixed(6));

      Alert.alert(
        '📍 Position GPS obtenue',
        `Coordonnées récupérées avec succès !\n\nPrécision: ${Math.round(location.coords.accuracy || 0)}m`
      );
    } catch (error) {
      console.error('Erreur GPS:', error);
      Alert.alert(
        '❌ Erreur GPS',
        "Impossible d'obtenir votre position.\n\n• Vérifiez que le GPS est activé\n• Assurez-vous d'être à l'extérieur"
      );
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const saveObstacle = async () => {
    if (!description.trim()) {
      Alert.alert('❌ Description requise', "Veuillez saisir une description pour l'obstacle.");
      return;
    }

    let coords: Coord | null = null;
    if (latitude.trim() && longitude.trim()) {
      const c = validateCoordinates(latitude, longitude);
      if (!c) {
        Alert.alert('❌ Coordonnées invalides', 'Vérifiez latitude et longitude.');
        return;
      }
      coords = c; 
    }

    setIsSaving(true);
    try {
      const newObstacle: Obstacle = {
        id: Date.now().toString(),
        type: obstacleType,
        description: description.trim(),
        dateAdded: new Date().toISOString(),
        ...(coords ?? {}), 
      };

      const existing = await AsyncStorage.getItem('obstacles');
      const obstacles: Obstacle[] = existing ? JSON.parse(existing) : [];

      obstacles.unshift(newObstacle);
      await AsyncStorage.setItem('obstacles', JSON.stringify(obstacles));

      Alert.alert(
        '✅ Obstacle enregistré !',
        "L'obstacle a été ajouté avec succès à votre parcours.",
        [
          {
            text: 'Ajouter un autre',
            onPress: () => {
              setDescription('');
              setLatitude('');
              setLongitude('');
            }
          },
          {
            text: 'Retour à la liste',
            onPress: () => router.push('/(tabs)')
          }
        ]
      );
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      Alert.alert('❌ Erreur', "Impossible d'enregistrer l'obstacle. Réessayez.");
    } finally {
      setIsSaving(false);
    }
  };

  const clearForm = () => {
    Alert.alert(
      'Effacer le formulaire',
      'Voulez-vous vraiment effacer toutes les données saisies ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: () => {
            setDescription('');
            setLatitude('');
            setLongitude('');
            setObstacleType(OBSTACLE_TYPES[0]);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Ajouter un obstacle',
          headerStyle: { backgroundColor: Colors[colorScheme ?? 'light'].tint },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView
        style={styles.form}
        contentContainerStyle={styles.formContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Type */}
        <ThemedView style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppIcon name={getObstacleIcon(obstacleType)} size={20} color={Colors[colorScheme ?? 'light'].tint} />
            <ThemedText style={styles.label} type="defaultSemiBold">
              Type d&apos;obstacle *
            </ThemedText>
          </View>
          <View style={[styles.pickerContainer, { borderColor: Colors[colorScheme ?? 'light'].tint + '30' }]}>
            <Picker
              selectedValue={obstacleType}
              onValueChange={(v) => setObstacleType(v)}
              style={styles.picker}
            >
              {OBSTACLE_TYPES.map((type, index) => (
                <Picker.Item key={index} label={type} value={type} />
              ))}
            </Picker>
          </View>
        </ThemedView>

        {/* Description */}
        <ThemedView style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppIcon name="text.alignleft" size={20} color={Colors[colorScheme ?? 'light'].tint} />
            <ThemedText style={styles.label} type="defaultSemiBold">
              Description détaillée *
            </ThemedText>
          </View>
          <TextInput
            style={[
              styles.textArea,
              { borderColor: Colors[colorScheme ?? 'light'].tint + '30', color: Colors[colorScheme ?? 'light'].text }
            ]}
            value={description}
            onChangeText={setDescription}
            placeholder="Décrivez l'obstacle et les actions nécessaires..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={500}
          />
          <ThemedText style={styles.charCount} type="default">
            {description.length}/500 caractères
          </ThemedText>
        </ThemedView>

        {/* GPS */}
        <ThemedView style={styles.section}>
          <View style={styles.locationHeader}>
            <View style={styles.sectionHeader}>
              <AppIcon name="location.fill" size={20} color={Colors[colorScheme ?? 'light'].tint} />
              <ThemedText style={styles.label} type="defaultSemiBold">
                Coordonnées GPS (optionnel)
              </ThemedText>
            </View>
            <TouchableOpacity
              style={[styles.gpsButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint + '20' }]}
              onPress={getCurrentLocation}
              disabled={isLoadingLocation}
            >
              {isLoadingLocation ? (
                <ActivityIndicator size="small" color={Colors[colorScheme ?? 'light'].tint} />
              ) : (
                <AppIcon name="location" size={18} color={Colors[colorScheme ?? 'light'].tint} />
              )}
              <Text style={[styles.gpsButtonText, { color: Colors[colorScheme ?? 'light'].tint }]}>
                {isLoadingLocation ? 'GPS...' : 'GPS'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.coordinatesRow}>
            <View style={styles.coordinateInput}>
              <ThemedText style={styles.coordinateLabel} type="default">Latitude</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { borderColor: Colors[colorScheme ?? 'light'].tint + '30', color: Colors[colorScheme ?? 'light'].text }
                ]}
                value={latitude}
                onChangeText={setLatitude}
                placeholder="48.8566"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.coordinateInput}>
              <ThemedText style={styles.coordinateLabel} type="default">Longitude</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { borderColor: Colors[colorScheme ?? 'light'].tint + '30', color: Colors[colorScheme ?? 'light'].text }
                ]}
                value={longitude}
                onChangeText={setLongitude}
                placeholder="2.3522"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>
          </View>

          {(latitude || longitude) && (
            <TouchableOpacity style={styles.clearCoordsButton} onPress={() => { setLatitude(''); setLongitude(''); }}>
              <AppIcon name="xmark.circle.fill" size={16} color="#666" />
              <ThemedText style={styles.clearCoordsText} type="default">
                Effacer les coordonnées
              </ThemedText>
            </TouchableOpacity>
          )}
        </ThemedView>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.clearButton, { borderColor: Colors[colorScheme ?? 'light'].tint + '30' }]}
            onPress={clearForm}
            disabled={isSaving}
          >
            <AppIcon name="trash" size={18} color="#666" />
            <Text style={styles.clearButtonText}>Effacer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: Colors[colorScheme ?? 'light'].tint },
              isSaving && styles.saveButtonDisabled
            ]}
            onPress={saveObstacle}
            disabled={isSaving || !description.trim()}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <AppIcon name="checkmark.circle.fill" size={20} color="white" />
            )}
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Enregistrement...' : 'Enregistrer'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Aide */}
        <ThemedView style={styles.helpSection}>
          <View style={styles.helpHeader}>
            <AppIcon name="lightbulb.fill" size={18} color="#FF9800" />
            <ThemedText style={styles.helpTitle} type="defaultSemiBold">
              Conseils d&apos;utilisation
            </ThemedText>
          </View>
          <ThemedText style={styles.helpText} type="default">
            • Soyez précis dans la description de l&apos;obstacle{'\n'}
            • Mentionnez les contacts à appeler si nécessaire{'\n'}
            • Les coordonnées GPS permettent une localisation précise{'\n'}
            • L&apos;application fonctionne même sans connexion internet
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  form: { flex: 1 },
  formContent: { padding: 16, paddingBottom: 32 },
  section: {
    borderRadius: 16, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
    backgroundColor: 'transparent',
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  label: { fontSize: 16, marginLeft: 8 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, backgroundColor: '#fafafa', overflow: 'hidden' },
  picker: { height: 50 },
  textArea: { borderWidth: 1, borderRadius: 12, padding: 16, fontSize: 16, backgroundColor: '#fafafa', minHeight: 120, textAlignVertical: 'top' },
  charCount: { textAlign: 'right', marginTop: 4, opacity: 0.6, fontSize: 12 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 16, backgroundColor: '#fafafa' },
  locationHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  gpsButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  gpsButtonText: { fontWeight: '600', marginLeft: 6, fontSize: 14 },
  coordinatesRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  coordinateInput: { flex: 1 },
  coordinateLabel: { marginBottom: 6, opacity: 0.7, fontSize: 12 },
  clearCoordsButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12, paddingVertical: 8 },
  clearCoordsText: { marginLeft: 4, opacity: 0.6, fontSize: 12 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 8 },
  clearButton: {
    flex: 1, backgroundColor: 'transparent', paddingVertical: 16, borderRadius: 12,
    alignItems: 'center', borderWidth: 1, flexDirection: 'row', justifyContent: 'center',
  },
  clearButtonText: { color: '#666', fontWeight: '600', fontSize: 16, marginLeft: 6 },
  saveButton: {
    flex: 2, paddingVertical: 16, borderRadius: 12, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center',
  },
  saveButtonDisabled: { backgroundColor: '#ccc' },
  saveButtonText: { color: 'white', fontWeight: '600', fontSize: 16, marginLeft: 6 },
  helpSection: { backgroundColor: '#fff8e1', borderRadius: 12, padding: 16, marginTop: 8, borderLeftWidth: 4, borderLeftColor: '#FF9800' },
  helpHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  helpTitle: { color: '#F57F17', marginLeft: 8 },
  helpText: { color: '#F57F17', lineHeight: 20, marginLeft: 26, fontSize: 13 },
});
