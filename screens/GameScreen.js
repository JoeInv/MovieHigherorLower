import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Text, Button, Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {MaterialCommunityIcons} from '@expo/vector-icons';

// TMDB API key to get the movie data
const API_KEY = 'fd49e9d85bdb68eb970006e3c2df9011';

export default function GameScreen({ route, navigation }) {
  const { genreId } = route.params;
  const [movies, setMovies] = useState([]); //All the movies in whatever genre is chosen
  const [currentPair, setCurrentPair] = useState([]); //The two active movies
  const [score, setScore] = useState(0); //Current score
  const [lives, setLives] = useState(3); //Shows the number of lives (3 lives per game)
  const [usedIds, setUsedIds] = useState(new Set()); //Tracks movie IDs that have already been used so they don't repeat

  const genreName = getGenreName(genreId); //Gets the genre name from the genre ID

  useEffect(() => {
    setUsedIds(new Set()); // Reset used IDs when the screen is opened
    fetchMovies();
  }, []);

  //Gets the movies from the API based on the genre ID
  const fetchMovies = async () => {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&vote_count.gte=100&sort_by=popularity.desc`
      );
      const data = await res.json();
      setMovies(data.results);
      pickRandomPair(data.results);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  };

  //randomly selects two movies from the list of movies
  //After the first round, the first movie is always the last movie that was being guessed
  //EX: Round 1: Avengers vs Iron Man -> Round 2: Iron Man vs Thor -> Round 3: Thor vs Guardians of the Galaxy
  const pickRandomPair = (movieList) => {
    const [lastSecond] = currentPair.length === 2 ? [currentPair[1]] : [null];
    const unused = movieList.filter(
      (m) => !usedIds.has(m.id) && (!lastSecond || m.id !== lastSecond.id)
    );

    if (unused.length < 1) {
      navigation.navigate('Result', { score });
      return;
    }

    const randomIndex = Math.floor(Math.random() * unused.length);
    const newSecond = unused[randomIndex];
    const newPair = lastSecond ? [lastSecond, newSecond] : [unused[(randomIndex + 1) % unused.length], newSecond];

    setCurrentPair(newPair);
    setUsedIds((prev) => new Set([...prev, newSecond.id]));
  };

  //Checks if the guess is correct or not
  //If the guess is correct then the player gets a point and the next round starts
  //If the guess is wrong then the player loses a life (unless they run out) and the next round starts
  const handleGuess = (direction) => {
    const [first, second] = currentPair;
    const correct =
      (direction === 'higher' && second.vote_average >= first.vote_average) ||
      (direction === 'lower' && second.vote_average < first.vote_average);

    if (correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(score + 1);
      pickRandomPair(movies);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const newLives = lives - 1;
      setLives(newLives);

      if (newLives <= 0) { //If the player runs out of lives, the game ends
        navigation.navigate('Result', { score, genreId }); //Sends the score and genre ID to the result screen
      } else {
        pickRandomPair(movies);
      }
    }
  };

  const [first, second] = currentPair; //The two movies that are currently being compared
  return (
    // Top appbar with the genre name
    <View style={styles.container}>
      <Appbar style={styles.topBar}>
        <Appbar.Content title={genreName} titleStyle={styles.genreTitle} />
      </Appbar>
    {/* Shows the lives */}
      <View style={styles.livesContainer}>
        <MaterialCommunityIcons name="heart" size={24} color="#b30000" />
        <Text style={styles.livesText}> x {lives}</Text>
      </View>
{/* Shows the movie posters of the movies being compared */}
      <SafeAreaView style={styles.contentArea}>
      <View style={styles.posterRow}>
  {first && (
    <View style={styles.posterContainer}>
      <Image
        source={{ uri: `https://image.tmdb.org/t/p/w500${first.poster_path}` }}
        style={styles.poster}
      />
      <Text style={styles.movieTitle}>{first.title}</Text>
      <Text style={styles.movieRating}>Rating: {first.vote_average.toFixed(1)}</Text>
    </View>
  )}
  {second && (
    <View style={styles.posterContainer}>
      <Image
        source={{ uri: `https://image.tmdb.org/t/p/w500${second.poster_path}` }}
        style={styles.poster}
      />
      <Text style={styles.movieTitle}>{second.title}</Text>
      <Text style={styles.movieRating}>Rating: ???</Text>
    </View>
  )}
</View>

      {/* Higher or lower buttons */}
        <View style={styles.buttonRow}>
          <Button mode="contained" onPress={() => handleGuess('higher')} style={styles.button}>
            Higher
          </Button>
          <Button mode="contained" onPress={() => handleGuess('lower')} style={styles.button}>
            Lower
          </Button>
        </View>
      </SafeAreaView>
    {/* Shows the score */}
      <Appbar style={styles.bottomBar}>
        <Text style={styles.scoreText}>Score: {score}</Text>
      </Appbar>
    </View>
  );
}

//Converts the genre ID to the genre name
const getGenreName = (id) => {
  const map = {
    28: 'Action',
    12: 'Adventure',
    16: 'Animation',
    35: 'Comedy',
    53: 'Thriller',
    10749: 'Romance',
    9648: 'Mystery',
    27: 'Horror',
    14: 'Fantasy',
    10751: 'Family',
  };
  return map[id] || 'Movie';
};

//Tried basing it on the actual higher or lower game a bit
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBar: {
    backgroundColor: '#b30000',
    size: '100%',
    height: 100,
    justifyContent: 'center',
  },
  genreTitle: {
    color: '#FFD700',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 20,
  },
  livesContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  livesText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#b30000',
  },
  contentArea: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  posterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  posterContainer: {
    width: '48%',
    alignItems: 'center',
  },
  poster: {
    width: '100%',
    height: 230,
    resizeMode: 'cover',
    borderRadius: 8,
  },
  movieTitle: {
    marginTop: 8,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  movieRating: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 10,
  },
  button: {
    flex: 1,
    marginHorizontal: 6,
  },
  bottomBar: {
    backgroundColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  scoreText: {
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 20,
  },
});
