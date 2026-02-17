import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import ReportCard from '../components/ReportCard';
import { getAllReports, groupByWorkspace, normalizeReport } from '../services/api';
import { getFavorites, toggleFavorite, getRecentReports, addRecentReport } from '../services/storage';

export default function HomeScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [recentReports, setRecentReports] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [allReports, favs, recent] = await Promise.all([
        getAllReports(),
        getFavorites(),
        getRecentReports(),
      ]);

      const normalized = (Array.isArray(allReports) ? allReports : []).map(normalizeReport);
      setReports(normalized);
      setWorkspaces(groupByWorkspace(allReports || []));
      setFavorites(favs);
      setRecentReports(recent);
    } catch (err) {
      console.warn('Failed to load data:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleToggleFavorite = async (reportId) => {
    const updatedFavorites = await toggleFavorite(reportId);
    setFavorites(updatedFavorites);
  };

  const handleOpenReport = async (report) => {
    await addRecentReport(report);
    const recent = await getRecentReports();
    setRecentReports(recent);
    navigation.navigate('ReportViewer', { report });
  };

  const handleOpenWorkspace = (workspace) => {
    navigation.navigate('Workspace', { workspace });
  };

  const favoriteReports = reports.filter((r) => favorites.includes(r.id));
  const recentReportsFull = recentReports
    .map((recent) => reports.find((r) => r.id === recent.id))
    .filter(Boolean);

  return (
    <View style={styles.container}>
      {/* Purple gradient header */}
      <LinearGradient
        colors={[Colors.gradient.purple, Colors.gradient.orange]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={styles.menuButton}
        >
          <Ionicons name="menu" size={28} color={Colors.white} />
        </TouchableOpacity>
        <Image
          source={require('../../assets/logo-diap.png')}
          style={styles.headerLogo}
          resizeMode="contain"
        />
        <View style={styles.headerSpacer} />
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Favorieten */}
        <SectionHeader icon="star" label="Favorieten" color={Colors.primaryOrange} />
        {favoriteReports.length === 0 ? (
          <Text style={styles.emptyText}>Geen favorieten. Tik op de ster bij een rapport om het toe te voegen.</Text>
        ) : (
          favoriteReports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              isFavorite={true}
              onPress={() => handleOpenReport(report)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))
        )}

        {/* Recent gebruikt */}
        <SectionHeader icon="time" label="Recent gebruikt" color={Colors.primaryPurple} />
        {recentReportsFull.length === 0 ? (
          <Text style={styles.emptyText}>Nog geen rapporten geopend.</Text>
        ) : (
          recentReportsFull.map((report) => (
            <ReportCard
              key={`recent-${report.id}`}
              report={report}
              isFavorite={favorites.includes(report.id)}
              onPress={() => handleOpenReport(report)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))
        )}

        {/* Workspaces */}
        <SectionHeader icon="grid" label="Workspaces" color={Colors.primaryPurple} />
        <View style={styles.workspaceGrid}>
          {workspaces.map((workspace) => (
            <TouchableOpacity
              key={workspace.id}
              style={styles.workspaceCard}
              onPress={() => handleOpenWorkspace(workspace)}
              activeOpacity={0.7}
            >
              <View style={styles.workspaceIconContainer}>
                <Ionicons name="folder-outline" size={28} color={Colors.primaryPurple} />
              </View>
              <Text style={styles.workspaceName} numberOfLines={2}>
                {workspace.name}
              </Text>
              <Text style={styles.workspaceCount}>
                {workspace.reports.length} rapport{workspace.reports.length !== 1 ? 'en' : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

function SectionHeader({ icon, label, color }) {
  return (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={styles.sectionTitle}>{label}</Text>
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
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  menuButton: {
    padding: 4,
  },
  headerLogo: {
    width: 130,
    height: 36,
  },
  headerSpacer: {
    width: 36,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: Colors.textPrimary,
    marginLeft: 8,
  },
  emptyText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
    paddingLeft: 4,
  },
  workspaceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  workspaceCard: {
    width: '48%',
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  workspaceIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f0ecf7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  workspaceName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  workspaceCount: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  bottomPadding: {
    height: 40,
  },
});
