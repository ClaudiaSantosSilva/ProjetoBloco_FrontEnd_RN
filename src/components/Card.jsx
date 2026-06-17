import { View, Text, Image, StyleSheet } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { colors } from "../theme";

export default function Card({ titulo, descricao, pontuacao, valor, imagem }) {
  const subtitulo = descricao ? descricao.slice(0, 60) + "..." : "";

  return (
    <View style={styles.cardContainer}>
      <Image source={{ uri: imagem }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <Text style={styles.titulo} numberOfLines={1}>
          {titulo}
        </Text>
        <View style={styles.cardSubtitle}>
          <FontAwesome name="building" size={14} color={colors.texto} />
          <Text style={styles.subtitulo} numberOfLines={2}>
            {subtitulo}
          </Text>
        </View>
        <View style={styles.cardPontuacao}>
          <FontAwesome name="star" size={14} color="#f5b301" />
          <Text style={styles.pontuacao}>{pontuacao}</Text>
          <Text style={styles.reviews}>(Reviews)</Text>
        </View>
        <View style={styles.cardValor}>
          <Text style={styles.valor}>{valor}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    maxWidth: 342,
    height: 134,
    borderRadius: 32,
    backgroundColor: colors.verdeClaro2,
    flexDirection: "row",
    overflow: "hidden",
    padding: 10,
  },
  cardImage: {
    width: 121.5,
    height: 134,
    borderRadius: 32,
  },
  cardInfo: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 10,
    justifyContent: "center",
  },
  titulo: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
  },
  cardSubtitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },
  subtitulo: {
    flex: 1,
    fontSize: 12,
    color: colors.texto,
  },
  cardPontuacao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },
  pontuacao: {
    fontSize: 12,
    color: colors.texto,
  },
  reviews: {
    fontSize: 12,
    color: colors.texto,
    textDecorationLine: "underline",
  },
  cardValor: {
    marginTop: 6,
  },
  valor: {
    fontSize: 20,
    fontWeight: "500",
    color: "#000000",
  },
});
