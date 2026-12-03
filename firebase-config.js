// Configuração do Firebase (Console > Configurações do projeto > Seus apps > Web).
// Essas chaves são públicas por natureza; a proteção vem das regras em firestore.rules.
export default {
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },
  // Conta Google do organizador (a única que abre o painel)
  organizerEmail: "",
  // Nome do organizador na lista de participantes
  organizerName: "Bruno"
};
