import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, Stack } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

const { width, height } = Dimensions.get('window');

export default function NotFoundScreen() {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -20,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    // Animación de entrada con escala
    const scaleAnimation = Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 3,
      useNativeDriver: true,
    });

    // Animación de rotación sutil
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    );

    floatAnimation.start();
    scaleAnimation.start();
    rotateAnimation.start();

    return () => {
      floatAnimation.stop();
      scaleAnimation.stop();
      rotateAnimation.stop();
    };
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <>
      <Stack.Screen options={{ 
        title: '¡Ups!',
        headerShown: false 
      }} />
      
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.container}
      >
        {/* Elementos decorativos de fondo */}
        <Animated.View 
          style={[
            styles.backgroundCircle,
            styles.circle1,
            { transform: [{ rotate }] }
          ]}
        />
        <Animated.View 
          style={[
            styles.backgroundCircle,
            styles.circle2,
            { transform: [{ rotate: rotate }] }
          ]}
        />
        
        {/* Contenido principal */}
        <ThemedView style={styles.contentContainer}>
          <Animated.View 
            style={[
              styles.iconContainer,
              { 
                transform: [
                  { translateY: floatAnim },
                  { scale: scaleAnim }
                ] 
              }
            ]}
          >
            <Ionicons 
              name="planet-outline" 
              size={120} 
              color="#fff" 
              style={styles.mainIcon}
            />
            <ThemedText style={styles.errorCode}>404</ThemedText>
          </Animated.View>

          <Animated.View 
            style={[
              styles.textContainer,
              { transform: [{ scale: scaleAnim }] }
            ]}
          >
            <ThemedText style={styles.title}>
              ¡Houston, tenemos un problema!
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              Esta página se perdió en el espacio...
            </ThemedText>
            <ThemedText style={styles.description}>
              No te preocupes, nuestros astronautas ya están trabajando para traerla de vuelta.
            </ThemedText>
          </Animated.View>

          <Animated.View 
            style={[
              styles.buttonContainer,
              { transform: [{ scale: scaleAnim }] }
            ]}
          >
            <Link href="/login" asChild>
              <TouchableOpacity style={styles.homeButton}>
                <LinearGradient
                  colors={['#ff6b6b', '#ee5a24']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Ionicons name="rocket-outline" size={24} color="#fff" />
                  <ThemedText style={styles.buttonText}>
                    Regresar a casa
                  </ThemedText>
                </LinearGradient>
              </TouchableOpacity>
            </Link>
          </Animated.View>

          {/* Estrellas decorativas */}
          <Animated.View style={[styles.star, styles.star1, { transform: [{ scale: scaleAnim }] }]}>
            <Ionicons name="star" size={16} color="#fff" />
          </Animated.View>
          <Animated.View style={[styles.star, styles.star2, { transform: [{ scale: scaleAnim }] }]}>
            <Ionicons name="star" size={12} color="#fff" />
          </Animated.View>
          <Animated.View style={[styles.star, styles.star3, { transform: [{ scale: scaleAnim }] }]}>
            <Ionicons name="star" size={20} color="#fff" />
          </Animated.View>
        </ThemedView>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'transparent',
  },
  backgroundCircle: {
    position: 'absolute',
    borderRadius: 1000,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  circle1: {
    width: 300,
    height: 300,
    top: -100,
    left: -100,
  },
  circle2: {
    width: 200,
    height: 200,
    bottom: -50,
    right: -50,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  mainIcon: {
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  errorCode: {
    fontSize: 72,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    marginTop: -20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
    opacity: 0.9,
  },
  description: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 24,
    maxWidth: 300,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  homeButton: {
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    minWidth: 200,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
  star: {
    position: 'absolute',
  },
  star1: {
    top: 120,
    left: 50,
  },
  star2: {
    top: 200,
    right: 60,
  },
  star3: {
    bottom: 150,
    left: 30,
  },
});