import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {LogVisitScreen} from './src/screens/LogVisitScreen';
import {VisitsScreen} from './src/screens/VisitsScreen';
import {useVisitSync} from './src/hooks/useVisitSync';
import {colors} from './src/theme/tokens';

export type RootStackParamList = {Visits: undefined; LogVisit: undefined};
const Stack = createNativeStackNavigator<RootStackParamList>();

function AppContent() {
  useVisitSync();
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: {backgroundColor: colors.canvas},
        }}>
        <Stack.Screen name="Visits" component={VisitsScreen} />
        <Stack.Screen name="LogVisit" component={LogVisitScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <AppContent />
    </SafeAreaProvider>
  );
}
