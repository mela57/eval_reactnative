import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { AppIcon } from '@/components/ui/app-icon';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Obstacles',
          tabBarIcon: ({ color }) => <AppIcon size={28} name="exclamationmark.triangle.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Contacts',
          tabBarIcon: ({ color }) => <AppIcon size={28} name="person.3.fill" color={color} />,
        }}
      />
      
      <Tabs.Screen 
        name="obstacle/[id]" 
        options={{
            href: null 
        }} />

      <Tabs.Screen 
        name="obstacle/add-obstacle" 
        options={{ 
            href: null 
        }} />

    </Tabs>
  );
}
