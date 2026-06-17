import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { buscarAeroportos, buscarPassagens } from "../services/authClient";
import Routes from "../routes/Routes";
import { colors } from "../theme";

const DEBOUNCE_MS = 300;
const MIN_QUERY_LEN = 2;

function CampoAeroporto({ placeholder, iconeInvertido, onSelecionar }) {
  const [texto, setTexto] = useState("");
  const [sugestoes, setSugestoes] = useState([]);
  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const limpo = texto.trim();
    if (limpo.length < MIN_QUERY_LEN) {
      setSugestoes([]);
      setCarregando(false);
      return;
    }

    setCarregando(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const dados = await buscarAeroportos(limpo);
        setSugestoes(dados);
      } catch (erro) {
        setSugestoes([]);
      } finally {
        setCarregando(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(debounceRef.current);
  }, [texto]);

  const escolher = (aeroporto) => {
    onSelecionar({ iata: aeroporto.iata, cidade: aeroporto.cidade });
    setTexto(`${aeroporto.cidade} (${aeroporto.iata})`);
    setAberto(false);
  };

  return (
    <View style={styles.campoWrapper}>
      <View style={styles.linha}>
        <FontAwesome
          name="plane"
          size={16}
          color="rgba(255,255,255,0.6)"
          style={iconeInvertido ? styles.iconeInvertido : null}
        />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="rgba(255,255,255,0.5)"
          value={texto}
          onChangeText={(valor) => {
            setTexto(valor);
            setAberto(true);
            onSelecionar(null);
          }}
          onFocus={() => setAberto(true)}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>
      {aberto && texto.trim().length >= MIN_QUERY_LEN && (
        <View style={styles.sugestoes}>
          {carregando && <Text style={styles.sugestaoVazia}>Buscando...</Text>}
          {!carregando && sugestoes.length === 0 && (
            <Text style={styles.sugestaoVazia}>
              Nenhum aeroporto encontrado
            </Text>
          )}
          {!carregando &&
            sugestoes.map((aeroporto) => (
              <Pressable
                key={aeroporto.iata}
                style={styles.sugestaoItem}
                onPress={() => escolher(aeroporto)}
              >
                <Text style={styles.sugestaoIata}>{aeroporto.iata}</Text>
                <View style={styles.sugestaoTextos}>
                  <Text style={styles.sugestaoPrincipal}>
                    {aeroporto.cidade}
                    {aeroporto.pais ? `, ${aeroporto.pais}` : ""}
                  </Text>
                  <Text style={styles.sugestaoSub} numberOfLines={1}>
                    {aeroporto.nome}
                  </Text>
                </View>
              </Pressable>
            ))}
        </View>
      )}
    </View>
  );
}

export default function SearchForm() {
  const navigation = useNavigation();
  const [origem, setOrigem] = useState(null);
  const [destino, setDestino] = useState(null);
  const [dataIda, setDataIda] = useState("");
  const [dataVolta, setDataVolta] = useState("");
  const [adultos, setAdultos] = useState(1);
  const [criancas, setCriancas] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState(null);

  const podePesquisar =
    origem?.iata &&
    destino?.iata &&
    origem.iata !== destino.iata &&
    dataIda &&
    adultos >= 1;

  const pesquisar = async () => {
    if (!podePesquisar || buscando) return;
    setBuscando(true);
    setErro(null);

    try {
      const results = await buscarPassagens({
        origem: origem.iata,
        destino: destino.iata,
        dataIda,
        dataVolta,
        adultos,
        criancas,
      });
      navigation.navigate(Routes.PASSAGENS, {
        results,
        origem: origem.iata,
        destino: destino.iata,
        dataIda,
        dataVolta,
        adultos,
        criancas,
      });
    } catch (e) {
      setErro(e.message || "Falha ao buscar passagens.");
    } finally {
      setBuscando(false);
    }
  };

  return (
    <View style={styles.container}>
      <CampoAeroporto
        placeholder="Cidade de partida"
        onSelecionar={setOrigem}
      />

      <View style={styles.divisor} />

      <CampoAeroporto
        placeholder="Cidade de destino"
        iconeInvertido
        onSelecionar={setDestino}
      />

      <View style={styles.divisor} />

      <View style={styles.linhaBaixo}>
        <View style={styles.pill}>
          <Text style={styles.pillLabel}>Data partida</Text>
          <View style={styles.dataWrapper}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color="rgba(255,255,255,0.6)"
            />
            <TextInput
              style={styles.dataInput}
              placeholder="AAAA-MM-DD"
              placeholderTextColor="rgba(255,255,255,0.45)"
              value={dataIda}
              onChangeText={setDataIda}
              autoCorrect={false}
              autoCapitalize="none"
              type="date"
              inputMode="numeric"
            />
          </View>
        </View>
        <View style={styles.pillDivisor} />
        <View style={styles.pill}>
          <Text style={styles.pillLabel}>Data retorno</Text>
          <View style={styles.dataWrapper}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color="rgba(255,255,255,0.6)"
            />
            <TextInput
              style={styles.dataInput}
              placeholder="AAAA-MM-DD"
              placeholderTextColor="rgba(255,255,255,0.45)"
              value={dataVolta}
              onChangeText={setDataVolta}
              autoCorrect={false}
              autoCapitalize="none"
              type="date"
              inputMode="numeric"
            />
          </View>
        </View>
      </View>

      <View style={styles.divisor} />

      <View style={styles.linhaBaixo}>
        <View style={styles.pillViajantes}>
          <Ionicons
            name="person-outline"
            size={16}
            color="rgba(255,255,255,0.6)"
          />
          <Text style={styles.viajantesLabel}>Adultos</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={adultos}
              onValueChange={(valor) => setAdultos(Number(valor))}
              style={styles.picker}
              dropdownIconColor={colors.branco}
            >
              {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
                <Picker.Item key={n} label={String(n)} value={n} />
              ))}
            </Picker>
          </View>
        </View>
        <View style={styles.pillDivisor} />
        <View style={styles.pillViajantes}>
          <Ionicons
            name="people-outline"
            size={16}
            color="rgba(255,255,255,0.6)"
          />
          <Text style={styles.viajantesLabel}>Crianças</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={criancas}
              onValueChange={(valor) => setCriancas(Number(valor))}
              style={styles.picker}
              dropdownIconColor={colors.branco}
            >
              {Array.from({ length: 10 }, (_, i) => i).map((n) => (
                <Picker.Item key={n} label={String(n)} value={n} />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      <View style={styles.divisor} />

      <Pressable
        style={[
          styles.botao,
          (!podePesquisar || buscando) && styles.botaoDesabilitado,
        ]}
        disabled={!podePesquisar || buscando}
        onPress={pesquisar}
      >
        {buscando ? (
          <View style={styles.botaoCarregando}>
            <ActivityIndicator size="small" color={colors.branco} />
            <Text style={styles.botaoTexto}>Buscando passagens...</Text>
          </View>
        ) : (
          <Text style={styles.botaoTexto}>Pesquisar</Text>
        )}
      </Pressable>

      {erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(15, 30, 15, 0.9)",
    borderRadius: 20,
    padding: 6,
    width: 342,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  campoWrapper: {
    position: "relative",
    zIndex: 10,
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  iconeInvertido: {
    transform: [{ scaleX: -1 }],
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "rgba(255,255,255,0.9)",
    padding: 0,
  },
  sugestoes: {
    position: "absolute",
    top: "100%",
    left: 6,
    right: 6,
    marginTop: 4,
    padding: 6,
    backgroundColor: "rgba(15, 30, 15, 0.98)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: 14,
    zIndex: 20,
  },
  sugestaoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  sugestaoIata: {
    fontWeight: "700",
    fontSize: 13,
    color: "#a3e635",
    backgroundColor: "rgba(163, 230, 53, 0.12)",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    textAlign: "center",
    width: 44,
  },
  sugestaoTextos: {
    flex: 1,
  },
  sugestaoPrincipal: {
    fontSize: 14,
    color: "rgba(255,255,255,0.95)",
    fontWeight: "500",
  },
  sugestaoSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.55)",
  },
  sugestaoVazia: {
    padding: 12,
    fontSize: 13,
    color: "rgba(255,255,255,0.55)",
    textAlign: "center",
  },
  linhaBaixo: {
    flexDirection: "row",
    alignItems: "center",
  },
  pill: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: "center",
    gap: 8,
  },
  pillLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
  },
  dataWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dataInput: {
    fontSize: 14,
    color: "rgba(255,255,255,0.95)",
    padding: 0,
    minWidth: 100,
    textAlign: "center",
  },
  pillDivisor: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  pillViajantes: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  viajantesLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    flex: 1,
  },
  pickerWrapper: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 8,
    overflow: "hidden",
    width: 70,
  },
  picker: {
    color: "#000000",
    color: "rgba(255,255,255,0.95)",
    height: 40,
    width: 70,
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  divisor: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    marginHorizontal: 6,
  },
  botao: {
    width: "100%",
    paddingVertical: 15,
    backgroundColor: colors.verde,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 2,
  },
  botaoDesabilitado: {
    backgroundColor: "#3a3a3a",
    opacity: 0.6,
  },
  botaoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  botaoTexto: {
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
    backgroundColor: "rgba(220, 80, 80, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(220, 80, 80, 0.35)",
    borderRadius: 10,
    textAlign: "center",
  },
});
