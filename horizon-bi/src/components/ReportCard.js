import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';

export default function ReportCard({ report, isFavorite, onPress, onToggleFavorite }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconContainer}>
        <Ionicons name="bar-chart-outline" size={24} color={Colors.primaryPurple} />
      </View>

      <View style={styles.content}>
        <Text style={styles.reportName} numberOfLines={1}>
          {report.name}
        </Text>
        <Text style={styles.workspaceName} numberOfLines={1}>
          {report.workspaceName}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={() => onToggleFavorite && onToggleFavorite(report.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons
          name={isFavorite ? 'star' : 'star-outline'}
          size={20}
          color={isFavorite ? Colors.primaryOrange : Colors.gray}
        />
      </TouchableOpacity>

      <Ionicons name="chevron-forward" size={20} color={Colors.gray} style={styles.chevron} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f0ecf7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  reportName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  workspaceName: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  favoriteButton: {
    padding: 4,
    marginRight: 4,
  },
  chevron: {
    marginLeft: 2,
  },
});
