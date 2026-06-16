import { View, Text, Image, StyleSheet } from "react-native";
import { FontAwesome } from "@expo/vector-icons";

export default function CardPassagem({ dados }) {
  const {
    ciaAerea,
    horaPartidaIda,
    aeroPartidaIda,
    dataPartidaIda,
    horaChegadaIda,
    aeroChegadaIda,
    dataChegadaIda,
    horaPartidaVolta,
    aeroPartidaVolta,
    dataPartidaVolta,
    horaChegadaVolta,
    aeroChegadaVolta,
    dataChegadaVolta,
    paradas,
    valor,
  } = dados;

  return (
    <View style={styles.container}>
      <View style={styles.cardLateral}>
        <FontAwesome
          name="plane"
          size={20}
          color="white"
          style={{ transform: [{ rotate: "-270deg" }] }}
        />
        <Text style={styles.titulo}>{ciaAerea}</Text>
      </View>
      <View style={styles.divInfo}>
        {/* Ida */}
        <View style={styles.infoIda}>
          <View style={styles.partidaIda}>
            <Text style={styles.horario}>{horaPartidaIda}</Text>
            <Text style={styles.data}>
              {aeroPartidaIda} · {dataPartidaIda}
            </Text>
          </View>
          <FontAwesome
            name="plane"
            size={16}
            color="black"
            style={{ transform: [{ rotate: "-270deg" }] }}
          />
          <View style={styles.chegadaIda}>
            <Text style={styles.horario}>{horaChegadaIda}</Text>
            <Text style={styles.data}>
              {aeroChegadaIda} · {dataChegadaIda}
            </Text>
          </View>
        </View>

        {/* Volta */}
        <View style={styles.infoVolta}>
          <View style={styles.partidaVolta}>
            <Text style={styles.horario}>{horaPartidaVolta}</Text>
            <Text style={styles.data}>
              {aeroPartidaVolta} · {dataPartidaVolta}
            </Text>
          </View>
          <FontAwesome
            name="plane"
            size={16}
            color="black"
            style={{ transform: [{ rotate: "270deg" }] }}
          />
          <View style={styles.chegadaVolta}>
            <Text style={styles.horario}>{horaChegadaVolta}</Text>
            <Text style={styles.data}>
              {aeroChegadaVolta} · {dataChegadaVolta}
            </Text>
          </View>
        </View>

        {/* Detalhes */}
        <View style={styles.divDetalhes}>
          <View style={styles.divBagagens}>
            <Image
              source={require("../assets/malas.png")}
              style={styles.iconBagagem}
            />
            <Image
              source={require("../assets/malas_mao.png")}
              style={styles.iconBagagem}
            />
          </View>
          <Text style={styles.paradas}>{paradas} Parada</Text>
          <Text style={styles.valor}>R${valor}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 342,
    height: 166,
    flexDirection: "row",
    borderRadius: 8,
  },
  cardLateral: {
    width: 36,
    height: 166,
    flexDirection: "column-reverse",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(173, 255, 47, 0.9)",
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    gap: 12,
  },
  titulo: {
    transform: [{ rotate: "-90deg" }],
    color: "#667312",
    fontWeight: "500",
    fontSize: 16,
    textTransform: "uppercase",
    width: 120,
    textAlign: "center",
  },
  divInfo: {
    flexDirection: "column",
  },
  infoIda: {
    width: 306,
    height: 49,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    backgroundColor: "#ffffff",
    borderTopRightRadius: 8,
  },
  infoVolta: {
    width: 306,
    height: 69,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    backgroundColor: "#ffffff",
  },
  partidaIda: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
  },
  partidaVolta: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
  },
  chegadaIda: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-end",
  },
  chegadaVolta: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-end",
  },
  horario: {
    fontSize: 15,
    fontWeight: "700",
    color: "black",
  },
  data: {
    fontSize: 14,
    fontWeight: "400",
    color: "black",
  },
  divDetalhes: {
    width: 306,
    height: 48,
    backgroundColor: "rgba(255, 255, 0, 1)",
    borderBottomRightRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  divBagagens: {
    width: 66,
    height: 48,
    flexDirection: "row",
    gap: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBagagem: {
    width: 32,
    height: 32,
  },
  paradas: {
    fontWeight: "700",
    fontSize: 16,
    color: "black",
  },
  valor: {
    fontWeight: "700",
    fontSize: 16,
    color: "black",
  },
});

