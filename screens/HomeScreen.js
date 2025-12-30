import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Dimensions } from 'react-native';
import {Text, Appbar, TouchableRipple } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

//Genres with their name, id for the API, and icon  
const genres = [
  { name: 'Action', id: 28, icon: 'sword-cross' },
  { name: 'Adventure', id: 12, icon: 'map' },
  { name: 'Animation', id: 16, icon: 'filmstrip-box-multiple' },
  { name: 'Comedy', id: 35, icon: 'emoticon-lol-outline' },
  { name: 'Thriller', id: 53, icon: 'knife-military' },
  { name: 'Romance', id: 10749, icon: 'heart-outline' },
  { name: 'Mystery', id: 9648, icon: 'magnify' },
  { name: 'Horror', id: 27, icon: 'ghost' },
  { name: 'Fantasy', id: 14, icon: 'magic-staff' },
  { name: 'Family', id: 10751, icon: 'account-group-outline' },
];

const numColumns = 3; //The cards are displayed in a grid with 3 columns
const cardSize = Dimensions.get('window').width / numColumns - 16; //Each card is about 1/3 of the screen

export default function HomeScreen({ navigation }) {
  const [highScores, setHighScores] = useState({}); //Used to store the high scores for each genre

  //Grabs the saved high scores from AsyncStorage when the screen is opened
  useFocusEffect(
    useCallback(() => {
      const fetchScores = async () => {
        const scores = {};
        for (let genre of genres) {
          try {
            const key = `highscore_${genre.id}`;
            const stored = await AsyncStorage.getItem(key);
            const parsed = stored ? parseInt(stored, 10) : 0;
            scores[genre.id] = isNaN(parsed) ? 0 : parsed;
            console.log(`Fetched high score for genre ${genre.name} [${genre.id}]:`, scores[genre.id]);
          } catch (e) {
            console.error(`Failed to load high score for genre ${genre.name}`, e);
            scores[genre.id] = 0;
          }
        }
        setHighScores(scores);
      };

      fetchScores();
    }, [])
  );

  //Switches to the game screen once a genre is pressed
  const handlePress = async (genreId) => {
    Haptics.selectionAsync(); 
    navigation.navigate('Game', { genreId }); 
  };

  return (
    <>
    {/* Higher or Lower Appbar Title */}
      <Appbar.Header style={{ backgroundColor: '#FFD700' }}>
        <Appbar.Content title="Movie Higher or Lower" titleStyle={styles.title} />
      </Appbar.Header>
      <View style={styles.container}>
        <Text variant="titleLarge" style={styles.title}>Choose a Genre</Text>

      {/* Shows the genre buttons in a grid */}
        <FlatList
          data={genres}
          keyExtractor={(item) => item.id.toString()}
          numColumns={numColumns}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <TouchableRipple
              onPress={() => handlePress(item.id)}
              borderless
              style={[styles.card, { width: cardSize, height: cardSize }]}
            >
              <View style={styles.cardContent}>
                <MaterialCommunityIcons name={item.icon} size={28} />
                <Text style={{ marginTop: 8, textAlign: 'center' }}>{item.name}</Text>
                <Text style={{ fontSize: 12, color: 'gray', textAlign: 'center' }}>
                  High Score: {highScores[item.id] ?? 0}
                </Text>
              </View>
            </TouchableRipple>
          )}
        />
      </View>
    </>
  );
}

//Made the background red with the white genre boxes and then at the top the appbar is yellow
//Was trying to go for a popcorn bag/bucket color scheme
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#b30000',
    padding: 12,
  },
  title: {
    marginBottom: 16,
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  grid: {
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    margin: 4,
    borderRadius: 10,
    elevation: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    alignItems: 'center',
    padding: 10,
  },
});