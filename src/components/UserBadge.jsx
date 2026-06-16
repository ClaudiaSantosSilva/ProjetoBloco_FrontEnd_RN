import { useEffect, useState } from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { loadAuth } from "../services/authClient";
import Routes from "../routes/Routes";
import { colors } from "../theme";

function iniciaisDe(auth) {
  const nome = auth?.displayName?.trim();
  if (nome) {
    const partes = nome.split(/\s+/).filter(Boolean);
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return partes[0].slice(0, 2).toUpperCase();
  }
  const email = auth?.email?.trim();
  if (email) {
    return email.split("@")[0].slice(0, 2).toUpperCase();
  }
  return "";
}

export default function UserBadge() {
  const navigation = useNavigation();
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    const carregar = async () => {
      const dados = await loadAuth();
      setAuth(dados);
    };
    carregar();
  }, []);

  const aoPressionar = () => {
    if (!auth) {
      navigation.navigate(Routes.AUTH);
      return;
    }
    navigation.navigate(Routes.PERFIL);
  };

  const iniciais = iniciaisDe(auth);

  return (
    <Pressable style={styles.badge} onPress={aoPressionar}>
      {auth && iniciais ? (
        <Text style={styles.iniciais}>{iniciais}</Text>
      ) : (
        <Ionicons name="person" size={18} color={colors.branco} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  iniciais: {
    color: colors.branco,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
});
