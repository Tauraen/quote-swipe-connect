import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import ReportCard from '../components/ReportCard';
import { getFavorites, toggleFavorite, addRecentReport } from '../services/storage';

export default function WorkspaceScreen({ route, navigation }) {
  const { workspace } = route.params;
  const [favorites, setFavorites] = useState([]);

  useFocusEffect(
    useCallback(() => {
      const loadFavorites = async () => {
        const favs = await getFavorites();
        setFavorites(favs);
      };
      loadFavorites();
    }, [])
  );

  const handleToggleFavorite = async (reportId) => {
    const updatedFavorites = await toggleFavorite(reportId);
    setFavorites(updatedFavorites);
  };

  const handleOpenReport = async (report) => {
    await addRecentReport(report);
    navigation.navigate('ReportViewer', { report });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[Colors.gradient.purple, Colors.gradient.orange]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {workspace.name}
        </Text>
        <View style={styles.headerSpacer} />
      </LinearGradient>

      {/* Reports list */}
      <FlatList
        data={workspace.reports}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Geen rapporten in deze workspace.</Text>
        }
        renderItem={({ item }) => (
          <ReportCard
            report={item}
            isFavorite={favorites.includes(item.id)}
            onPress={() => handleOpenReport(item)}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhiteBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 54,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: Colors.white,
  },
  headerSpacer: {
    width: 36,
  },
  listContent: {
    padding: 16,
  },
  emptyText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 40,
  },
});
