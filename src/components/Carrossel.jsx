import { useState } from "react";
import { View, FlatList, StyleSheet, Dimensions } from "react-native";
import Card from "./Card";
import dadosIniciais from "../mock/dadosIniciais";
import { colors } from "../theme";

const larguraTela = Dimensions.get("window").width;
const larguraItem = 342 + 16;

export default function Carrossel() {
  const [indiceAtivo, setIndiceAtivo] = useState(0);

  const aoRolar = (evento) => {
    const posicao = evento.nativeEvent.contentOffset.x;
    const indice = Math.round(posicao / larguraItem);
    setIndiceAtivo(indice);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={dadosIniciais}
        keyExtractor={(item) => String(item.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={larguraItem}
        decelerationRate="fast"
        contentContainerStyle={styles.lista}
        onMomentumScrollEnd={aoRolar}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Card
              titulo={item.titulo}
              descricao={item.descricao}
              pontuacao={item.pontuacao}
              valor={item.valor}
              imagem={item.imagem}
            />
          </View>
        )}
      />

      <View style={styles.bolinhas}>
        {dadosIniciais.map((item, indice) => (
          <View
            key={item.id}
            style={indice === indiceAtivo ? styles.bolinhaAtiva : styles.bolinha}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
  },
  lista: {
    paddingHorizontal: Math.max((larguraTela - 342) / 2, 16),
  },
  slide: {
    marginRight: 16,
  },
  bolinhas: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 14,
    backgroundColor: colors.verdeClaro2,
    paddingVertical: 7,
    paddingHorizontal: 9,
    borderRadius: 100,
    marginTop: 14,
  },
  bolinha: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.branco,
  },
  bolinhaAtiva: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.verdeForte,
  },
});
