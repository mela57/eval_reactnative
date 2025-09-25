import React from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const MAP_ION: Record<string, keyof typeof Ionicons.glyphMap> = {
    'exclamationmark.triangle': 'warning-outline',
    'exclamationmark.triangle.fill': 'warning',
    'person.3.fill': 'people',
    plus: 'add',
    trash: 'trash-outline',
    'trash.fill': 'trash',
    location: 'location-outline',
    'location.fill': 'location',
    'phone.fill': 'call',
    'creditcard.fill': 'card',
    'shield.fill': 'shield',
    'checkmark.circle.fill': 'checkmark-circle',
    'xmark.circle.fill': 'close-circle',
    'lightbulb.fill': 'bulb',
    'text.alignleft': 'text',
};

const MAP_MDL: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
    'phone.connection': 'phone-in-talk',
    'wrench.fill': 'wrench',
    'tram.fill': 'tram',
    'flame.fill': 'fire',
    'cross.case.fill': 'medical-bag',
    'shippingbox.fill': 'package-variant-closed',
    'truck.box.fill': 'truck-cargo-container',
    'road.lanes': 'road-variant',
    'hammer.fill': 'hammer',
    'scalemass.fill': 'scale-balance',
    'scale.3d': 'scale-balance', 
};

export type AppIconName = keyof typeof MAP_ION | keyof typeof MAP_MDL;

export function AppIcon({
    name,
    size = 20,
    color,
}: {
    name: AppIconName;
    size?: number;
    color: string;
}) {
  // Même rendu sur Android/iOS avec vector-icons
    if (MAP_ION[name]) {
    return <Ionicons name={MAP_ION[name]} size={size} color={color} />;
    }
    if (MAP_MDL[name]) {
    return <MaterialCommunityIcons name={MAP_MDL[name]} size={size} color={color} />;
    }
    return <Ionicons name="help-circle" size={size} color={color} />;
}
