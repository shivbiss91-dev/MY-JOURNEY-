import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

export default function CommunityScreen() {
  const {
    challenges,
    toggleJoinChallenge,
    leaderboard,
    communityPosts,
    toggleLikePost,
    shareProgressToCommunity,
    achievements,
    user,
  } = useFitForge();

  const [shareNote, setShareNote] = useState('');

  const handleShare = () => {
    if (!shareNote.trim()) return;
    shareProgressToCommunity(shareNote);
    setShareNote('');
  };

  return (
    <ResponsiveShell activeDestination="community">
      <View style={styles.header}>
        <Text style={styles.kicker}>ACCOUNTABILITY · CHALLENGES · LEADERBOARD</Text>
        <Text style={styles.title}>FitForge Community</Text>
        <Text style={styles.subtitle}>
          Compete cleanly on consistency streaks, join monthly challenges, unlock milestones, and share progress updates.
        </Text>
      </View>

      {/* Share Progress Composer */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Share a Milestone ({user.streakDays}-Day Streak)</Text>
        <View style={styles.shareRow}>
          <TextInput
            value={shareNote}
            onChangeText={setShareNote}
            placeholder="Share a PR, workout win, or study milestone..."
            placeholderTextColor={FitForgeColors.textMuted}
            style={styles.input}
          />
          <Pressable
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel="Share progress update to community feed"
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Share</Text>
          </Pressable>
        </View>
      </View>

      {/* Active Challenges */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Active Challenges</Text>
        <View style={styles.list}>
          {challenges.map((ch) => {
            const pct = Math.round(ch.progress * 100);
            return (
              <View key={ch.id} style={styles.challengeItem}>
                <View style={styles.chTop}>
                  <View style={styles.flex1}>
                    <Text style={styles.chTitle}>{ch.title}</Text>
                    <Text style={styles.chSub}>{ch.subtitle}</Text>
                  </View>
                  <Pressable
                    onPress={() => toggleJoinChallenge(ch.id)}
                    style={[styles.joinBtn, ch.joined && styles.joinBtnActive]}
                  >
                    <Text style={[styles.joinBtnText, ch.joined && styles.joinBtnTextActive]}>
                      {ch.joined ? 'Joined' : 'Join'}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${pct}%` }]} />
                </View>

                <View style={styles.chMetaRow}>
                  <Text style={styles.metaText}>{ch.participantsCount} athletes</Text>
                  <Text style={styles.metaText}>
                    {ch.targetLabel} · {ch.daysLeft}d left
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Leaderboard */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weekly Consistency Leaderboard</Text>
        <View style={styles.list}>
          {leaderboard.map((member, index) => (
            <View
              key={member.id}
              style={[styles.lbRow, member.isCurrentUser && styles.lbRowMe]}
            >
              <Text style={styles.lbRank}>#{index + 1}</Text>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{member.initials}</Text>
              </View>
              <View style={styles.flex1}>
                <Text style={styles.lbName}>{member.name}</Text>
                <Text style={styles.metaText}>{member.streakDays}-day streak</Text>
              </View>
              <Text style={styles.lbXp}>{member.xp} XP</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Community Posts Feed */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Community Feed</Text>
        <View style={styles.list}>
          {communityPosts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{post.authorInitials}</Text>
                </View>
                <View style={styles.flex1}>
                  <Text style={styles.lbName}>{post.authorName}</Text>
                  <Text style={styles.metaText}>
                    {post.authorRole} · {post.timeAgo}
                  </Text>
                </View>
                <View style={styles.milestonePill}>
                  <Text style={styles.milestoneText}>{post.milestoneTag}</Text>
                </View>
              </View>

              <Text style={styles.postBody}>{post.content}</Text>

              <View style={styles.postActions}>
                <Pressable
                  onPress={() => toggleLikePost(post.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Support post by ${post.authorName}`}
                  style={styles.likeBtn}
                >
                  <Ionicons
                    name={post.likedByMe ? 'heart' : 'heart-outline'}
                    size={16}
                    color={post.likedByMe ? FitForgeColors.accent : FitForgeColors.textSecondary}
                  />
                  <Text style={[styles.likeText, post.likedByMe && styles.likeTextActive]}>
                    {post.likes} Props
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Achievement Highlights */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Unlocked Badges ({achievements.filter((a) => a.unlocked).length}/{achievements.length})</Text>
        <View style={styles.badgesWrap}>
          {achievements.map((a) => (
            <View key={a.id} style={[styles.badgePill, a.unlocked && styles.badgePillUnlocked]}>
              <Ionicons
                name={a.icon}
                size={14}
                color={a.unlocked ? FitForgeColors.accent : FitForgeColors.textMuted}
              />
              <Text style={[styles.badgeLabel, a.unlocked && styles.badgeLabelUnlocked]}>
                {a.title}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: FitForgeColors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.xl,
    gap: FitForgeSpacing.md,
  },
  cardTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  shareRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: FitForgeColors.textPrimary,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: FitForgeColors.accent,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: FitForgeRadii.md,
  },
  primaryBtnText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 13,
    fontWeight: '800',
  },
  list: {
    gap: FitForgeSpacing.md,
  },
  challengeItem: {
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 10,
  },
  chTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  flex1: {
    flex: 1,
    minWidth: 0,
  },
  chTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  chSub: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  joinBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accent,
  },
  joinBtnActive: {
    backgroundColor: FitForgeColors.accentMuted,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  joinBtnText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 12,
    fontWeight: '800',
  },
  joinBtnTextActive: {
    color: FitForgeColors.accent,
  },
  track: {
    height: 7,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: FitForgeColors.accent,
    borderRadius: FitForgeRadii.pill,
  },
  chMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
  },
  lbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 12,
  },
  lbRowMe: {
    borderColor: FitForgeColors.accentBorder,
    backgroundColor: FitForgeColors.accentMuted,
  },
  lbRank: {
    width: 26,
    color: FitForgeColors.accent,
    fontSize: 14,
    fontWeight: '800',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: FitForgeColors.cardElevated,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  lbName: {
    color: FitForgeColors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  lbXp: {
    color: FitForgeColors.accent,
    fontSize: 14,
    fontWeight: '800',
  },
  postCard: {
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 10,
  },
  postTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  milestonePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  milestoneText: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
  },
  postBody: {
    color: FitForgeColors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
  },
  likeText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  likeTextActive: {
    color: FitForgeColors.accent,
  },
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  badgePillUnlocked: {
    borderColor: FitForgeColors.accentBorder,
    backgroundColor: FitForgeColors.accentMuted,
  },
  badgeLabel: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  badgeLabelUnlocked: {
    color: FitForgeColors.accent,
  },
});
