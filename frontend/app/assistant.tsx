// AI Assistant chat with Claude Sonnet 4.5 + voice input via Whisper.
import { Ionicons } from "@expo/vector-icons";
import { AudioModule, RecordingPresets, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import * as FileSystem from "expo-file-system/legacy";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { apiPost, apiUpload } from "@/src/api";
import { Header } from "@/src/components/Header";
import { useToast } from "@/src/components/Toast";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type Msg = { role: "user" | "assistant"; content: string };

export default function AssistantScreen() {
  const { lang } = useStore();
  const router = useRouter();
  const toast = useToast();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: tr("ai_greeting", lang) },
  ]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const listRef = useRef<FlatList<Msg>>(null);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recState = useAudioRecorderState(recorder);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== "web") {
        const { granted } = await AudioModule.requestRecordingPermissionsAsync();
        if (!granted) {
          console.log("Mic permission not granted");
        }
      }
    })();
  }, []);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const r = await apiPost<{ reply: string; session_id: string }>("/ai/chat", {
        message: trimmed,
        session_id: sessionId,
        language: lang,
      });
      setSessionId(r.session_id);
      setMessages((m) => [...m, { role: "assistant", content: r.reply }]);
    } catch (e: any) {
      toast.show(e.message || "Error", "error");
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  };

  const startRecord = async () => {
    try {
      if (Platform.OS === "web") {
        toast.show("Voice input mobile par chalega 🎙️", "info");
        return;
      }
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch (e: any) {
      toast.show(e.message || "Mic error", "error");
    }
  };

  const stopRecord = async () => {
    try {
      await recorder.stop();
      const uri = recorder.uri;
      if (!uri) return;
      setTranscribing(true);
      const info = await FileSystem.getInfoAsync(uri);
      if (!info.exists) throw new Error("Audio file missing");
      const form = new FormData();
      form.append("audio", {
        uri,
        name: "voice.m4a",
        type: "audio/m4a",
      } as any);
      form.append("language", lang);
      const r = await apiUpload<{ text: string }>("/voice/transcribe", form);
      if (r.text) {
        await send(r.text);
      } else {
        toast.show("Kuch samajh nahi paya, dobara bolen 🙏", "info");
      }
    } catch (e: any) {
      toast.show(e.message || "Voice error", "error");
    } finally {
      setTranscribing(false);
    }
  };

  const isRecording = recState.isRecording;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("assistant", lang)} subtitle="🤖 Claude Sonnet 4.5" showBack onBack={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(_, idx) => String(idx)}
          contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.sm }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => {
            const isUser = item.role === "user";
            return (
              <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]} testID={`msg-${item.role}`}>
                {!isUser && <Text style={styles.aiTag}>🌾 गाँव बाज़ार AI</Text>}
                <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>{item.content}</Text>
              </View>
            );
          }}
          ListFooterComponent={loading ? (
            <View style={[styles.bubble, styles.bubbleAi]}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : null}
        />

        {transcribing && (
          <View style={styles.banner}>
            <ActivityIndicator color={COLORS.accent} />
            <Text style={styles.bannerText}>Awaaz samajh raha hai...</Text>
          </View>
        )}
        {isRecording && (
          <View style={[styles.banner, { backgroundColor: "#FFEBEE" }]}>
            <View style={styles.pulse} />
            <Text style={[styles.bannerText, { color: COLORS.danger }]}>{tr("recording", lang)}</Text>
          </View>
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder={tr("type_message", lang)}
            placeholderTextColor={COLORS.textMuted}
            multiline
            testID="ai-input"
          />
          <TouchableOpacity
            style={[styles.micBtn, isRecording && styles.micBtnActive]}
            onPress={isRecording ? stopRecord : startRecord}
            disabled={transcribing}
            testID="ai-mic-btn"
          >
            <Ionicons name={isRecording ? "stop" : "mic"} size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.sendBtn} onPress={() => send(input)} disabled={loading || !input.trim()} testID="ai-send-btn">
            <Ionicons name="send" size={20} color={COLORS.primaryFg} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    padding: SPACING.md, borderRadius: RADIUS.lg, maxWidth: "85%",
  },
  bubbleAi: {
    backgroundColor: COLORS.surface, alignSelf: "flex-start",
    borderWidth: 1, borderColor: COLORS.border, borderTopLeftRadius: 4,
  },
  bubbleUser: {
    backgroundColor: COLORS.primary, alignSelf: "flex-end",
    borderTopRightRadius: 4,
  },
  bubbleText: { ...TYPE.body, color: COLORS.textPrimary },
  bubbleTextUser: { color: COLORS.primaryFg, fontWeight: "600" },
  aiTag: { fontSize: 11, fontWeight: "800", color: COLORS.secondary, marginBottom: 4 },
  banner: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: SPACING.lg, paddingVertical: 8,
    backgroundColor: "#E0F7FA",
  },
  bannerText: { fontWeight: "700", color: COLORS.accent },
  pulse: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.danger },
  inputBar: {
    flexDirection: "row", alignItems: "flex-end", gap: 8,
    padding: SPACING.md, backgroundColor: COLORS.surface,
    borderTopWidth: 1, borderTopColor: COLORS.border, paddingBottom: SPACING.lg,
  },
  textInput: {
    flex: 1, minHeight: 44, maxHeight: 100, paddingHorizontal: 14, paddingVertical: 10,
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
