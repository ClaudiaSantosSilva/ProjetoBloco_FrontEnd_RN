import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { FontAwesome } from "@expo/vector-icons";
import { buscarPassagens } from "../services/authClient";
import { colors, fundoViagem } from "../theme";
import Button from "../components/Button";
import Routes from "../routes/Routes";
import CardPassagem from "../components/CardPassagem";

export default function PassagensScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params ?? {};
  const prefetched = params.results;

  const [dados, setDados] = useState(prefetched ?? []);
  const [loading, setLoading] = useState(!prefetched);
  const [error, setError] = useState(null);
  const [ordemDesc, setOrdemDesc] = useState(false);

  const origem = params.origem;
  const destino = params.destino;
  const dataIda = params.dataIda;
  const dataVolta = params.dataVolta;
  const adultos = params.adultos ?? "1";
  const criancas = params.criancas ?? "0";

  useEffect(() => {
    if (prefetched) return;
    if (!origem || !destino || !dataIda) {
      setError("Parâmetros de busca incompletos.");
      setLoading(false);
      return;
    }

    const buscar = async () => {
      try {
        setLoading(true);
        setError(null);
        const resultado = await buscarPassagens({
          origem,
          destino,
          dataIda,
          dataVolta,
          adultos,
          criancas,
        });
        setDados(resultado);
      } catch (erro) {
        setError(erro.message);
      } finally {
        setLoading(false);
      }
    };
    buscar();
  }, [prefetched, origem, destino, dataIda, dataVolta, adultos, criancas]);

  const ordenarCards = () => {
    setDados((prev) =>
      [...prev].sort((a, b) =>
        ordemDesc
          ? Number(a.valor) - Number(b.valor)
          : Number(b.valor) - Number(a.valor),
      ),
    );
    setOrdemDesc(!ordemDesc);
  };

  const calcularMedia = (lista) => {
    if (!lista.length) return 0;
    const soma = lista.reduce((acc, item) => acc + Number(item.valor), 0);
    return soma / lista.length;
  };

  const filtrarPorMedia = () => {
    const media = calcularMedia(dados);
    setDados((prev) => prev.filter((item) => Number(item.valor) <= media));
  };

  return (
    <ImageBackground source={{ uri: fundoViagem }} style={styles.tela}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.sectionBack}>
            <Button
              ariaLabel="Voltar"
              onPress={() => navigation.goBack()}
              style={styles.buttonBack}
            >
              <FontAwesome name="arrow-left" size={22} color="white" />
            </Button>
          </View>

          <View style={styles.sectionFilters}>
            <Button onPress={ordenarCards} style={styles.buttonFilters}>
              <FontAwesome name="sort" size={18} color="white" />
              <Text style={styles.textoFiltro}>
                {ordemDesc
                  ? "Ordenar pelo menor valor"
                  : "Ordenar pelo maior valor"}
              </Text>
            </Button>
            <Button onPress={filtrarPorMedia} style={styles.buttonFilters}>
              <FontAwesome name="filter" size={18} color="white" />
              <Text style={styles.textoFiltro}>
                Filtrar inferior preço médio
              </Text>
            </Button>
          </View>

          <View style={styles.tituloSection}>
            <Text style={styles.titulo}>
              Passagens disponíveis para a pesquisa
            </Text>
          </View>

          {loading && (
            <ActivityIndicator
              size="large"
              color={colors.branco}
              style={styles.estado}
            />
          )}

          {error && !loading && <Text style={styles.textoErro}>{error}</Text>}

          {!loading && !error && (
            <View style={styles.sectionCards}>
              {dados.map((dado) => (
                <Button
                  key={dado.id}
                  ariaLabel="Ver detalhes da passagem"
                  onPress={() =>
                    navigation.navigate(Routes.DETALHES, { item: dado })
                  }
                >
                  <CardPassagem dados={dado} />
                </Button>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  container: {
    paddingLeft: 10,
    paddingRight: 20,
    paddingTop: 30,
    paddingBottom: 20,
  },
  sectionBack: {
    marginLeft: 10,
  },
  buttonBack: {
    height: 60,
    width: 60,
    borderRadius: 30,
    backgroundColor: colors.cinza,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionFilters: {
    flexDirection: "row",
    gap: 10,
    marginTop: 30,
    marginBottom: 40,
    marginLeft: 10,
  },
  buttonFilters: {
    height: 65,
    width: 130,
    borderRadius: 15,
    backgroundColor: colors.cinza,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 6,
  },
  textoFiltro: {
    color: "white",
    fontSize: 14,
    textAlign: "center",
  },
  tituloSection: {
    alignItems: "center",
    marginTop: 20,
  },
  titulo: {
    color: colors.black,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  estado: {
    marginTop: 40,
  },
  textoErro: {
    color: colors.erro,
    backgroundColor: colors.branco,
    fontSize: 16,
    textAlign: "center",
    marginTop: 30,
    padding: 12,
    borderRadius: 8,
  },
  sectionCards: {
    marginTop: 25,
    alignItems: "center",
    gap: 12,
  },
});
