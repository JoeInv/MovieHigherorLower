import* as React from 'react';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
//The screens
import HomeScreen from './screens/HomeScreen';
import GameScreen from './screens/GameScreen';
import ResultScreen from './screens/ResultScreen';

const Stack = createNativeStackNavigator();

//The App is a Higher or Lower game, but using Movie ratings instead of google searches
//The player can pick through multiple genres
//The Extra/Other features for the requirement are AsyncStorage and Haptics
//I used AsyncStorage to save the high scores so they can be shown on the genre select screen
export default function App() {
  return (
    //Wraps it all in React Native Paper
    <PaperProvider> 
      <NavigationContainer>
      {/* Sets the first screen as the home screen */}
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
        {/* Define each screen */}
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Game" component={GameScreen} />
        <Stack.Screen name="Result" component={ResultScreen} />
      </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
};
