import { useState } from "react";
import { View, Text, Pressable, ImageBackground, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import ApiStatus from "../components/ApiStatus";
import AuthForm from "../components/AuthForm";
import { colors, fundoViagem } from "../theme";
import Routes from "../routes/Routes";

export default function AuthScreen({ route }) {
  const navigation = useNavigation();
  const defaultMode = route?.params?.defaultMode || "login";
  const [mode, setMode] = useState(defaultMode);

  const aoSucesso = () => {
    navigation.navigate(Routes.PERFIL);
  };

  return (
    <ImageBackground source={{ uri: fundoViagem }} style={styles.tela}>
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.topo}>
          <Pressable
            style={styles.buttonBack}
            accessibilityLabel="Voltar"
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={22} color="white" />
          </Pressable>
          <ApiStatus />
        </View>

        <View style={styles.authCard}>
          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, mode === "login" && styles.tabActive]}
              onPress={() => setMode("login")}
            >
              <Text style={[styles.tabTexto, mode === "login" && styles.tabTextoActive]}>
                Entrar
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tab, mode === "register" && styles.tabActive]}
              onPress={() => setMode("register")}
            >
              <Text style={[styles.tabTexto, mode === "register" && styles.tabTextoActive]}>
                Cadastrar
              </Text>
            </Pressable>
          </View>

          <AuthForm mode={mode} onSuccess={aoSucesso} />
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: "#000",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,30,15,0.35)",
  },
  safe: {
    flex: 1,
  },
  topo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  buttonBack: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  authCard: {
    margin: 16,
    marginTop: 40,
    backgroundColor: "rgba(15,30,15,0.85)",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  tabs: {
    flexDirection: "row",
    gap: 4,
    padding: 4,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  tabTexto: {
    fontSize: 14,
    fontWeight: "500",
    color: "rgba(255,255,255,0.7)",
  },
  tabTextoActive: {
    color: colors.branco,
  },
});
