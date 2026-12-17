import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Camera } from 'lucide-react-native';
import { NariHeader } from '../../components/NariHeader';
import { COMMUNITY_POSTS, COMMUNITY_STORIES } from '../../data/mockSafetyData';
import { getApi } from '../../services/apiClient';
import { CommunityPost } from '../../types/nari';
import { colors, radii, spacing } from '../../theme/tokens';

export default function CommunityScreen() {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<CommunityPost[]>(COMMUNITY_POSTS);
  const [activePost, setActivePost] = useState<CommunityPost | null>(null);

  useEffect(() => {
    (async () => {
      const res = await getApi<{ posts?: CommunityPost[] }>('/api/community/posts');
      if (res?.posts?.length) setPosts(res.posts);
    })();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title={t('todaysUpdate')} showBack />

      <ScrollView contentContainerStyle={styles.scroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storiesRow}>
          <View style={styles.storyItem}>
            <View style={[styles.storyAvatar, styles.addStory]}>
              <Camera size={20} color={colors.deepMagenta} />
            </View>
            <Text style={styles.storyName}>Post</Text>
          </View>
          {COMMUNITY_STORIES.map((st) => (
            <View key={st.id} style={styles.storyItem}>
              <View style={styles.storyAvatar}>
                <Text style={styles.storyInitial}>{st.name.slice(0, 1)}</Text>
              </View>
              <Text style={styles.storyName}>{st.name}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.feed}>
          {posts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postHeader}>
                <Text style={styles.postAuthor}>{post.author}</Text>
                <View style={styles.tagPill}>
                  <Text style={styles.tagText}>{post.tag}</Text>
                </View>
              </View>
              <Text style={styles.postTitle}>{post.title}</Text>
              <Text style={styles.postSummary}>{post.summary}</Text>
              <View style={styles.postFooter}>
                <Text style={styles.postTime}>{post.publishedAt}</Text>
                <Pressable onPress={() => setActivePost(post)}>
                  <Text style={styles.readMore}>{t('readMore')} →</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={activePost !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTag}>{activePost?.tag}</Text>
            <Text style={styles.modalTitle}>{activePost?.title}</Text>
            <Text style={styles.modalBody}>{activePost?.body}</Text>
            <Pressable style={styles.closeBtn} onPress={() => setActivePost(null)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryPink },
  scroll: { paddingBottom: spacing.xl },
  storiesRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: 14,
  },
  storyItem: { alignItems: 'center', gap: 4 },
  storyAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.deepMagenta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addStory: { borderStyle: 'dashed' },
  storyInitial: { fontSize: 18, fontWeight: '800', color: colors.deepMagenta },
  storyName: { color: colors.white, fontSize: 12, fontWeight: '600' },
  feed: { paddingHorizontal: spacing.md, gap: 12 },
  postCard: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: 8,
  },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  postAuthor: { fontSize: 13, fontWeight: '700', color: colors.inkMuted },
  tagPill: {
    backgroundColor: colors.primaryPinkSoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  tagText: { fontSize: 11, fontWeight: '700', color: colors.deepMagenta },
  postTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  postSummary: { fontSize: 13, color: colors.inkMuted, lineHeight: 19 },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  postTime: { fontSize: 11, color: colors.inkMuted },
  readMore: { fontSize: 13, fontWeight: '800', color: colors.deepMagenta },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: 10,
  },
  modalTag: { fontSize: 12, fontWeight: '800', color: colors.deepMagenta },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  modalBody: { fontSize: 14, color: colors.ink, lineHeight: 22 },
  closeBtn: {
    marginTop: spacing.sm,
    backgroundColor: colors.deepMagenta,
    paddingVertical: 12,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  closeText: { color: colors.white, fontWeight: '700' },
});
