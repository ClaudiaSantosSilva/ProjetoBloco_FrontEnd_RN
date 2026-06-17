import { useState } from "react";
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { login, register, resgatarPacotePendente } from "../services/authClient";
import { colors } from "../theme";

export default function AuthForm({ mode, onSuccess }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [erro, setErro] = useState(null);

  const isRegister = mode === "register";

  const [prevMode, setPrevMode] = useState(mode);
  if (mode !== prevMode) {
    setPrevMode(mode);
    if (mode !== "register") setDisplayName("");
  }

  const canSubmit =
    email.includes("@") &&
    senha.length >= 8 &&
    (!isRegister || displayName.trim().length >= 2) &&
    !submitting;

  const aoEnviar = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setErro(null);
    try {
      const auth = isRegister
        ? await register({ email, password: senha, displayName: displayName.trim() })
        : await login({ email, password: senha });
      await resgatarPacotePendente(auth);
      onSuccess && onSuccess(auth);
    } catch (e) {
      setErro(e.message || "Não foi possível concluir. Tente novamente.");
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.form}>
      {isRegister && (
        <View style={styles.row}>
          <Ionicons name="person-outline" size={18} color="rgba(255,255,255,0.6)" />
          <TextInput
            style={styles.input}
            placeholder="Como devemos te chamar?"
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={displayName}
            onChangeText={setDisplayName}
          />
        </View>
      )}

      <View style={styles.row}>
        <Ionicons name="mail-outline" size={18} color="rgba(255,255,255,0.6)" />
        <TextInput
          style={styles.input}
          placeholder="seu@email.com"
          placeholderTextColor="rgba(255,255,255,0.5)"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.row}>
        <Ionicons name="lock-closed-outline" size={18} color="rgba(255,255,255,0.6)" />
        <TextInput
          style={styles.input}
          placeholder="Senha (mínimo 8 caracteres)"
          placeholderTextColor="rgba(255,255,255,0.5)"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          autoCapitalize="none"
        />
      </View>

      <Pressable
        style={[styles.button, !canSubmit && styles.buttonDisabled]}
        disabled={!canSubmit}
        onPress={aoEnviar}
      >
        {submitting ? (
          <View style={styles.buttonLoading}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.buttonTexto}>Enviando...</Text>
          </View>
        ) : (
          <Text style={styles.buttonTexto}>{isRegister ? "Criar conta" : "Entrar"}</Text>
        )}
      </Pressable>

      {erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "rgba(255,255,255,0.9)",
    padding: 0,
  },
  button: {
    paddingVertical: 15,
    backgroundColor: colors.verde,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 6,
  },
  buttonDisabled: {
    backgroundColor: "#3a3a3a",
    opacity: 0.6,
  },
  buttonLoading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  buttonTexto: {
    color: colors.branco,
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  erro: {
    marginTop: 8,
    marginHorizontal: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#ffb4b4",
    backgroundColor: "rgba(220,80,80,0.18)",
    borderWidth: 1,
    borderColor: "rgba(220,80,80,0.35)",
    borderRadius: 10,
    textAlign: "center",
  },
});
