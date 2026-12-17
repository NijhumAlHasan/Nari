import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MessageCircle, Radio, Send, ShieldCheck, X } from 'lucide-react-native';
import { NariHeader } from '../../../components/NariHeader';
import { getApi, postApi } from '../../../services/apiClient';
import { useAppState } from '../../../state/AppStateContext';
import { colors, radii, spacing } from '../../../theme/tokens';

interface PeerVolunteer {
  id: string;
  name: string;
  distanceMeters: number;
  locationName?: string;
  etaMinutes?: number;
  status: string;
  isVerified?: boolean;
}

interface PeerChatMessage {
  id: string;
  sender: 'user' | 'peer';
  text: string;
  timestamp: string;
}

const FALLBACK_PEERS: PeerVolunteer[] = [
  {
    id: 'peer-1',
    name: 'Farzana Siddiqua',
    distanceMeters: 85,
    locationName: 'Dhanmondi Rd 27 (Outside Lazz Pharma)',
    etaMinutes: 1.5,
    status: 'online',
    isVerified: true,
  },
  {
    id: 'peer-2',
    name: 'Tania Kabir',
    distanceMeters: 140,
    locationName: 'Sobhanbagh Lane (Near Metro Exit)',
    etaMinutes: 2,
    status: 'online',
    isVerified: true,
  },
];

const QUICK_PEER_CHIPS = [
  "I'm being followed",
  'Stay on chat with me',
  'How close are you?',
];

export default function PeerNetworkScreen() {
  const { profile, language } = useAppState();
  const [peers, setPeers] = useState<PeerVolunteer[]>(FALLBACK_PEERS);
  const [loading, setLoading] = useState(true);
  const [broadcasting, setBroadcasting] = useState(false);

  const [activePeer, setActivePeer] = useState<PeerVolunteer | null>(null);
  const [situation, setSituation] = useState<'danger' | 'escort'>('danger');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<PeerChatMessage[]>([]);
  const [sendingChat, setSendingChat] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await getApi<{ peers?: PeerVolunteer[] }>('/api/peer/nearby?lat=23.7806&lng=90.407');
      if (data?.peers?.length) {
        setPeers(data.peers);
      }
      setLoading(false);
    })();
  }, []);

  const openChatWithPeer = (peer: PeerVolunteer, initialText?: string) => {
    setActivePeer(peer);
    setChatMessages([
      {
        id: 'p_init',
        sender: 'peer',
        text:
          initialText ||
          `Hi ${profile.name}, I'm ${peer.name} (${peer.distanceMeters}m away). I'm online and ready to help—where are you right now?`,
        timestamp: 'Now',
      },
    ]);
  };

  const broadcastAlert = async () => {
    setBroadcasting(true);
    try {
      const res = await postApi<{ ok?: boolean; alertedCount?: number; initialMessage?: string }>(
        '/api/peer/broadcast-alert',
        {
          userName: profile.name,
          lat: 23.7806,
          lng: 90.407,
          type: 'emergency_sos',
        }
      );
      Alert.alert(
        'Peer Alert Sent',
        `Notified ${res?.alertedCount ?? peers.length} nearby verified NARI volunteers.`,
        [
          { text: 'OK' },
          ...(peers[0]
            ? [{ text: 'Open Chat', onPress: () => openChatWithPeer(peers[0], res?.initialMessage) }]
            : []),
        ]
      );
    } finally {
      setBroadcasting(false);
    }
  };

  const sendPeerMessage = async (textOverride?: string) => {
    if (!activePeer) return;
    const text = (textOverride ?? chatInput).trim();
    if (!text) return;
    if (!textOverride) setChatInput('');

    const userMsg: PeerChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: 'Now',
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setSendingChat(true);

    try {
      const res = await postApi<{ reply?: string; timestamp?: string }>('/api/peer/chat', {
        message: text,
        situation,
        peerName: activePeer.name,
        userLocation: profile.city || 'Dhaka',
        language,
      });

      const replyText =
        res?.reply ||
        `${activePeer.name} (${activePeer.distanceMeters}m away): Stay in a well-lit area, I'm heading toward you now.`;

      setChatMessages((prev) => [
        ...prev,
        {
          id: `p_${Date.now() + 1}`,
          sender: 'peer',
          text: replyText,
          timestamp: res?.timestamp || 'Now',
        },
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title="Peer Guard" />
      <View style={styles.body}>
        <Pressable style={styles.broadcastBtn} onPress={broadcastAlert} disabled={broadcasting}>
          <Radio size={20} color={colors.white} />
          <Text style={styles.broadcastText}>
            {broadcasting ? 'Broadcasting...' : 'Broadcast Nearby Peer Alert'}
          </Text>
        </Pressable>

        {loading ? (
          <ActivityIndicator color={colors.deepMagenta} />
        ) : (
          <FlatList
            data={peers}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ gap: 10, paddingBottom: 100 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.row}>
                  <ShieldCheck size={22} color={colors.safeGreen} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.meta}>
                      {item.distanceMeters}m away
                      {item.etaMinutes ? ` • ~${item.etaMinutes} min ETA` : ''}
                      {` • ${item.status}`}
                    </Text>
                    {item.locationName ? (
                      <Text style={styles.locText}>{item.locationName}</Text>
                    ) : null}
                  </View>
                  <Pressable style={styles.chatBtn} onPress={() => openChatWithPeer(item)}>
                    <MessageCircle size={16} color={colors.white} />
                    <Text style={styles.chatBtnText}>Chat</Text>
                  </Pressable>
                </View>
              </View>
            )}
          />
        )}
      </View>

      <Modal visible={activePeer !== null} animationType="slide">
        <SafeAreaView style={styles.chatModal}>
          <View style={styles.chatHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.chatTitle}>{activePeer?.name}</Text>
              <Text style={styles.chatSub}>
                {activePeer?.distanceMeters}m away • Verified NARI Responder
              </Text>
            </View>
            <Pressable onPress={() => setActivePeer(null)} hitSlop={12}>
              <X size={24} color={colors.white} />
            </Pressable>
          </View>

          <View style={styles.situationBar}>
            {(['danger', 'escort'] as const).map((mode) => (
              <Pressable
                key={mode}
                style={[styles.modePill, situation === mode && styles.modePillActive]}
                onPress={() => setSituation(mode)}
              >
                <Text style={[styles.modeText, situation === mode && { color: colors.white }]}>
                  {mode === 'danger' ? 'Danger / Harassment' : 'Virtual Escort'}
                </Text>
              </Pressable>
            ))}
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <FlatList
              data={chatMessages}
              keyExtractor={(m) => m.id}
              contentContainerStyle={styles.chatList}
              renderItem={({ item }) => (
                <View
                  style={[
                    styles.bubble,
                    item.sender === 'user' ? styles.userBubble : styles.peerBubble,
                  ]}
                >
                  <Text style={item.sender === 'user' ? styles.userText : styles.peerText}>
                    {item.text}
                  </Text>
                  <Text style={styles.timeText}>{item.timestamp}</Text>
                </View>
              )}
              ListFooterComponent={
                <View style={styles.chipsRow}>
                  {QUICK_PEER_CHIPS.map((chip) => (
                    <Pressable
                      key={chip}
                      style={styles.quickChip}
                      onPress={() => sendPeerMessage(chip)}
                    >
                      <Text style={styles.quickChipText}>{chip}</Text>
                    </Pressable>
                  ))}
                </View>
              }
            />

            <View style={styles.inputBar}>
              <TextInput
                style={styles.input}
                placeholder="Message nearby responder..."
                placeholderTextColor={colors.inkMuted}
                value={chatInput}
                onChangeText={setChatInput}
                onSubmitEditing={() => sendPeerMessage()}
              />
              <Pressable
                style={styles.sendBtn}
                onPress={() => sendPeerMessage()}
                disabled={sendingChat}
              >
                <Send size={18} color={colors.white} />
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.blushBg },
  body: { flex: 1, padding: spacing.md, gap: 14 },
  broadcastBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.deepMagenta,
    paddingVertical: 14,
    borderRadius: radii.md,
  },
  broadcastText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  card: {
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontSize: 15, fontWeight: '700', color: colors.ink },
  meta: { fontSize: 12, color: colors.inkMuted, marginTop: 2 },
  locText: { fontSize: 11, color: colors.deepMagenta, marginTop: 2 },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryPink,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  chatBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  chatModal: { flex: 1, backgroundColor: colors.blushBg },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.deepMagenta,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    gap: 12,
  },
  chatTitle: { color: colors.white, fontSize: 17, fontWeight: '800' },
  chatSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12 },
  situationBar: {
    flexDirection: 'row',
    gap: 8,
    padding: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.blushBg,
    alignItems: 'center',
  },
  modePillActive: { backgroundColor: colors.deepMagenta },
  modeText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  chatList: { padding: spacing.md, gap: 10 },
  bubble: { maxWidth: '82%', padding: 12, borderRadius: radii.md, gap: 4 },
  peerBubble: { alignSelf: 'flex-start', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.deepMagenta },
  peerText: { color: colors.ink, fontSize: 14, lineHeight: 20 },
  userText: { color: colors.white, fontSize: 14, lineHeight: 20 },
  timeText: { fontSize: 10, color: 'rgba(107,100,114,0.7)', alignSelf: 'flex-end' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  quickChip: {
    backgroundColor: colors.primaryPinkSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  quickChipText: { color: colors.deepMagenta, fontSize: 12, fontWeight: '700' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: { flex: 1, fontSize: 14, color: colors.ink, paddingVertical: 8 },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.deepMagenta,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
