import { ScrollView, View, Text, ImageBackground, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ApiStatus from "../components/ApiStatus";
import UserBadge from "../components/UserBadge";
import SearchForm from "../components/SearchForm";
import Carrossel from "../components/Carrossel";
import { colors, fundoViagem } from "../theme";

export default function Home() {
  return (
    <SafeAreaView style={styles.tela} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ImageBackground source={{ uri: fundoViagem }} style={styles.fundo}>
          <View style={styles.topo}>
            <ApiStatus />
            <UserBadge />
          </View>
          <View style={styles.formArea}>
            <SearchForm />
          </View>
        </ImageBackground>

        <View style={styles.painelVerde}>
          <Text style={styles.painelTitulo}>Pacotes Promocionais</Text>
          <Carrossel />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: "#000000",
  },
  conteudo: {
    flexGrow: 1,
  },
  fundo: {
    width: "100%",
    minHeight: 460,
    paddingBottom: 30,
  },
  topo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  formArea: {
    alignItems: "center",
    marginTop: 30,
  },
  painelVerde: {
    flex: 1,
    backgroundColor: colors.verdeClaro,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -24,
    paddingTop: 40,
    paddingBottom: 60,
    alignItems: "center",
  },
  painelTitulo: {
    fontSize: 24,
    fontWeight: "600",
    color: colors.texto,
    marginBottom: 20,
  },
});
