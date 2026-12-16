# REC. Photo Wall
`docs/` frontend (GitHub Pages) · `apps-script/` backend · `test/` simulazione (`node test/flow.js`)

## 1. Backend, Drive e Sheets
1. Crea un progetto su script.google.com e copia i file di `apps-script/` (mostra `appsscript.json` dalle Impostazioni progetto).
2. Esegui `diagnostica` in qualsiasi momento per vedere cosa manca. Esegui `setup` e autorizza. Crea da sé la cartella Drive, il foglio database, l'admin (il tuo account) e la pulizia giornaliera.
3. Distribuisci > Nuova distribuzione > App web. Esegui come: **Me**. Accesso: **Chiunque**. Copia l'URL `/exec`.

## 2. Login amministratore
1. In console.cloud.google.com crea un progetto, configura la schermata di consenso OAuth, poi Credenziali > ID client OAuth > Applicazione web.
2. In "Origini JavaScript autorizzate" metti `https://TUOUTENTE.github.io` (senza percorso) e l'eventuale dominio personalizzato.
3. In Apps Script > Impostazioni > Proprietà script aggiungi `CLIENT_ID`. Altri admin: aggiungi le email in `ADMINS`, separate da virgole.

## 3. GitHub Pages
1. Compila `docs/config.js`.
2. Carica tutto su un repository; Settings > Pages > Deploy from a branch > `main` / `docs`.
3. Pagine: `/` (clienti), `/admin.html`, `/led.html`.

## 4. Dominio e QR permanente
Per un dominio tuo: Settings > Pages > Custom domain, poi CNAME del sottodominio verso `TUOUTENTE.github.io` e "Enforce HTTPS".
**Scegli il dominio prima di stampare il QR**: il QR contiene l'indirizzo da cui apri `led.html`. Scarica il PNG solo dall'indirizzo definitivo.
Google Sites è facoltativo (Inserisci > Incorpora > URL), ma il QR conviene punti a GitHub Pages.

## Aggiornamenti
Frontend: commit. Backend: Distribuisci > **Gestisci distribuzioni** > Modifica > Nuova versione (l'URL non cambia). Dati e configurazione restano.

## Collaudo prima dell'evento
- [ ] QR da iPhone e Android; nome e anonimo
- [ ] Posteriore, selfie, galleria, rifai
- [ ] La foto arriva nella cartella della serata giusta
- [ ] Approva, rifiuta, elimina, filtri
- [ ] Attiva e termina; upload rifiutato a serata chiusa
- [ ] Account non in `ADMINS` respinto
- [ ] 30-50 upload contemporanei da più telefoni

## Sicurezza e limiti
- Verificati dal server: token admin, lista admin, consenso, formato JPEG, dimensione, limiti per serata e dispositivo, doppioni.
- L'endpoint di upload è pubblico: chi conosce l'URL può inviare foto a serata attiva. Il limite per dispositivo è aggirabile.
- La verifica token usa `tokeninfo` (con cache): adatta a pochi admin.
- Apps Script: 30 esecuzioni simultanee per utente.
- Fai validare l'informativa (minori, persone ritratte, conservazione) da un consulente.
- Non incluso: album pubblico.
