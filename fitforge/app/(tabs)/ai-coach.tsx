import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AiCoachOrb } from '@/components/fitforge/AiCoachOrb';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

export default function AiCoachScreen() {
  const {
    availableAgents,
    activeAgent,
    setActiveAgent,
    chatMessages,
    isAiTyping,
    sendChatMessage,
    clearChatHistory,
    aiActions,
    approveAiAction,
    rejectAiAction,
    gatewayOnline,
    lowPower3D,
  } = useFitForge();

  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const handleSend = () => {
    const clean = input.trim();
    if (!clean || isAiTyping) return;
    setInput('');
    sendChatMessage(clean);
  };

  const handleVoiceInput = () => {
    setVoiceNotice(null);
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      setVoiceNotice('Voice dictation uses the Web Speech API on supported desktop browsers.');
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice('Speech recognition is not supported in this browser.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNotice('Microphone access denied or voice input unavailable.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Unable to initialize browser voice recognition.');
    }
  };

  return (
    <ResponsiveShell activeDestination="ai-coach">
      <View style={styles.heroCard}>
        <AiCoachOrb isThinking={isAiTyping || isListening} size={66} lowPower={lowPower3D} />

        <View style={styles.headerText}>
          <Text style={styles.kicker}>AUTOMATIC MULTI-PROVIDER AI COORDINATOR</Text>
          <Text style={styles.title}>AI Companion & Coach</Text>
          <Text style={styles.subtitle}>
            {isAiTyping
              ? `${activeAgent} is evaluating your permitted profile & routing to the best free model...`
              : 'Routes across Gemini, NVIDIA NIM, OpenAI & Claude with ₹0 budget protection and offline fallback.'}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <View style={[styles.statusPill, gatewayOnline && styles.statusPillLive]}>
            <View style={[styles.statusDot, gatewayOnline && styles.statusDotLive]} />
            <Text style={[styles.statusText, gatewayOnline && styles.statusTextLive]}>
              {gatewayOnline ? 'Gateway Online :8000' : 'Offline Fallback'}
            </Text>
          </View>

          <Pressable
            onPress={clearChatHistory}
            accessibilityRole="button"
            accessibilityLabel="Clear conversation history"
            style={({ pressed }) => [styles.clearBtn, pressed && styles.pressed]}
          >
            <Ionicons name="trash-outline" size={16} color={FitForgeColors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {voiceNotice && (
        <View style={styles.noticeBar}>
          <Ionicons name="information-circle-outline" size={16} color={FitForgeColors.warning} />
          <Text style={styles.noticeText}>{voiceNotice}</Text>
        </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.agentRow}
      >
        {availableAgents.map((agent) => {
          const isSel = activeAgent === agent;
          return (
            <Pressable
              key={agent}
              onPress={() => setActiveAgent(agent)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSel }}
              style={[styles.agentChip, isSel && styles.agentChipActive]}
            >
              <Text style={[styles.agentChipText, isSel && styles.agentChipTextActive]}>
                {agent}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {aiActions.length > 0 && (
        <View style={styles.actionsBox}>
          <Text style={styles.actionsHeader}>
            PERMISSIONED AI ACTION ENGINE ({aiActions.filter((a) => a.status === 'pending_approval').length} awaiting approval)
          </Text>
          {aiActions.slice(0, 4).map((act) => (
            <View key={act.id} style={styles.actionRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.actionTitle}>{act.title}</Text>
                <Text style={styles.actionMeta}>
                  {act.agentName} · Risk: {act.riskLevel.toUpperCase()} · {act.status.replace('_', ' ')}
                  {act.resultSummary ? ` · ${act.resultSummary}` : ''}
                </Text>
              </View>
              {act.status === 'pending_approval' && (
                <View style={styles.actionBtns}>
                  <Pressable
                    onPress={() => approveAiAction(act.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Approve AI action ${act.title}`}
                    style={styles.approveBtn}
                  >
                    <Text style={styles.approveBtnText}>Approve</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => rejectAiAction(act.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Reject AI action ${act.title}`}
                    style={styles.rejectBtn}
                  >
                    <Text style={styles.rejectBtnText}>Reject</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      <View style={styles.chatBox}>
        <View style={styles.messagesList}>
          {chatMessages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.msgWrap,
                msg.isUser ? styles.msgWrapUser : styles.msgWrapAi,
              ]}
            >
              {!msg.isUser && (
                <View style={styles.msgHeader}>
                  <Ionicons name="sparkles" size={12} color={FitForgeColors.accent} />
                  <Text style={styles.msgAgent}>{msg.agentType}</Text>
                  <View style={styles.providerBadge}>
                    <Text style={styles.providerBadgeText}>
                      {msg.providerName.toUpperCase()}
                      {msg.latencyMs > 0 ? ` · ${Math.round(msg.latencyMs)}ms` : ''}
                    </Text>
                  </View>
                </View>
              )}

              <View
                style={[
                  styles.bubble,
                  msg.isUser ? styles.bubbleUser : styles.bubbleAi,
                ]}
              >
                <Text style={[styles.bubbleText, msg.isUser && styles.bubbleTextUser]}>
                  {msg.text}
                </Text>
              </View>

              {!msg.isUser && msg.suggestions.length > 0 && (
                <View style={styles.suggestionsWrap}>
                  {msg.suggestions.map((sug) => (
                    <Pressable
                      key={sug}
                      onPress={() => sendChatMessage(sug)}
                      style={({ pressed }) => [styles.suggestionChip, pressed && styles.pressed]}
                    >
                      <Text style={styles.suggestionText}>{sug}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          ))}

          {isAiTyping && (
            <View style={styles.typingRow}>
              <ActivityIndicator size="small" color={FitForgeColors.accent} />
              <Text style={styles.typingText}>{activeAgent} is thinking...</Text>
            </View>
          )}
        </View>

        <View style={styles.composerRow}>
          <Pressable
            onPress={handleVoiceInput}
            accessibilityRole="button"
            accessibilityLabel="Voice input"
            style={[styles.voiceBtn, isListening && styles.voiceBtnActive]}
          >
            <Ionicons
              name={isListening ? 'mic' : 'mic-outline'}
              size={18}
              color={isListening ? FitForgeColors.textOnAccent : FitForgeColors.accent}
            />
          </Pressable>

          <TextInput
            value={input}
            onChangeText={setInput}
            onSubmitEditing={handleSend}
            placeholder={`Ask ${activeAgent}...`}
            placeholderTextColor={FitForgeColors.textMuted}
            style={styles.input}
          />
          <Pressable
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel="Send message to AI Coach"
            style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed]}
          >
            <Ionicons name="send" size={17} color={FitForgeColors.textOnAccent} />
          </Pressable>
        </View>
      </View>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    padding: FitForgeSpacing.lg,
  },
  headerText: {
    flex: 1,
    minWidth: 210,
    gap: 4,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.0,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  statusPillLive: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accentBorder,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: FitForgeColors.warning,
  },
  statusDotLive: {
    backgroundColor: FitForgeColors.accent,
  },
  statusText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  statusTextLive: {
    color: FitForgeColors.accent,
  },
  clearBtn: {
    width: 36,
    height: 36,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: FitForgeColors.warningMuted,
    borderRadius: FitForgeRadii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  noticeText: {
    color: FitForgeColors.warning,
    fontSize: 12,
    flex: 1,
  },
  agentRow: {
    gap: 8,
    paddingVertical: 2,
  },
  agentChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  agentChipActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  agentChipText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  agentChipTextActive: {
    color: FitForgeColors.textOnAccent,
  },
  chatBox: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: FitForgeSpacing.lg,
  },
  messagesList: {
    gap: FitForgeSpacing.md,
  },
  msgWrap: {
    gap: 6,
    maxWidth: '88%',
  },
  msgWrapUser: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  msgWrapAi: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  msgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  msgAgent: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '800',
  },
  providerBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  providerBadgeText: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  bubble: {
    borderRadius: FitForgeRadii.lg,
    padding: 14,
  },
  bubbleUser: {
    backgroundColor: FitForgeColors.accent,
  },
  bubbleAi: {
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  bubbleText: {
    color: FitForgeColors.textPrimary,
    fontSize: 14,
    lineHeight: 21,
  },
  bubbleTextUser: {
    color: FitForgeColors.textOnAccent,
    fontWeight: '600',
  },
  suggestionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  suggestionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  suggestionText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '600',
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typingText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '600',
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: FitForgeColors.border,
    paddingTop: FitForgeSpacing.md,
  },
  voiceBtn: {
    width: 44,
    height: 44,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBtnActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  input: {
    flex: 1,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: FitForgeColors.textPrimary,
    fontSize: 14,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  actionsBox: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.cyanBorder,
    padding: FitForgeSpacing.md,
    gap: 10,
  },
  actionsHeader: {
    color: FitForgeColors.accentSecondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 10,
  },
  actionTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  actionMeta: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
  },
  actionBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  approveBtn: {
    backgroundColor: FitForgeColors.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
  },
  approveBtnText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 11,
    fontWeight: '800',
  },
  rejectBtn: {
    backgroundColor: FitForgeColors.cardElevated,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
  },
  rejectBtnText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
});
