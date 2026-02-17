import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';

const MENU_ITEMS = [
  { label: 'Home', icon: 'home-outline', route: 'Home' },
  { label: 'Portals', icon: 'globe-outline', route: null },
  { label: 'Favorieten', icon: 'star-outline', route: null },
  { label: 'Workspaces', icon: 'grid-outline', route: null },
  { label: 'Data refreshes', icon: 'refresh-outline', route: null },
];

export default function DrawerContent({ navigation }) {
  const handleNavigation = (route) => {
    if (route) {
      navigation.navigate(route);
    }
    navigation.closeDrawer();
  };

  const handleLogout = () => {
    navigation.closeDrawer();
    // In a real app, call auth.logout() and navigate to login
  };

  return (
    <View style={styles.container}>
      {/* Header with gradient */}
      <LinearGradient
        colors={[Colors.drawerGradient.purple, Colors.drawerGradient.dark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.header}
      >
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={Colors.white} />
          </View>
        </View>
        <Text style={styles.userName}>Horizon BI Gebruiker</Text>
        <Text style={styles.userEmail}>gebruiker@horizon-bi.nl</Text>
      </LinearGradient>

      {/* Menu items */}
      <View style={styles.menuContainer}>
        {MENU_ITEMS.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => handleNavigation(item.route)}
            activeOpacity={0.7}
          >
            <Ionicons name={item.icon} size={22} color={Colors.textPrimary} />
            <Text style={styles.menuLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Logout */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          <Text style={[styles.menuLabel, { color: '#EF4444' }]}>Uitloggen</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhiteBackground,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    marginBottom: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: Colors.white,
    marginBottom: 2,
  },
  userEmail: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  menuContainer: {
    flex: 1,
    paddingTop: 12,
    paddingHorizontal: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  menuLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    marginLeft: 16,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.lightGray,
    marginVertical: 8,
    marginHorizontal: 12,
  },
});
