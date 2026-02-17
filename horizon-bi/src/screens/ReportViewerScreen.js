import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import { getToken } from '../services/storage';

export default function ReportViewerScreen({ route, navigation }) {
  const { report } = route.params;
  const webViewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  React.useEffect(() => {
    const loadToken = async () => {
      const t = await getToken();
      setToken(t);
    };
    loadToken();
  }, []);

  const embedUrl = report.embedUrl;

  const handleRefresh = () => {
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  };

  return (
    <View style={styles.container}>
      {/* Dark header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {report.name}
        </Text>
        <TouchableOpacity
          onPress={handleRefresh}
          style={styles.headerButton}
        >
          <Ionicons name="refresh" size={22} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* WebView */}
      {embedUrl && token ? (
        <WebView
          ref={webViewRef}
          source={{
            uri: embedUrl,
            headers: { Authorization: `Bearer ${token}` },
          }}
          style={styles.webView}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={Colors.primaryOrange} />
              <Text style={styles.loadingText}>Rapport laden...</Text>
            </View>
          )}
        />
      ) : (
        <View style={styles.noUrlContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={Colors.gray} />
          <Text style={styles.noUrlText}>
            {!embedUrl
              ? 'Geen embed-URL beschikbaar voor dit rapport.'
              : 'Authenticatie wordt geladen...'}
          </Text>
        </View>
      )}

      {loading && embedUrl && token && (
        <View style={styles.loadingBar}>
          <View style={styles.loadingBarInner} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.darkBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.darkBackground,
  },
  headerButton: {
    padding: 6,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.white,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.darkBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: Colors.gray,
    marginTop: 12,
  },
  loadingBar: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  loadingBarInner: {
    width: '60%',
    height: 2,
    backgroundColor: Colors.primaryOrange,
  },
  noUrlContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  noUrlText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
    marginTop: 16,
  },
});
