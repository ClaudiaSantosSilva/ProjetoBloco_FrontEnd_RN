import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  Image,
  Pressable,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Picker } from "@react-native-picker/picker";
import { FontAwesome } from "@expo/vector-icons";
import Button from "../components/Button";
import { colors } from "../theme";
import Routes from "../routes/Routes";
import { aeroportos } from "../mock/aeroportos";
import {
  loadAuth,
  buscarExtras,
} from "../services/authClient";
import AsyncStorage from "@react-native-async-storage/async-storage";


const fundo =
  "https://images.unsplash.com/photo-1521292270410-a8c4d716d518?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YWxwZXMlMjBzdSVDMyVBRCVDMyVBN29zfGVufDB8fDB8fHww";

const fotoCarroPadrao =
  "https://noticias.r7.com/resizer/95EiotSP2AODeV3prBk_5Qamii0=/arc-photo-newr7/arc2-prod/public/NYNE7CDULFBELGQ65RNTBXADBA.png";

function formatarDinheiro(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function DetalhesScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const item = route.params?.item;

  const [dias, setDias] = useState(1);
  const [valorCarro, setValorCarro] = useState("nenhum");
  const [valorHotel, setValorHotel] = useState("nenhum");
  const [valorPasseio, setValorPasseio] = useState("nenhum");
  const [hoteis, setHoteis] = useState([]);
  const [passeios, setPasseios] = useState([]);
  const [carros, setCarros] = useState([]);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    const destino = item?.aeroChegadaIda;
    if (!destino) return;
    buscarExtras(destino)
      .then((extras) => {
        setHoteis(extras.hoteis || []);
        setPasseios(extras.passeios || []);
        setCarros(extras.carros || []);
      })
      .catch(() => {
        setHoteis([]);
        setPasseios([]);
        setCarros([]);
      });
  }, [item]);

  if (!item) {
    return (
      <SafeAreaView style={styles.tela}>
        <Text style={styles.status}>Nenhum dado encontrado.</Text>
      </SafeAreaView>
    );
  }

  const {
    ciaAerea,
    valor,
    aeroPartidaIda,
    aeroChegadaIda,
    dataPartidaIda,
    horaPartidaIda,
    dataChegadaIda,
    horaChegadaIda,
    aeroPartidaVolta,
    aeroChegadaVolta,
    dataPartidaVolta,
    horaPartidaVolta,
    dataChegadaVolta,
    horaChegadaVolta,
    adultos,
    criancas,
  } = item;

  const hotelSelecionado = hoteis.find((hotel) => hotel.nome === valorHotel);
  const passeioSelecionado = passeios.find(
    (passeio) => passeio.titulo === valorPasseio
  );
  const carroSelecionado = carros.find((carro) => carro.modelo === valorCarro);

  const totalHotel = hotelSelecionado ? hotelSelecionado.precoPorNoite : 0;
  const totalPasseio = passeioSelecionado ? passeioSelecionado.preco : 0;
  const totalCarro = carroSelecionado ? carroSelecionado.precoPorDia * dias : 0;
  const valorTotal = Number(valor) + totalHotel + totalPasseio + totalCarro;

  // const handleConfirmar = async () => {
  //   const info = aeroportos[aeroChegadaIda] || {
  //     cidade: aeroChegadaIda,
  //     imagem: null,
  //   };

  //   const pacote = {
  //     destino: info.cidade,
  //     imagem: info.imagem,
  //     dataViagem: dataPartidaIda,
  //     viajantes: Number(adultos) + Number(criancas),
  //     ciaAerea: ciaAerea,
  //     hotel: hotelSelecionado ? hotelSelecionado.nome : null,
  //     hotelValor: hotelSelecionado ? hotelSelecionado.precoPorNoite : null,
  //     carro: carroSelecionado ? carroSelecionado.modelo : null,
  //     carroValor: carroSelecionado ? totalCarro : null,
  //     passeio: passeioSelecionado ? passeioSelecionado.titulo : null,
  //     passeioValor: passeioSelecionado ? passeioSelecionado.preco : null,
  //     valorVoo: Number(valor),
  //   };

  //   const auth = await loadAuth();
  //   if (!auth) {
  //     await guardarPacotePendente(pacote);
  //     navigation.navigate(Routes.AUTH);
  //     return;
  //   }

  //   try {
  //     await salvarPacote(pacote);
  //     navigation.navigate(Routes.PERFIL);
  //   } catch (e) {
  //     setErro(e.message);
  //   }
  // };
  const handleConfirmar = async () => {
    const info = aeroportos[aeroChegadaIda] || {
      cidade: aeroChegadaIda,
      imagem: null,
    };

    const novoPacote = {
      id: Date.now(),
      destino: info.cidade,
      imagem: info.imagem,
      dataViagem: dataPartidaIda,
      viajantes: (Number(adultos) || 1) + (Number(criancas) || 0),
      valor: Number(valor) + totalCarro,
      status: "Confirmado",
      ciaAerea: ciaAerea,
      hotel: hotelSelecionado ? hotelSelecionado.nome : null,
      carro: carroSelecionado ? carroSelecionado.modelo : null,
      passeio: passeioSelecionado ? passeioSelecionado.titulo : null,
    };

    const auth = await loadAuth();

    if (!auth) {
      await AsyncStorage.setItem("pacote_pendente", JSON.stringify(novoPacote));
      navigation.navigate(Routes.AUTH);
      return;
    }

    try {
      const chave = `pacotes_${auth.email}`;
      const existentes = await AsyncStorage.getItem(chave);
      const lista = existentes ? JSON.parse(existentes) : [];
      await AsyncStorage.setItem(chave, JSON.stringify([...lista, novoPacote]));
      navigation.navigate(Routes.PERFIL);
    } catch (e) {
      setErro("Não foi possível salvar o pacote.");
    }
  };

  const renderVoo = (voo) => (
    <View style={styles.boxPassagem}>
      <Text style={styles.tituloVoo}>{voo.titulo}</Text>

      <View style={styles.passagemLocalidade}>
        <Text style={styles.localidadeData}>
          {voo.dataPartida} • {voo.horaPartida}
        </Text>
        <View style={styles.localidadeLinha}>
          <FontAwesome name="plane" size={18} color={colors.verdeEscuro} />
          <Text style={styles.localidadeAero}>{voo.aeroPartida}</Text>
        </View>
      </View>

      <View style={styles.divPassagemInfo}>
        <FontAwesome
          name="plane"
          size={16}
          color="gray"
          style={{ transform: [{ rotate: "90deg" }] }}
        />
        <Text style={styles.passagemInfo}>{ciaAerea}</Text>
      </View>

      <View style={styles.passagemLocalidade}>
        <Text style={styles.localidadeData}>
          {voo.dataChegada} • {voo.horaChegada}
        </Text>
        <View style={styles.localidadeLinha}>
          <FontAwesome
            name="plane"
            size={18}
            color={colors.verdeEscuro}
            style={{ transform: [{ rotate: "180deg" }] }}
          />
          <Text style={styles.localidadeAero}>{voo.aeroChegada}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <ImageBackground source={{ uri: fundo }} style={styles.tela}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.sectionBack}>
            <Button
              ariaLabel="Voltar"
              onPress={() => navigation.goBack()}
              style={styles.buttonBack}
            >
              <FontAwesome name="arrow-left" size={20} color="white" />
            </Button>
          </View>

          <View style={styles.containerDetalhes}>
            <View style={styles.boxPadding}>
              <Text style={styles.header}>
                Ida e volta para: {aeroChegadaIda}
              </Text>

              {renderVoo({
                aeroPartida: aeroPartidaIda,
                aeroChegada: aeroChegadaIda,
                dataPartida: dataPartidaIda,
                horaPartida: horaPartidaIda,
                dataChegada: dataChegadaIda,
                horaChegada: horaChegadaIda,
                titulo: `Voo para ${aeroChegadaIda}`,
              })}

              {aeroPartidaVolta &&
                renderVoo({
                  aeroPartida: aeroPartidaVolta,
                  aeroChegada: aeroChegadaVolta,
                  dataPartida: dataPartidaVolta,
                  horaPartida: horaPartidaVolta,
                  dataChegada: dataChegadaVolta,
                  horaChegada: horaChegadaVolta,
                  titulo: `Voo para ${aeroChegadaVolta}`,
                })}

              <View style={styles.sectionOpcionais}>
                <Text style={styles.tituloSecao}>Hotéis</Text>

                <View style={styles.selectBox}>
                  <Picker
                    selectedValue={valorHotel}
                    onValueChange={(v) => setValorHotel(v)}
                  >
                    <Picker.Item label="Nenhum" value="nenhum" />
                    {hoteis.map((hotel) => (
                      <Picker.Item
                        key={hotel.id}
                        label={hotel.nome}
                        value={hotel.nome}
                      />
                    ))}
                  </Picker>
                </View>

                {valorHotel !== "nenhum" && hotelSelecionado && (
                  <View style={styles.linhaValor}>
                    <Text style={styles.textoInfo}>
                      {hotelSelecionado.estrelas}★ • {hotelSelecionado.endereco}
                    </Text>
                    <Text style={styles.valorDestaque}>
                      R$ {formatarDinheiro(hotelSelecionado.precoPorNoite)}
                    </Text>
                  </View>
                )}

                <Text style={styles.tituloSecao}>Passeios</Text>

                <View style={styles.selectBox}>
                  <Picker
                    selectedValue={valorPasseio}
                    onValueChange={(v) => setValorPasseio(v)}
                  >
                    <Picker.Item label="Nenhum" value="nenhum" />
                    {passeios.map((passeio) => (
                      <Picker.Item
                        key={passeio.id}
                        label={passeio.titulo}
                        value={passeio.titulo}
                      />
                    ))}
                  </Picker>
                </View>

                {valorPasseio !== "nenhum" && passeioSelecionado && (
                  <View style={styles.linhaValor}>
                    <Text style={styles.textoInfo}>
                      {passeioSelecionado.descricao}
                    </Text>
                    <Text style={styles.valorDestaque}>
                      R$ {formatarDinheiro(passeioSelecionado.preco)}
                    </Text>
                  </View>
                )}

                <Text style={styles.tituloSecao}>Aluguel de Carros</Text>

                <View style={styles.selectBox}>
                  <Picker
                    selectedValue={valorCarro}
                    onValueChange={(v) => {
                      setValorCarro(v);
                      setDias(1);
                    }}
                  >
                    <Picker.Item label="Nenhum" value="nenhum" />
                    {carros.map((carro) => (
                      <Picker.Item
                        key={carro.id}
                        label={carro.modelo}
                        value={carro.modelo}
                      />
                    ))}
                  </Picker>
                </View>

                {valorCarro !== "nenhum" && carroSelecionado && (
                  <View>
                    <View style={styles.containerCarros}>
                      <View style={styles.carroDetalhes}>
                        <View style={styles.carroLinha}>
                          <FontAwesome name="user" size={14} color="black" />
                          <Text style={styles.carroTexto}>
                            {carroSelecionado.lugares} lugares
                          </Text>
                        </View>
                        <View style={styles.carroLinha}>
                          <FontAwesome name="cog" size={14} color="black" />
                          <Text style={styles.carroTexto}>
                            {carroSelecionado.cambio}
                          </Text>
                        </View>
                        <View style={styles.carroLinha}>
                          <FontAwesome name="road" size={14} color="black" />
                          <Text style={styles.carroTexto}>
                            {carroSelecionado.quilometragem}
                          </Text>
                        </View>
                      </View>

                      <Image
                        source={{ uri: carroSelecionado.foto || fotoCarroPadrao }}
                        style={styles.fotoCarro}
                      />
                    </View>

                    <View style={styles.linhaValor}>
                      <Text style={styles.tituloDias}>Dias:</Text>

                      <View style={styles.contadorGap}>
                        <Pressable
                          style={styles.botaoContador}
                          onPress={() => setDias((d) => Math.max(1, d - 1))}
                        >
                          <Text style={styles.botaoContadorTexto}>-</Text>
                        </Pressable>
                        <View style={styles.divContador}>
                          <Text>{dias}</Text>
                        </View>
                        <Pressable
                          style={styles.botaoContador}
                          onPress={() => setDias((d) => d + 1)}
                        >
                          <Text style={styles.botaoContadorTexto}>+</Text>
                        </Pressable>
                      </View>

                      <Text style={styles.valorDestaque}>
                        R$ {formatarDinheiro(carroSelecionado.precoPorDia * dias)}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.sectionConfirmar}>
              <Text style={styles.valorTotal}>
                R$ {formatarDinheiro(valorTotal)}
              </Text>
              <Pressable style={styles.botaoConfirmar} onPress={handleConfirmar}>
                <Text style={styles.botaoConfirmarTexto}>Confirmar</Text>
              </Pressable>
            </View>

            {erro && <Text style={styles.status}>{erro}</Text>}
          </View>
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
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 30,
    paddingBottom: 20,
  },
  status: {
    textAlign: "center",
    marginTop: 30,
    color: colors.erro,
    fontSize: 16,
  },
  sectionBack: {
    flexDirection: "row",
  },
  buttonBack: {
    height: 45,
    width: 45,
    borderRadius: 50,
    backgroundColor: "rgba(110, 110, 110, 0.65)",
    justifyContent: "center",
    alignItems: "center",
  },
  containerDetalhes: {
    marginTop: 25,
    width: "100%",
    backgroundColor: "rgb(251, 251, 251)",
    borderRadius: 8,
  },
  boxPadding: {
    padding: 18,
  },
  header: {
    fontWeight: "bold",
    fontSize: 22,
    color: colors.texto,
  },
  boxPassagem: {
    width: "100%",
    marginTop: 5,
  },
  tituloVoo: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 20,
  },
  passagemLocalidade: {
    marginTop: 4,
  },
  localidadeData: {
    marginLeft: 28,
    fontSize: 13,
    color: "gray",
  },
  localidadeLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  localidadeAero: {
    fontSize: 15,
    fontWeight: "bold",
  },
  divPassagemInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 28,
    marginTop: 10,
    marginBottom: 10,
  },
  passagemInfo: {
    color: "gray",
    fontSize: 12,
  },
  sectionOpcionais: {
    width: "100%",
  },
  tituloSecao: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 6,
  },
  selectBox: {
    borderWidth: 1,
    borderColor: "rgb(228, 228, 228)",
    borderRadius: 5,
  },
  containerCarros: {
    flexDirection: "row",
    marginTop: 10,
  },
  carroDetalhes: {
    flex: 1,
    justifyContent: "center",
    gap: 6,
  },
  carroLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  carroTexto: {
    fontSize: 12,
  },
  fotoCarro: {
    flex: 1,
    height: 110,
    borderRadius: 5,
  },
  linhaValor: {
    minHeight: 40,
    borderTopWidth: 2,
    borderTopColor: "rgb(228, 228, 228)",
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
    paddingVertical: 8,
    marginTop: 10,
  },
  textoInfo: {
    flex: 1,
    fontSize: 13,
    color: colors.texto,
  },
  valorDestaque: {
    fontWeight: "bold",
    fontSize: 16,
  },
  tituloDias: {
    fontWeight: "bold",
    fontSize: 14,
  },
  contadorGap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginLeft: 5,
    flexGrow: 1,
  },
  botaoContador: {
    backgroundColor: colors.verdeEscuro,
    borderRadius: 5,
    width: 25,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  botaoContadorTexto: {
    color: "white",
    fontWeight: "bold",
  },
  divContador: {
    height: 30,
    width: 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgb(228, 228, 228)",
    borderRadius: 5,
  },
  sectionConfirmar: {
    minHeight: 60,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    padding: 15,
    borderTopWidth: 2,
    borderTopColor: "rgb(228, 228, 228)",
  },
  valorTotal: {
    fontWeight: "bold",
    fontSize: 18,
    flexGrow: 1,
  },
  botaoConfirmar: {
    height: 40,
    width: 120,
    backgroundColor: colors.verdeEscuro,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  botaoConfirmarTexto: {
    color: "white",
    fontWeight: "bold",
  },
});
