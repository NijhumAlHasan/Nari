import React, { useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react-native';
import { NariHeader } from '../../components/NariHeader';
import { getSafetyAiReply } from '../../services/chatbotService';
import { ChatMessage } from '../../types/nari';
import { colors, radii, spacing } from '../../theme/tokens';

const QUICK_PROMPTS = ['Need Help', 'Wanna know your location?', 'Need Safety tips?'];

export default function ChatbotScreen() {
  const { t } = useTranslation();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm0',
      sender: 'ai',
      text: t('aiGreeting'),
      timestamp: 'Now',
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;
    if (!textToSend) setInput('');

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: 'Now',
    };
    setMessages((prev) => [...prev, userMsg]);

    const reply = await getSafetyAiReply(query);
    const aiMsg: ChatMessage = {
      id: `a_${Date.now() + 1}`,
      sender: 'ai',
      text: reply,
      timestamp: 'Now',
    };
    setMessages((prev) => [...prev, aiMsg]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title={t('aiTitle')} showBack />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.sender === 'user' ? styles.userBubble : styles.aiBubble,
              ]}
            >
              <Text style={item.sender === 'user' ? styles.userText : styles.aiText}>
                {item.text}
              </Text>
            </View>
          )}
          ListFooterComponent={
            <View style={styles.promptsWrap}>
              {QUICK_PROMPTS.map((p) => (
                <Pressable key={p} style={styles.promptChip} onPress={() => sendMessage(p)}>
                  <Text style={styles.promptText}>{p}</Text>
                </Pressable>
              ))}
            </View>
          }
        />

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder={t('aiInputPlaceholder')}
            placeholderTextColor={colors.inkMuted}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => sendMessage()}
          />
          <Pressable style={styles.sendBtn} onPress={() => sendMessage()}>
            <Send size={18} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryPink },
  list: { padding: spacing.md, gap: 10 },
  bubble: {
    maxWidth: '82%',
    padding: 12,
    borderRadius: radii.md,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.deepMagenta,
  },
  aiText: { color: colors.ink, fontSize: 14, lineHeight: 20 },
  userText: { color: colors.white, fontSize: 14, lineHeight: 20 },
  promptsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: spacing.sm,
  },
  promptChip: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  promptText: { color: colors.deepMagenta, fontSize: 12, fontWeight: '700' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 8,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.deepMagenta,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
