import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import MapView, { Marker, Polygon, PROVIDER_GOOGLE } from 'react-native-maps';
import { AlertTriangle, ExternalLink } from 'lucide-react-native';
import { NariHeader } from '../../../components/NariHeader';
import { DHAKA_CENTER, SAFE_SPOTS, SAFETY_ZONES } from '../../../data/mockSafetyData';
import { getApi, postApi } from '../../../services/apiClient';
import { SafeSpot, SafetyZone } from '../../../types/nari';
import { colors, radii, spacing } from '../../../theme/tokens';

type SpotFilter = 'all' | 'police' | 'hospital' | 'haven';

const ZONE_FILL: Record<SafetyZone['risk'], string> = {
  safe: colors.safeGreenBg,
  caution: colors.cautionAmberBg,
  danger: colors.dangerRedBg,
};

const ZONE_STROKE: Record<SafetyZone['risk'], string> = {
  safe: colors.safeGreen,
  caution: colors.cautionAmber,
  danger: colors.dangerRed,
};

export default function SafeMapScreen() {
  const [filter, setFilter] = useState<SpotFilter>('all');
  const [zones, setZones] = useState<SafetyZone[]>(SAFETY_ZONES);
  const [spots, setSpots] = useState<SafeSpot[]>(SAFE_SPOTS);
  const [selectedZone, setSelectedZone] = useState<SafetyZone>(SAFETY_ZONES[0]);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState('');

  useEffect(() => {
    (async () => {
      const [zRes, sRes] = await Promise.all([
        getApi<{ zones?: SafetyZone[] }>('/api/map/zones'),
        getApi<{ spots?: SafeSpot[] }>('/api/map/spots'),
      ]);
      if (zRes?.zones?.length) {
        setZones(zRes.zones);
        setSelectedZone(zRes.zones[0]);
      }
      if (sRes?.spots?.length) {
        setSpots(sRes.spots);
      }
    })();
  }, []);

  const filteredSpots =
    filter === 'all' ? spots : spots.filter((s) => s.type === filter);

  const useGoogleProvider =
    Platform.OS === 'android' ||
    Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

  const openInGoogleMaps = () => {
    const center = selectedZone.coordinates[0] ?? DHAKA_CENTER;
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${center.latitude},${center.longitude}`
    );
  };

  const submitReport = async () => {
    const note = reportNote.trim();
    if (!note) return;
    const res = await postApi<{ ok?: boolean; zones?: SafetyZone[] }>('/api/map/report', {
      zoneId: selectedZone.id,
      description: note,
    });
    if (res?.zones?.length) {
      setZones(res.zones);
      const updated = res.zones.find((z) => z.id === selectedZone.id);
      if (updated) setSelectedZone(updated);
    }
    setReportOpen(false);
    setReportNote('');
    Alert.alert('Report Submitted', 'Thank you. Your area safety report helps keep the NARI community safe.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title="Safe Map" />

      <View style={styles.filterBar}>
        {(['all', 'police', 'hospital', 'haven'] as SpotFilter[]).map((key) => (
          <Pressable
            key={key}
            style={[styles.chip, filter === key && styles.chipActive]}
            onPress={() => setFilter(key)}
          >
            <Text style={[styles.chipText, filter === key && styles.chipTextActive]}>
              {key === 'all' ? 'All' : key.charAt(0).toUpperCase() + key.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.mapWrap}>
        {Platform.OS === 'web' ? (
          <View style={styles.webFallback}>
            {React.createElement('iframe', {
              title: 'NARI Google Safe Map',
              src: `https://maps.google.com/maps?q=${selectedZone.coordinates[0]?.latitude ?? DHAKA_CENTER.latitude},${selectedZone.coordinates[0]?.longitude ?? DHAKA_CENTER.longitude}&z=14&output=embed`,
              style: { width: '100%', height: '100%', border: 0 },
              loading: 'lazy',
            })}
            <View style={styles.webZoneStrip}>
              {zones.map((z) => (
                <Pressable
                  key={z.id}
                  style={[styles.webZonePill, selectedZone.id === z.id && styles.webZonePillActive]}
                  onPress={() => setSelectedZone(z)}
                >
                  <Text style={styles.webZoneText}>
                    {z.name.split(' ')[0]} ({z.score})
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <MapView
            style={StyleSheet.absoluteFill}
            provider={useGoogleProvider ? PROVIDER_GOOGLE : undefined}
            initialRegion={DHAKA_CENTER}
            showsUserLocation
          >
            {zones.map((zone) => (
              <Polygon
                key={zone.id}
                coordinates={zone.coordinates}
                fillColor={ZONE_FILL[zone.risk]}
                strokeColor={ZONE_STROKE[zone.risk]}
                strokeWidth={2}
                tappable
                onPress={() => setSelectedZone(zone)}
              />
            ))}
            {filteredSpots.map((spot) => (
              <Marker
                key={spot.id}
                coordinate={{ latitude: spot.latitude, longitude: spot.longitude }}
                title={spot.title}
                description={`Tel: ${spot.phone}`}
                pinColor={
                  spot.type === 'police'
                    ? '#2563EB'
                    : spot.type === 'hospital'
                    ? '#DC2626'
                    : '#16A34A'
                }
              />
            ))}
          </MapView>
        )}

        <Pressable style={styles.reportFab} onPress={() => setReportOpen(true)}>
          <AlertTriangle size={18} color={colors.white} />
          <Text style={styles.reportFabText}>Report Area</Text>
        </Pressable>
      </View>

      <View style={styles.zoneCard}>
        <View style={styles.zoneTop}>
          <Text style={styles.zoneName}>{selectedZone.name}</Text>
          <View style={[styles.scorePill, { backgroundColor: ZONE_FILL[selectedZone.risk] }]}>
            <Text style={[styles.scoreText, { color: ZONE_STROKE[selectedZone.risk] }]}>
              Safety {selectedZone.score}/100
            </Text>
          </View>
        </View>
        <Text style={styles.zoneSummary}>{selectedZone.summary}</Text>
        <Pressable style={styles.gmapsBtn} onPress={openInGoogleMaps}>
          <ExternalLink size={14} color={colors.deepMagenta} />
          <Text style={styles.gmapsText}>Open in Google Maps</Text>
        </Pressable>
      </View>

      <Modal visible={reportOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Report Area Safety</Text>
            <TextInput
              style={styles.input}
              placeholder="Describe lighting, harassment, or unsafe crowd..."
              placeholderTextColor={colors.inkMuted}
              multiline
              value={reportNote}
              onChangeText={setReportNote}
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setReportOpen(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.submitBtn} onPress={submitReport}>
                <Text style={styles.submitText}>Submit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.blushBg },
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.blushBg,
  },
  chipActive: { backgroundColor: colors.deepMagenta, borderColor: colors.deepMagenta },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.inkMuted },
  chipTextActive: { color: colors.white },
  mapWrap: { flex: 1, position: 'relative' },
  webFallback: {
    flex: 1,
    position: 'relative',
  },
  webZoneStrip: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  webZonePill: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  webZonePillActive: {
    borderColor: colors.deepMagenta,
    backgroundColor: colors.primaryPinkSoft,
  },
  webZoneText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  reportFab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.deepMagenta,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.pill,
    elevation: 5,
  },
  reportFabText: { color: colors.white, fontWeight: '700', fontSize: 13 },
  zoneCard: {
    backgroundColor: colors.white,
    padding: spacing.md,
    paddingBottom: 96,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  zoneTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  zoneName: { fontSize: 15, fontWeight: '800', color: colors.ink, flex: 1 },
  scorePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill },
  scoreText: { fontSize: 12, fontWeight: '800' },
  zoneSummary: { fontSize: 13, color: colors.inkMuted, marginTop: 4 },
  gmapsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryPinkSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  gmapsText: { fontSize: 12, fontWeight: '700', color: colors.deepMagenta },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: colors.ink },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    padding: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    color: colors.ink,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelText: { color: colors.ink, fontWeight: '700' },
  submitBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.sm,
    backgroundColor: colors.deepMagenta,
    alignItems: 'center',
  },
  submitText: { color: colors.white, fontWeight: '700' },
});
