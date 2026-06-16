import { useEffect, useState } from "react";
import { View, Text, Pressable, Linking, StyleSheet } from "react-native";

const HEALTH_URL = "https://travelagencyapi-a5zb.onrender.com/api/v1/providers/health";
const SWAGGER_URL = "https://travelagencyapi-a5zb.onrender.com/swagger/index.html";
const POLL_MS = 30000;

const STATUS = {
  loading: { cor: "#e0a800", texto: "Por favor aguarde, conectando à API..." },
  online: { cor: "#2e7d32", texto: "API online" },
  offline: { cor: "#c62828", texto: "API offline" },
};

export default function ApiStatus() {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelado = false;

    const ping = async () => {
      try {
        const res = await fetch(HEALTH_URL);
        if (!cancelado) setStatus(res.ok ? "online" : "offline");
      } catch {
        if (!cancelado) setStatus("offline");
      }
    };

    ping();
    const intervalo = setInterval(ping, POLL_MS);
    return () => {
      cancelado = true;
      clearInterval(intervalo);
    };
  }, []);

  const { cor, texto } = STATUS[status];

  return (
    <Pressable
      style={styles.container}
      onPress={() => {
        if (status === "online") Linking.openURL(SWAGGER_URL);
      }}
    >
      <View style={[styles.dot, { backgroundColor: cor }]} />
      <Text style={styles.label}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { fontSize: 13, color: "#1b2a1d" },
});
