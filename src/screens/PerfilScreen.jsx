import { useState, useEffect, useRef } from "react";
import { CameraView } from "expo-camera";
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  ImageBackground,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  loadAuth,
  clearAuth,
} from "../services/authClient";
import { colors, fundoViagem } from "../theme";
import Routes from "../routes/Routes";
import { Camera } from "expo-camera";
import Button from "../components/Button";

function formatarData(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("pt-BR");
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function podeCancelar(dataViagem) {
  const hoje = new Date();
  const viagem = new Date(`${dataViagem}T00:00:00`);
  const limite = new Date(viagem);
  limite.setMonth(limite.getMonth() - 1);
  return hoje <= limite;
}

function iniciaisDoUsuario(auth) {
  const nome = auth?.displayName?.trim();
  if (nome) {
    const partes = nome.split(/\s+/).filter(Boolean);
    if (partes.length > 1)
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    return partes[0].slice(0, 2).toUpperCase();
  }
  const email = auth?.email?.trim();
  if (email) return email.split("@")[0].slice(0, 2).toUpperCase();
  return "US";
}

export default function PerfilScreen() {
  const navigation = useNavigation();
  const [auth, setAuth] = useState(null);
  const [pacotes, setPacotes] = useState([]);
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraAberta, setCameraAberta] = useState(false);
  const [photoUri, setPhotoUri] = useState(null);
  const cameraRef = useRef(null);
  // const [hasPermission, setHasPermission] = useState(null);
  // const [cameraRef, setCameraRef] = useState(null);
  // const [photoUri, setPhotoUri] = useState(null);
  useEffect(() => {
    const pedirPermissao = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    };
    pedirPermissao();
  }, []);

  const tirarFoto = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      setPhotoUri(photo.uri);
      setCameraAberta(false);
    }
  };
  // useEffect(() => {
  //   (async () => {
  //     const { status } = await Camera.requestCameraPermissionsAsync();
  //     setHasPermission(status === "granted");
  //   })();
  // }, []);

  // if (hasPermission === null) return <View />;
  // if (hasPermission === false) return <Text>Permissão negada</Text>;

  // useEffect(() => {
  //   const carregar = async () => {
  //     const dados = await loadAuth();
  //     setAuth(dados);
  //     try {
  //       const lista = await listarPacotes();
  //       setPacotes(lista);
  //     } catch {
  //       setPacotes([]);
  //     }
  //   };
  //   carregar();
  // }, []);
  useEffect(() => {
    const carregar = async () => {
      const dados = await loadAuth();
      setAuth(dados);
      try {
        const chave = dados ? `pacotes_${dados.email}` : "pacotes_guest";
        const salvo = await AsyncStorage.getItem(chave);
        setPacotes(salvo ? JSON.parse(salvo) : []);
      } catch {
        setPacotes([]);
      }
    };
    carregar();
  }, []);

  const nomeUsuario = auth?.displayName || "Usuario viajante";
  const emailUsuario = auth?.email || "email nao informado";
  const iniciais = iniciaisDoUsuario(auth);

  const totalInvestido = pacotes
    .filter((pacote) => pacote.status !== "Cancelado")
    .reduce((total, pacote) => total + pacote.valor, 0);

  // const aoCancelar = async (id) => {
  //   try {
  //     const atualizado = await cancelarPacote(id);
  //     setPacotes((atuais) => atuais.map((p) => (p.id === id ? atualizado : p)));
  //   } catch {
  //     return;
  //   }
  // };
  const aoCancelar = async (id) => {
    try {
      const chave = auth ? `pacotes_${auth.email}` : "pacotes_guest";
      const atualizados = pacotes.map((p) =>
        p.id === id ? { ...p, status: "Cancelado" } : p
      );
      await AsyncStorage.setItem(chave, JSON.stringify(atualizados));
      setPacotes(atualizados);
    } catch {
      return;
    }
  };

  const aoSair = async () => {
    await clearAuth();
    navigation.navigate(Routes.HOME);
  };

  return (
    <View style={styles.tela}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ImageBackground source={{ uri: fundoViagem }} style={styles.hero}>
          <View style={styles.heroOverlay} />
          <SafeAreaView edges={["top"]} style={styles.heroSafe}>
            <View style={styles.heroTopo}>
              <Pressable
                style={styles.buttonBack}
                accessibilityLabel="Voltar"
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={22} color="white" />
              </Pressable>
              <Pressable
                style={styles.buttonLogout}
                accessibilityLabel="Sair da conta"
                onPress={aoSair}
              >
                <Text style={styles.buttonLogoutTexto}>Sair</Text>
              </Pressable>
            </View>

            <View style={styles.userHeader}>
              <View style={styles.avatar}>
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={styles.photo} />
                ) : (
                  <Text style={styles.avatarTexto}>{iniciais}</Text>
                )}

                {hasPermission && (
                  <Pressable
                    style={styles.cameraIcone}
                    onPress={() => setCameraAberta(true)}
                    accessibilityLabel="Adicionar foto de perfil"
                  >
                    <Ionicons name="camera" size={14} color="#fff" />
                  </Pressable>
                )}
              </View>

              {/* Modal da câmera */}
              {cameraAberta && (
                <View style={styles.cameraModal}>
                  <CameraView style={styles.camera} ref={cameraRef} facing="front">
                    <SafeAreaView style={styles.cameraControles}>
                      <Pressable
                        style={styles.cameraFechar}
                        onPress={() => setCameraAberta(false)}
                      >
                        <Ionicons name="close" size={26} color="#fff" />
                      </Pressable>
                      <Pressable style={styles.cameraBotao} onPress={tirarFoto}>
                        <View style={styles.cameraBotaoInterno} />
                      </Pressable>
                    </SafeAreaView>
                  </CameraView>
                </View>
              )}
              <View style={styles.userInfo}>
                <Text style={styles.userNome}>{nomeUsuario}</Text>
                <Text style={styles.userEmail}>{emailUsuario}</Text>
              </View>
            </View>
          </SafeAreaView>
        </ImageBackground>

        <View style={styles.content}>
          <View style={styles.profileCard}>
            <Text style={styles.cardTitulo}>Dados pessoais</Text>

            <View style={styles.infoList}>
              <View style={styles.infoItem}>
                <Ionicons
                  name="person-outline"
                  size={22}
                  color={colors.verde}
                />
                <View>
                  <Text style={styles.infoLabel}>Nome</Text>
                  <Text style={styles.infoValor}>{nomeUsuario}</Text>
                </View>
              </View>

              <View style={styles.infoItem}>
                <Ionicons name="mail-outline" size={22} color={colors.verde} />
                <View>
                  <Text style={styles.infoLabel}>E-mail</Text>
                  <Text style={styles.infoValor}>{emailUsuario}</Text>
                </View>
              </View>
            </View>

            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Total em pacotes</Text>
              <Text style={styles.summaryValor}>
                {formatarMoeda(totalInvestido)}
              </Text>
            </View>
          </View>

          <View style={styles.historySection}>
            <View style={styles.sectionTitle}>
              <Text style={styles.cardTitulo}>Historico de pacotes</Text>
              <Text style={styles.sectionContagem}>
                {pacotes.length} compras
              </Text>
            </View>

            <View style={styles.packageList}>
              {pacotes.map((pacote) => {
                const cancelavel =
                  pacote.status === "Confirmado" &&
                  podeCancelar(pacote.dataViagem);

                return (
                  <View style={styles.packageCard} key={pacote.id}>
                    <Image
                      style={styles.packageImage}
                      source={{ uri: pacote.imagem }}
                    />

                    <View style={styles.packageInfo}>
                      <View style={styles.packageTop}>
                        <View style={styles.packageTopInfo}>
                          <Text style={styles.packageDestino}>
                            {pacote.destino}
                          </Text>
                          {pacote.hotel && (
                            <View style={styles.linhaIcone}>
                              <Ionicons
                                name="business-outline"
                                size={18}
                                color={colors.verde}
                              />
                              <Text style={styles.packageHotel}>
                                {pacote.hotel}
                              </Text>
                            </View>
                          )}
                        </View>
                        <View
                          style={[
                            styles.status,
                            pacote.status === "Cancelado"
                              ? styles.statusCancelado
                              : styles.statusConfirmado,
                          ]}
                        >
                          <Text
                            style={
                              pacote.status === "Cancelado"
                                ? styles.statusTextoCancelado
                                : styles.statusTextoConfirmado
                            }
                          >
                            {pacote.status}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.packageDetails}>
                        <View style={styles.linhaIcone}>
                          <Ionicons
                            name="calendar-outline"
                            size={18}
                            color={colors.verde}
                          />
                          <Text style={styles.detalheTexto}>
                            {formatarData(pacote.dataViagem)}
                          </Text>
                        </View>
                        <View style={styles.linhaIcone}>
                          <Ionicons
                            name="people-outline"
                            size={18}
                            color={colors.verde}
                          />
                          <Text style={styles.detalheTexto}>
                            {pacote.viajantes} viajante
                            {pacote.viajantes > 1 ? "s" : ""}
                          </Text>
                        </View>
                        {pacote.carro && (
                          <View style={styles.linhaIcone}>
                            <Ionicons
                              name="car-outline"
                              size={18}
                              color={colors.verde}
                            />
                            <Text style={styles.detalheTexto}>
                              {pacote.carro}
                            </Text>
                          </View>
                        )}
                        {pacote.passeio && (
                          <View style={styles.linhaIcone}>
                            <Ionicons
                              name="trail-sign-outline"
                              size={18}
                              color={colors.verde}
                            />
                            <Text style={styles.detalheTexto}>
                              {pacote.passeio}
                            </Text>
                          </View>
                        )}
                        <Text style={styles.packageValor}>
                          {formatarMoeda(pacote.valor)}
                        </Text>
                      </View>

                      <Pressable
                        style={[
                          styles.cancelButton,
                          !cancelavel && styles.cancelButtonDisabled,
                        ]}
                        disabled={!cancelavel}
                        onPress={() => aoCancelar(pacote.id)}
                      >
                        <Text
                          style={[
                            styles.cancelTexto,
                            !cancelavel && styles.cancelTextoDisabled,
                          ]}
                        >
                          {cancelavel
                            ? "Cancelar pacote"
                            : "Cancelamento indisponivel"}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.verdeClaro,
  },
  scroll: {
    paddingBottom: 48,
  },
  hero: {
    minHeight: 250,
    backgroundColor: "#000",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,30,15,0.4)",
  },
  heroSafe: {
    flex: 1,
    padding: 18,
    justifyContent: "space-between",
  },
  heroTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  buttonBack: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonLogout: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  buttonLogoutTexto: {
    color: colors.branco,
    fontSize: 13,
    fontWeight: "600",
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 16,
    marginTop: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(15,30,15,0.85)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarTexto: {
    color: colors.branco,
    fontSize: 20,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
  },
  userNome: {
    color: colors.branco,
    fontSize: 24,
    fontWeight: "700",
  },
  userEmail: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 15,
    marginTop: 8,
  },
  content: {
    width: "100%",
    paddingHorizontal: 14,
    marginTop: -44,
    gap: 16,
  },
  profileCard: {
    backgroundColor: colors.verdeClaro2,
    borderWidth: 1,
    borderColor: "rgba(15,30,15,0.08)",
    borderRadius: 14,
    padding: 18,
    marginTop: 50,
  },
  historySection: {
    backgroundColor: colors.verdeClaro2,
    borderWidth: 1,
    borderColor: "rgba(15,30,15,0.08)",
    borderRadius: 14,
    padding: 18,
  },
  cardTitulo: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.texto,
  },
  infoList: {
    marginTop: 22,
    gap: 14,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(232,243,233,0.7)",
  },
  infoLabel: {
    color: "rgba(15,30,15,0.62)",
    fontSize: 12,
    marginBottom: 4,
  },
  infoValor: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.texto,
  },
  summaryBox: {
    marginTop: 22,
    padding: 18,
    borderRadius: 14,
    backgroundColor: colors.verdeForte,
  },
  summaryLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValor: {
    color: colors.branco,
    fontSize: 24,
    fontWeight: "700",
  },
  sectionTitle: {
    gap: 6,
  },
  sectionContagem: {
    color: "rgba(15,30,15,0.62)",
    fontWeight: "600",
  },
  packageList: {
    marginTop: 22,
    gap: 16,
  },
  packageCard: {
    backgroundColor: "rgba(232,243,233,0.78)",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(15,30,15,0.08)",
  },
  packageImage: {
    width: "100%",
    height: 170,
  },
  packageInfo: {
    padding: 18,
    gap: 18,
  },
  packageTop: {
    gap: 14,
  },
  packageTopInfo: {
    gap: 8,
  },
  packageDestino: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.texto,
  },
  packageHotel: {
    fontSize: 14,
    color: "rgba(15,30,15,0.72)",
  },
  status: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  statusConfirmado: {
    backgroundColor: "rgba(45,90,45,0.14)",
  },
  statusCancelado: {
    backgroundColor: "rgba(180,55,55,0.14)",
  },
  statusTextoConfirmado: {
    color: "#14501e",
    fontSize: 12,
    fontWeight: "700",
  },
  statusTextoCancelado: {
    color: "#8a1f1f",
    fontSize: 12,
    fontWeight: "700",
  },
  packageDetails: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
  },
  linhaIcone: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  detalheTexto: {
    color: "rgba(15,30,15,0.72)",
    fontSize: 14,
  },
  packageValor: {
    color: colors.texto,
    fontSize: 18,
    fontWeight: "700",
  },
  cancelButton: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: "rgba(138,31,31,0.34)",
    borderRadius: 12,
    backgroundColor: "rgba(180,55,55,0.1)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  cancelButtonDisabled: {
    borderColor: "rgba(15,30,15,0.12)",
    backgroundColor: "rgba(15,30,15,0.07)",
  },
  cancelTexto: {
    color: "#8a1f1f",
    fontSize: 14,
    fontWeight: "700",
  },
  cancelTextoDisabled: {
    color: "rgba(15,30,15,0.45)",
  },
  cameraIcone: {
  position: "absolute",
  bottom: 0,
  right: 0,
  width: 28,
  height: 28,
  borderRadius: 14,
  backgroundColor: colors.verde,
  alignItems: "center",
  justifyContent: "center",
  borderWidth: 2,
  borderColor: colors.branco,
  },
  cameraModal: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99,
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  cameraControles: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 40,
    gap: 20,
  },
  cameraFechar: {
    position: "absolute",
    top: 60,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBotao: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: colors.branco,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBotaoInterno: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.branco,
  },
});
