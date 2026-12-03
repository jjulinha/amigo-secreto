# Amigo secreto 2026

Sorteio de amigo secreto em tricô. Cada pessoa cria uma senha de 4 números; o resultado é cifrado com a senha dela e nem o organizador vê os pares.

- Site estático (GitHub Pages) + Firebase (Firestore e Authentication).
- Participantes entram anônimos, sem conta.
- Organizador: `/#painel` e login com a conta Google definida em `firebase-config.js`.

## Configuração
1. Firebase: criar projeto, ativar **Firestore** e **Authentication** (provedores *Anônimo* e *Google*), adicionar o domínio do site em *Domínios autorizados*.
2. Colar a config do app web em `firebase-config.js` e o e-mail do organizador.
3. Publicar `firestore.rules` trocando `ORGANIZER_EMAIL` pelo e-mail (minúsculo).
4. GitHub Pages: Settings > Pages > branch `main`, pasta raiz.
