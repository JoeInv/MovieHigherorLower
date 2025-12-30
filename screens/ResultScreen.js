import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Card, Appbar } from 'react-native-paper';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ResultScreen({ route, navigation }) {
  const { score, genreId } = route.params;
  const [highScore, setHighScore] = useState(0); //Tracks the high score for the genre
  const [message, setMessage] = useState(''); //Message to display based on the score

  useEffect(() => {
    const updateHighScore = async () => {
      try {
        const key = `highscore_${genreId}`; //Key for the genre's high score
        const stored = await AsyncStorage.getItem(key);
        const currentHigh = stored ? parseInt(stored, 10) : 0;
        console.log(`Stored high score for genre ${genreId}:`, currentHigh);

        //If the player's score is higher than their high score it'll be saved instead 
        if (score > currentHigh) {
          await AsyncStorage.setItem(key, score.toString());
          console.log(`New high score ${score} saved for genre ${genreId}`);
          setHighScore(score);
        } else {
          setHighScore(currentHigh);
        }
      }
      catch (error) {
        console.error('Error updating high score:', error);
      }
    };
    updateHighScore();

    // Set the message based on the score
    if (score < 5) {
      setMessage("Better luck next time!");
    } else if (score < 15) {
      setMessage("Good try!");
    } else {
      setMessage("Damnnn you're good!");
    }
  }, [score, genreId]);

  //Replays the game with the same genre
  const handleReplay = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.navigate('Game', { genreId });
  };

  //Returns to the home screen
  const handleBackToCategories = async () => {
    Haptics.selectionAsync();
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      {/* Gameover at the top of the screen */}
      <Appbar.Header style={styles.topBar}>
        <Appbar.Content title="Game Over" titleStyle={styles.genreTitle} />
      </Appbar.Header>
      {/* Displays the lose message */}
      <Text style={styles.messageText}>{message}</Text>
      {/* Displays the score and high score */}
      <Card style={styles.card}>
        <Text variant="headlineMedium" style={styles.scoreText}>
          Final Score: {score}
        </Text>
        <Text style={styles.highScoreText}>High Score: {highScore}</Text>
        {/* The different buttons */}
        <Button mode="contained" onPress={handleReplay} style={styles.button}>
          Replay
        </Button>
        <Button mode="outlined" onPress={handleBackToCategories} style={styles.button}>
          Back to Categories
        </Button>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#b30000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  topBar: {
    backgroundColor: '#b30000',
    width: '100%',
  },
  genreTitle: {
    color: '#FFD700',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  messageText: {
    textAlign: 'center',
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginVertical: 16,
  },
  card: {
    padding: 20,
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 4,
  },
  scoreText: {
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  highScoreText: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 16,
    color: '#555',
  },
  button: {
    marginVertical: 6,
  },
});
