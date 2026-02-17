import React, { useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/colors';
import { ensureAuthenticated } from '../services/auth';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        await ensureAuthenticated();
      } catch (err) {
        console.warn('Auth failed during splash:', err.message);
      }
      // Navigate to Home regardless — screens will handle auth state
      if (mounted) {
        navigation.replace('Main');
      }
    };

    // Give the splash a brief visible moment, then authenticate
    const timeout = setTimeout(init, 1500);

    return () => {
      mounted = false;
      clearTimeout(timeout);
    };
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* Logo */}
      <Image
        source={require('../../assets/logo-diap.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Gradient accent bar */}
      <LinearGradient
        colors={[Colors.gradient.purple, Colors.gradient.orange]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientBar}
      />

      {/* Subtext */}
      <Text style={styles.subtext}>Onderdeel van Horizon BI</Text>

      {/* Spinner */}
      <ActivityIndicator
        size="large"
        color={Colors.primaryOrange}
        style={styles.spinner}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.darkBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 200,
    height: 80,
    marginBottom: 24,
  },
  gradientBar: {
    width: 120,
    height: 4,
    borderRadius: 2,
    marginBottom: 16,
  },
  subtext: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 32,
  },
  spinner: {
    marginTop: 8,
  },
});
