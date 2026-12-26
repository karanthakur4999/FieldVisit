import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {LogVisitScreen} from './src/screens/LogVisitScreen';
import {VisitsScreen} from './src/screens/VisitsScreen';
import {useVisitSync} from './src/hooks/useVisitSync';

export type RootStackParamList = {Visits: undefined; LogVisit: undefined};
const Stack = createNativeStackNavigator<RootStackParamList>();

function AppContent() {
  useVisitSync();
  return <NavigationContainer><Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="Visits" component={VisitsScreen} />
    <Stack.Screen name="LogVisit" component={LogVisitScreen} />
  </Stack.Navigator></NavigationContainer>;
}

export default function App() {
  return <SafeAreaProvider><StatusBar barStyle="dark-content" /><AppContent /></SafeAreaProvider>;
}
