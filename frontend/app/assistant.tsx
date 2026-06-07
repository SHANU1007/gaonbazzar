// Polished AI Assistant — chat with Claude Sonnet 4.5 + voice via Whisper.
// UX: hero welcome, quick-prompt chips, animated typing dots, recording overlay
// with waveform + timer + cancel, pulsing mic, long-press to copy, clear chat.
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { AudioModule, RecordingPresets, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import * as FileSystem from "expo-file-system/legacy";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { apiPost, apiUpload } from "@/src/api";
import { useToast } from "@/src/components/Toast";
import { tr, TKey } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type Msg = { role: "user" | "assistant"; content: string; ts: number };

const QUICK_PROMPTS: { key: TKey; icon: keyof typeof MaterialCommunityIcons.glyphMap; color: string }[] = [
  { key: "ai_q_today", icon: "calendar-today", color: "#F5A623" },
  { key: "ai_q_low_stock", icon: "package-variant", color: "#E53935" },
  { key: "ai_q_top_sell", icon: "trophy", color: "#4CAF50" },
  { key: "ai_q_gst", icon: "calculator", color: "#87CEEB" },
];

const haptic = (style: "light" | "medium" | "success" | "warn" = "light") => {
  if (Platform.OS === "web") return;
  try {
    if (style === "success") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (style === "warn") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    else if (style === "medium") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {}
};

// ── Animated three-dot typing indicator ─────────────────────────────────────
function TypingDots() {
  const d1 = useRef(new Animated.Value(0)).current;
  const d2 = useRef(new Animated.Value(0)).current;
  const d3 = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const make = (v: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(v, { toValue: -5, duration: 300, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
          Animated.timing(v, { toValue: 0, duration: 300, useNativeDriver: true, easing: Easing.in(Easing.quad) }),
        ]),
      );
    const a = make(d1, 0);
    const b = make(d2, 150);
    const c = make(d3, 300);
    a.start(); b.start(); c.start();
    return () => { a.stop(); b.stop(); c.stop(); };
  }, [d1, d2, d3]);
  return (
    <View style={{ flexDirection: "row", gap: 6, alignItems: "center", height: 18 }}>
      {[d1, d2, d3].map((v, i) => (
        <Animated.View
          key={i}
          style={{
            width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.secondary,
            transform: [{ translateY: v }],
          }}
        />
      ))}
    </View>
  );
}

// ── Animated waveform during recording ──────────────────────────────────────
function Waveform({ active }: { active: boolean }) {
  const bars = useRef([...Array(18)].map(() => new Animated.Value(8))).current;
  useEffect(() => {
    if (!active) return;
    const loops = bars.map((b, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 40),
          Animated.timing(b, { toValue: 6 + Math.random() * 24, duration: 350, useNativeDriver: false, easing: Easing.inOut(Easing.quad) }),
          Animated.timing(b, { toValue: 6 + Math.random() * 24, duration: 350, useNativeDriver: false, easing: Easing.inOut(Easing.quad) }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [active, bars]);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 3, height: 32 }}>
      {bars.map((b, i) => (
        <Animated.View
          key={i}
          style={{
            width: 3, borderRadius: 2, backgroundColor: "#fff", height: b,
          }}
        />
      ))}
    </View>
  );
}

// ── Animated pulsing mic ────────────────────────────────────────────────────
function PulseRing({ active }: { active: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    if (!active) {
      scale.setValue(1); opacity.setValue(0); return;
    }
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.6, duration: 1200, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.5, duration: 0, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 1200, useNativeDriver: true }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, scale, opacity]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute", width: 56, height: 56, borderRadius: 28,
        backgroundColor: COLORS.danger,
        transform: [{ scale }], opacity,
      }}
    />
  );
}

export default function AssistantScreen() {
  const { lang, user } = useStore();
  const router = useRouter();
  const toast = useToast();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const listRef = useRef<FlatList<Msg>>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recState = useAudioRecorderState(recorder);
  const isRecording = recState.isRecording;
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelledRef = useRef(false);

  // Greeting
  const greeting = tr("ai_greeting", lang);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== "web") {
        const { granted } = await AudioModule.requestRecordingPermissionsAsync();
        if (!granted) console.log("Mic permission not granted");
      }
    })();
  }, []);

  useEffect(() => {
    if (isRecording) {
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } else {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    };
  }, [isRecording]);

  const scrollToEnd = () => setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    haptic("light");
    setMessages((m) => [...m, { role: "user", content: trimmed, ts: Date.now() }]);
    setInput("");
    setLoading(true);
    scrollToEnd();
    try {
      const r = await apiPost<{ reply: string; session_id: string }>("/ai/chat", {
        message: trimmed,
        session_id: sessionId,
        language: lang,
      });
      setSessionId(r.session_id);
      setMessages((m) => [...m, { role: "assistant", content: r.reply, ts: Date.now() }]);
      haptic("success");
    } catch (e: any) {
      toast.show(e.message || "Error", "error");
      haptic("warn");
    } finally {
      setLoading(false);
      scrollToEnd();
    }
  };

  const startRecord = async () => {
    try {
      if (Platform.OS === "web") {
        toast.show(tr("ai_voice_mobile_only", lang), "info");
        return;
      }
      haptic("medium");
      cancelledRef.current = false;
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch (e: any) {
      toast.show(e.message || "Mic error", "error");
    }
  };

  const cancelRecord = async () => {
    try {
      cancelledRef.current = true;
      await recorder.stop();
      haptic("warn");
      toast.show(tr("ai_voice_cancelled", lang), "info");
    } catch {}
  };

  const stopRecord = async () => {
    try {
      await recorder.stop();
      haptic("light");
      if (cancelledRef.current) return;
      if (recordSeconds < 1) {
        toast.show(tr("ai_voice_too_short", lang), "info");
        return;
      }
      const uri = recorder.uri;
      if (!uri) return;
      setTranscribing(true);
      const info = await FileSystem.getInfoAsync(uri);
      if (!info.exists) throw new Error("Audio file missing");
      const form = new FormData();
      form.append("audio", { uri, name: "voice.m4a", type: "audio/m4a" } as any);
      form.append("language", lang);
      const r = await apiUpload<{ text: string }>("/voice/transcribe", form);
      if (r.text) await send(r.text);
      else toast.show(tr("ai_voice_too_short", lang), "info");
    } catch (e: any) {
      toast.show(e.message || "Voice error", "error");
      haptic("warn");
    } finally {
      setTranscribing(false);
    }
  };

  const onCopyMessage = async (text: string) => {
    try {
      await Clipboard.setStringAsync(text);
      toast.show(tr("copied", lang), "success");
      haptic("light");
    } catch {}
  };

  const clearChat = () => {
    setMessages([]);
    setSessionId(null);
    toast.show(tr("ai_cleared", lang), "info");
    haptic("light");
  };

  const mmss = (s: number) => {
    const m = Math.floor(s / 60); const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const hasChat = messages.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Custom gradient header */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.headerIconBtn} testID="ai-back-btn">
              <Ionicons name="chevron-back" size={24} color={COLORS.primaryFg} />
            </TouchableOpacity>
            <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={styles.botAvatar}>
                <Text style={{ fontSize: 22 }}>🌾</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle} numberOfLines={1}>{tr("assistant", lang)}</Text>
                <Text style={styles.headerSubtitle} numberOfLines={1}>{tr("ai_powered_by", lang)}</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={clearChat}
              style={styles.headerIconBtn}
              disabled={!hasChat}
              testID="ai-clear-btn"
            >
              <Ionicons name="trash-outline" size={20} color={hasChat ? COLORS.primaryFg : "rgba(66,40,0,0.3)"} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Welcome hero (visible when chat is empty) */}
        {!hasChat ? (
          <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 40 }}>
            <View style={styles.heroCard}>
              <View style={styles.heroBot}>
                <Text style={{ fontSize: 44 }}>🤖</Text>
              </View>
              <Text style={styles.heroTitle}>{greeting}</Text>
              <Text style={styles.heroSubtitle}>
                {user?.shop_name ? `🏪 ${user.shop_name}` : tr("ai_powered_by", lang)}
              </Text>
            </View>

            <Text style={styles.sectionLabel}>{tr("ai_what_can_i_do", lang)}</Text>
            <View style={styles.suggestGrid}>
              {QUICK_PROMPTS.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  style={styles.suggestCard}
                  onPress={() => send(tr(p.key, lang))}
                  testID={`ai-quick-${p.key}`}
                  activeOpacity={0.85}
                >
                  <View style={[styles.suggestIcon, { backgroundColor: p.color + "22" }]}>
                    <MaterialCommunityIcons name={p.icon} size={22} color={p.color} />
                  </View>
                  <Text style={styles.suggestText} numberOfLines={3}>{tr(p.key, lang)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(_, idx) => String(idx)}
            contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.md, paddingBottom: 24 }}
            onContentSizeChange={scrollToEnd}
            renderItem={({ item }) => {
              const isUser = item.role === "user";
              return (
                <View style={[styles.row, isUser ? styles.rowEnd : styles.rowStart]}>
                  {!isUser && (
                    <View style={styles.miniAvatar}>
                      <Text style={{ fontSize: 16 }}>🌾</Text>
                    </View>
                  )}
                  <Pressable
                    onLongPress={() => onCopyMessage(item.content)}
                    delayLongPress={300}
                    style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]}
                    testID={`msg-${item.role}`}
                  >
                    <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>{item.content}</Text>
                  </Pressable>
                  {isUser && (
                    <View style={[styles.miniAvatar, { backgroundColor: COLORS.primary }]}>
                      <Ionicons name="person" size={14} color={COLORS.primaryFg} />
                    </View>
                  )}
                </View>
              );
            }}
            ListFooterComponent={
              loading ? (
                <View style={[styles.row, styles.rowStart]}>
                  <View style={styles.miniAvatar}>
                    <Text style={{ fontSize: 16 }}>🌾</Text>
                  </View>
                  <View style={[styles.bubble, styles.bubbleAi, { paddingVertical: 14 }]}>
                    <TypingDots />
                  </View>
                </View>
              ) : null
            }
          />
        )}

        {/* Recording overlay (above input bar) */}
        {isRecording && (
          <View style={styles.recordOverlay}>
            <LinearGradient
              colors={["#E53935", "#C62828"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.recordOverlayInner}
            >
              <View style={styles.recDot} />
              <Text style={styles.recTime}>{mmss(recordSeconds)}</Text>
              <View style={{ flex: 1 }}>
                <Waveform active={isRecording} />
              </View>
              <TouchableOpacity onPress={cancelRecord} style={styles.recCancel} testID="ai-cancel-rec">
                <Ionicons name="close" size={18} color="#fff" />
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}

        {transcribing && (
          <View style={styles.transcribingBar}>
            <ActivityIndicator color={COLORS.accent} />
            <Text style={styles.transcribingText}>{tr("ai_listening", lang)}</Text>
          </View>
        )}

        {/* Input bar */}
        <SafeAreaView edges={["bottom"]} style={{ backgroundColor: COLORS.surface }}>
          <View style={styles.inputBar}>
            <TextInput
              style={styles.textInput}
              value={input}
              onChangeText={setInput}
              placeholder={tr("type_message", lang)}
              placeholderTextColor={COLORS.textMuted}
              multiline
              testID="ai-input"
              editable={!loading}
              onSubmitEditing={() => send(input)}
            />
            <View style={{ position: "relative", alignItems: "center", justifyContent: "center", width: 48, height: 48 }}>
              <PulseRing active={isRecording} />
              <TouchableOpacity
                style={[styles.micBtn, isRecording && styles.micBtnActive]}
                onPress={isRecording ? stopRecord : startRecord}
                disabled={transcribing || loading}
                testID="ai-mic-btn"
                activeOpacity={0.8}
              >
                <Ionicons name={isRecording ? "stop" : "mic"} size={22} color="#fff" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.sendBtn, (!input.trim() || loading) && { opacity: 0.45 }]}
              onPress={() => send(input)}
              disabled={loading || !input.trim()}
              testID="ai-send-btn"
              activeOpacity={0.8}
            >
              <Ionicons name="send" size={20} color={COLORS.primaryFg} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Header
  header: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.md,
  },
  headerIconBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: "center", justifyContent: "center",
  },
  botAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.4)",
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: COLORS.primaryFg },
  headerSubtitle: { fontSize: 11, fontWeight: "600", color: "rgba(66,40,0,0.75)", marginTop: 1 },

  // Hero
  heroCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl,
    alignItems: "center", borderWidth: 1, borderColor: COLORS.border,
    marginTop: SPACING.md, marginBottom: SPACING.lg,
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2,
  },
  heroBot: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: COLORS.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginBottom: SPACING.md,
    borderWidth: 2, borderColor: COLORS.primary,
  },
  heroTitle: { ...TYPE.h3, textAlign: "center", marginBottom: 6 },
  heroSubtitle: { fontSize: 13, color: COLORS.textMuted, textAlign: "center" },

  sectionLabel: { fontSize: 13, fontWeight: "700", color: COLORS.textSecondary, marginBottom: SPACING.md, marginLeft: 4 },
  suggestGrid: {
    flexDirection: "row", flexWrap: "wrap", gap: SPACING.md,
  },
  suggestCard: {
    flexBasis: "47%", flexGrow: 1,
    backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm, minHeight: 110,
  },
  suggestIcon: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  suggestText: { fontSize: 13, color: COLORS.textPrimary, fontWeight: "600", lineHeight: 18 },

  // Chat rows
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  rowStart: { justifyContent: "flex-start" },
  rowEnd: { justifyContent: "flex-end" },
  miniAvatar: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.surfaceAlt,
    alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border,
  },

  bubble: {
    padding: SPACING.md, borderRadius: RADIUS.lg, maxWidth: "78%",
  },
  bubbleAi: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    borderTopLeftRadius: 4,
  },
  bubbleUser: {
    backgroundColor: COLORS.primary, borderTopRightRadius: 4,
  },
  bubbleText: { fontSize: 15, color: COLORS.textPrimary, lineHeight: 22 },
  bubbleTextUser: { color: COLORS.primaryFg, fontWeight: "600" },

  // Recording overlay
  recordOverlay: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm },
  recordOverlayInner: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingHorizontal: SPACING.md, paddingVertical: 10,
    borderRadius: RADIUS.lg,
  },
  recDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#fff" },
  recTime: { color: "#fff", fontWeight: "800", fontSize: 14, fontVariant: ["tabular-nums"] },
  recCancel: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center", justifyContent: "center",
  },

  // Transcribing bar
  transcribingBar: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: SPACING.lg, paddingVertical: 8,
    backgroundColor: "#E0F7FA", borderTopWidth: 1, borderTopColor: "#B2EBF2",
  },
  transcribingText: { fontWeight: "700", color: COLORS.accent },

  // Input bar
  inputBar: {
    flexDirection: "row", alignItems: "flex-end", gap: 8,
    paddingHorizontal: SPACING.md, paddingTop: SPACING.md, paddingBottom: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  textInput: {
    flex: 1, minHeight: 44, maxHeight: 110, paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, fontSize: 16, color: COLORS.textPrimary,
  },
  micBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.accent,
    alignItems: "center", justifyContent: "center",
  },
  micBtnActive: { backgroundColor: COLORS.danger },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary,
    alignItems: "center", justifyContent: "center",
  },
});
