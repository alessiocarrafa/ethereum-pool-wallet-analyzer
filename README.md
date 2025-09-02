# 🔍 Infuria - Ethereum Pool Swap Monitor

Una potente applicazione Node.js che monitora in tempo reale gli eventi di swap sui pool Ethereum, raccogliendo e analizzando indirizzi di wallet unici per l'analisi DeFi.

---

## ✨ Caratteristiche Principali

| Feature | Descrizione |
|---------|-------------|
| 🎯 **Monitoraggio Real-time** | Traccia eventi di swap su pool Ethereum configurabili con alta efficienza |
| 💼 **Raccolta Wallet Intelligente** | Estrae automaticamente fino a 500 indirizzi wallet unici da eventi swap |
| 📊 **Logging Avanzato** | Sistema di logging strutturato con Pino per debugging e monitoring |
| 🔄 **Resilienza agli Errori** | Retry automatico con backoff esponenziale e gestione robusta degli errori |
| ⚙️ **Multi-Pool Support** | Configurazione flessibile per monitorare multiple pool simultaneamente |
| 🛡️ **Graceful Shutdown** | Gestione sicura dei segnali di terminazione per evitare perdita di dati |
| 🐧 **WSL/Linux Optimized** | Ottimizzato per ambienti WSL2 e Linux con performance elevate |

## 🏗️ Architettura Tecnica

### Stack Tecnologico
- **Runtime**: Node.js 19+ con supporto ESM (ES Modules)
- **Blockchain**: Web3.js 4.16.0 per interazione Ethereum
- **Logging**: Pino 9+ per logging ad alte prestazioni
- **Environment**: dotenv per gestione configurazioni
- **Platform**: Ottimizzato per WSL2/Linux

### Componenti Principali
```
index.js        → Monitor principale eventi swap
comparator.js   → Analisi e confronto wallet
newPool.js      → Gestione configurazione pool
pools.json      → Definizione pool Ethereum
```

---

## 📋 Requisiti di Sistema

### Ambiente di Sviluppo
- **Sistema Operativo**: WSL2 (Windows Subsystem for Linux) o Linux nativo
- **Node.js**: Versione 19.0.0 o superiore
- **NPM**: Versione 8.0.0 o superiore
- **Provider Ethereum**: Infura, Alchemy, o provider personalizzato

### Hardware Raccomandato
- **RAM**: Minimo 2GB, raccomandato 4GB+
- **Storage**: 1GB libero per logs e cache
- **Rete**: Connessione internet stabile per chiamate RPC

## � Guida all'Installazione

### 🎯 Installazione Rapida (Raccomandata)

```bash
# 1. Clone o scarica il progetto
git clone <repository-url> infuria
cd infuria

# 2. Installa dipendenze
npm install

# 3. Configura ambiente
npm run setup

# 4. Modifica configurazione
nano .env  # Inserisci INFURA_PROJECT_ID e altre configurazioni

# 5. Avvia l'applicazione
npm start
```

### 📦 Installazione Dettagliata

#### Step 1: Preparazione Ambiente Node.js

**Metodo A - Tramite NodeSource (Raccomandato)**
```bash
# Aggiorna repository
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verifica installazione
node --version  # Deve essere >=19.0.0
npm --version   # Deve essere >=8.0.0
```

**Metodo B - Tramite NVM (Sviluppatori)**
```bash
# Installa NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Installa Node.js LTS
nvm install --lts
nvm use --lts
```

#### Step 2: Setup Progetto

```bash
# Installa dipendenze del progetto
npm install

# Crea file di configurazione
cp .env.example .env

# Verifica installazione
npm run check
```

#### Step 3: Configurazione Provider Ethereum

1. **Registrati su Infura**: [https://infura.io](https://infura.io)
2. **Crea un nuovo progetto** Ethereum
3. **Copia il Project ID**
4. **Modifica il file `.env`**:
   ```bash
   INFURA_PROJECT_ID=your_project_id_here
   WEB3_PROVIDER_URL=https://mainnet.infura.io/v3/your_project_id_here
   POOL_KEY=maga
   NODE_ENV=development
   ```

## ⚙️ Configurazione Avanzata

### 🏊 Configurazione Pool

Il file `pools.json` definisce le pool Ethereum da monitorare:

```json
{
  "pools": {
    "maga": {
      "address": "0xPoolAddress",
      "startBlock": 18500000,
      "description": "MAGA Token Pool",
      "network": "mainnet"
    },
    "custom_pool": {
      "address": "0xCustomPoolAddress", 
      "startBlock": 19000000,
      "description": "Custom Token Pool",
      "network": "mainnet"
    }
  }
}
```

### 🌍 Variabili d'Ambiente

| Variabile | Descrizione | Valore Default | Obbligatorio |
|-----------|-------------|----------------|--------------|
| `INFURA_PROJECT_ID` | ID progetto Infura per accesso Ethereum | - | ✅ |
| `WEB3_PROVIDER_URL` | URL provider Ethereum personalizzato | `https://mainnet.infura.io/v3/{PROJECT_ID}` | ❌ |
| `POOL_KEY` | Chiave pool da monitorare (dal pools.json) | `"maga"` | ❌ |
| `NODE_ENV` | Ambiente di esecuzione | `"development"` | ❌ |
| `MAX_WALLETS` | Numero massimo wallet da raccogliere | `500` | ❌ |
| `LOG_LEVEL` | Livello di logging | `"info"` | ❌ |

### 📝 File di Configurazione `.env`

```bash
# === CONFIGURAZIONE ETHEREUM ===
INFURA_PROJECT_ID=your_infura_project_id
WEB3_PROVIDER_URL=https://mainnet.infura.io/v3/your_infura_project_id

# === CONFIGURAZIONE POOL ===
POOL_KEY=maga
MAX_WALLETS=500

# === CONFIGURAZIONE AMBIENTE ===
NODE_ENV=development
LOG_LEVEL=info

# === CONFIGURAZIONE AVANZATA ===
RETRY_ATTEMPTS=3
RETRY_DELAY=1000
BLOCK_BATCH_SIZE=1000
```

## 🎮 Guida all'Utilizzo

### 🚀 Comandi Principali

#### Monitoraggio Pool
```bash
# Avvio standard con configurazione di default
npm start

# Monitoraggio in modalità sviluppo (log dettagliati)
npm run start:dev

# Esecuzione in produzione (ottimizzato per performance)
npm run start:prod

# Alias rapido per sviluppatori
npm run monitor
```

#### Analisi e Confronto
```bash
# Confronta wallet tra diverse pool
npm run compare

# Confronto in modalità debugging
npm run compare:dev
```

#### Gestione Sistema
```bash
# Verifica stato installazione
npm run check

# Pulisce tutti i file di log
npm run logs:clear

# Lista file di log disponibili
npm run logs:list

# Reinstallazione completa delle dipendenze
npm run clean
```

### 📊 Workflow di Utilizzo Tipico

1. **Configurazione Iniziale**
   ```bash
   npm run setup
   nano .env  # Configura INFURA_PROJECT_ID
   ```

2. **Test di Connessione**
   ```bash
   npm run check
   ```

3. **Avvio Monitoraggio**
   ```bash
   npm run start:dev  # Per sviluppo
   # oppure
   npm start  # Per uso normale
   ```

4. **Analisi Risultati**
   ```bash
   npm run logs:list  # Visualizza file disponibili
   npm run compare    # Confronta dati tra pool
   ```

## � Output e Risultati

### 🎯 Processo di Monitoraggio

L'applicazione esegue le seguenti operazioni in sequenza:

1. **🔌 Connessione**: Stabilisce connessione con il provider Ethereum
2. **📍 Identificazione Pool**: Carica configurazione pool dal file `pools.json`
3. **🔍 Scansione Eventi**: Monitora eventi `Swap` sulla pool configurata
4. **💰 Estrazione Wallet**: Raccoglie indirizzi unici di wallet partecipanti
5. **💾 Salvataggio**: Archivia risultati in formato JSON strutturato
6. **📊 Reporting**: Genera report di completamento con statistiche

### 📄 Formato File di Output

I risultati vengono salvati in `logs/wallets-{poolAddress}.json`:

```json
{
  "metadata": {
    "poolAddress": "0xA43fe16908251ee70EF74718545e4FE6C5cCEc9f",
    "poolKey": "maga",
    "collectedAt": "2025-09-02T10:30:00.000Z",
    "startBlock": 18500000,
    "endBlock": 20124567,
    "totalWallets": 500,
    "processingTime": "45.2s"
  },
  "wallets": [
    {
      "address": "0x1234567890abcdef1234567890abcdef12345678",
      "firstSeen": 18500123,
      "txCount": 5
    },
    {
      "address": "0xabcdef1234567890abcdef1234567890abcdef12",
      "firstSeen": 18500456,
      "txCount": 2
    }
  ],
  "statistics": {
    "uniqueWallets": 500,
    "totalSwapEvents": 1247,
    "averageTxPerWallet": 2.5,
    "blockRange": 1624567
  }
}
```

### 📊 Metriche di Performance

| Metrica | Descrizione | Valore Tipico |
|---------|-------------|---------------|
| **Wallet/Minuto** | Velocità raccolta wallet | 50-100 |
| **Eventi/Secondo** | Processamento eventi swap | 10-25 |
| **Memoria Utilizzata** | RAM durante esecuzione | 150-300 MB |
| **Tempo Completamento** | Per 500 wallet | 5-15 minuti |

## 📝 Sistema di Logging

### 🎨 Framework di Logging

L'applicazione utilizza **Pino**, un logger ad alte prestazioni con le seguenti caratteristiche:

- **Performance**: Fino a 10x più veloce di altri logger Node.js
- **Strutturato**: Output JSON per facile parsing e aggregazione
- **Configurabile**: Diversi formati per sviluppo e produzione
- **Extensibile**: Plugin e transport personalizzabili

### 📊 Livelli di Log

| Livello | Uso | Colore | Quando Usare |
|---------|-----|--------|--------------|
| `fatal` | 🔴 Errori critici | Rosso | Errori che terminano l'app |
| `error` | 🟠 Errori gravi | Arancione | Errori che richiedono attenzione |
| `warn` | 🟡 Avvertimenti | Giallo | Situazioni anomale non critiche |
| `info` | 🔵 Informazioni | Blu | Progresso normale dell'app |
| `debug` | 🟣 Debug | Viola | Dettagli per sviluppatori |
| `trace` | ⚪ Tracciamento | Grigio | Tracciamento dettagliato |

### 🔧 Configurazione Logging

**Modalità Sviluppo** (`NODE_ENV=development`):
```bash
# Output colorato e formattato per leggibilità
npm run start:dev
```

**Modalità Produzione** (`NODE_ENV=production`):
```bash
# Output JSON strutturato per aggregazione
npm run start:prod
```

### 📁 Esempi di Log

**Log Informativo:**
```json
{
  "level": 30,
  "time": 1693737000000,
  "pid": 12345,
  "hostname": "ubuntu-wsl",
  "msg": "Connected to Ethereum network",
  "provider": "infura",
  "network": "mainnet",
  "blockNumber": 18500000
}
```

**Log di Errore:**
```json
{
  "level": 50,
  "time": 1693737060000,
  "pid": 12345,
  "hostname": "ubuntu-wsl",
  "msg": "Failed to fetch events",
  "error": {
    "type": "ConnectionError",
    "message": "Request timeout",
    "stack": "Error: Request timeout\n    at ..."
  },
  "retryAttempt": 1,
  "maxRetries": 3
}
```

## �️ Gestione Errori e Resilienza

### 🔄 Sistema di Retry

L'applicazione implementa un sistema di retry robusto:

```javascript
// Configurazione retry automatico
const retryConfig = {
  maxAttempts: 3,           // Tentativi massimi
  initialDelay: 1000,       // Delay iniziale (1s)
  backoffMultiplier: 2,     // Moltiplicatore backoff
  maxDelay: 10000           // Delay massimo (10s)
}
```

**Strategia di Backoff Esponenziale:**
- Tentativo 1: Delay 1 secondo
- Tentativo 2: Delay 2 secondi  
- Tentativo 3: Delay 4 secondi
- Fallimento finale: Log errore e terminazione

### 🔍 Validazione e Sanity Checks

| Controllo | Descrizione | Azione su Errore |
|-----------|-------------|------------------|
| **Indirizzo Pool** | Verifica formato e validità | Terminazione con errore |
| **Provider Connection** | Test connessione Ethereum | Retry con backoff |
| **Block Number** | Validazione range blocchi | Fallback a default |
| **Configurazione** | Controllo file e variabili | Errore con suggerimenti |

### 🚨 Gestione Segnali Sistema

```bash
# Graceful shutdown su segnali
SIGINT  (Ctrl+C)     → Terminazione sicura
SIGTERM (kill)       → Cleanup e salvataggio
SIGQUIT (Ctrl+\)     → Terminazione immediata
```

### 🔧 Recovery e Continuità

- **Checkpoint automatici**: Salvataggio stato ogni 100 wallet
- **Resume capability**: Ripresa da ultimo checkpoint
- **Atomic writes**: Scrittura file atomica per evitare corruzione
- **Lock files**: Prevenzione esecuzioni multiple simultanee

## 📁 Architettura del Progetto

### 🏗️ Struttura Directory

```
infuria/
├── 📄 index.js                    # 🚀 Applicazione principale - monitor eventi swap
├── 📄 comparator.js               # 📊 Utilità analisi e confronto wallet
├── 📄 newPool.js                  # ⚙️ Gestione configurazione nuove pool
├── 📄 package.json                # 📦 Configurazione NPM e dipendenze
├── 📄 pools.json                  # 🏊 Definizioni pool Ethereum
├── 📄 .env.example                # 🌍 Template variabili d'ambiente
├── 📄 .env                        # 🔒 Configurazione ambiente (git-ignored)
├── 📄 README.md                   # 📚 Documentazione progetto
├── 📄 install.sh                  # 🛠️ Script installazione automatica
├── 📂 logs/                       # 📈 Directory output e risultati
│   ├── wallets-0xA43fe...json     # 💰 File wallet pool MAGA
│   ├── wallets-0xc2eaB...json     # 💰 File wallet pool custom
│   └── ...                       # 💰 Altri file risultati
├── 📂 node_modules/               # 📚 Dipendenze NPM (auto-generated)
└── 📄 package-lock.json           # 🔒 Lock file dipendenze (auto-generated)
```

### 🧩 Componenti Software

#### 🚀 `index.js` - Monitor Principale
- **Responsabilità**: Monitoraggio eventi swap in tempo reale
- **Funzionalità**: Connessione provider, scanning blocchi, estrazione wallet
- **Output**: File JSON con wallet unici raccolti

#### 📊 `comparator.js` - Analisi Comparativa  
- **Responsabilità**: Confronto e analisi dati tra diverse pool
- **Funzionalità**: Calcolo intersezioni, differenze, statistiche
- **Output**: Report di analisi comparativa

#### ⚙️ `newPool.js` - Gestione Pool
- **Responsabilità**: Configurazione e validazione nuove pool
- **Funzionalità**: Template pool, validazione indirizzi
- **Output**: Configurazioni pool validate

#### 🏊 `pools.json` - Configurazione Pool
```json
{
  "pools": {
    "pool_name": {
      "address": "0x...",       // Indirizzo smart contract
      "startBlock": 18500000,   // Blocco di partenza
      "description": "...",     // Descrizione pool
      "network": "mainnet"      // Network Ethereum
    }
  }
}
```

## 🧪 Sviluppo e Contributi

### 💻 Setup Ambiente di Sviluppo

```bash
# 1. Fork del repository
git clone https://github.com/your-username/infuria.git
cd infuria

# 2. Installa dipendenze sviluppo
npm install

# 3. Configura ambiente di sviluppo
cp .env.example .env.dev
nano .env.dev  # Configura con valori di test

# 4. Avvia in modalità debug
NODE_ENV=development npm run start:dev
```

### 📐 Code Quality Standards

Il progetto segue rigorosi standard di qualità:

| Standard | Implementazione | Dettagli |
|----------|-----------------|----------|
| **📝 JSDoc** | Documentazione completa | Tutte le funzioni documentate |
| **🧩 Modularità** | Classi e funzioni separate | Separazione responsabilità |
| **✅ Validazione** | Input e configurazioni | Controlli pre-esecuzione |
| **🛡️ Error Handling** | Gestione robusta errori | Try-catch strutturato |
| **📊 Logging** | Sistema strutturato | Pino con livelli configurabili |
| **🔄 Async/Await** | Pattern moderni JS | No callback hell |

### 🧪 Testing e Debugging

**Modalità Debug Avanzato:**
```bash
# Debug con log dettagliati
DEBUG=* NODE_ENV=development npm run start:dev

# Test specifico pool
POOL_KEY=test_pool npm run start:dev

# Simulazione errori di rete
MOCK_NETWORK_ERRORS=true npm run start:dev
```

**Profiling Performance:**
```bash
# Analisi memoria
node --inspect index.js

# Profiling CPU
node --prof index.js
node --prof-process isolate-*.log > profile.txt
```

### 🤝 Workflow di Contribuzione

1. **🍴 Fork del progetto**
   ```bash
   git clone https://github.com/your-username/infuria.git
   ```

2. **🌿 Crea feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **💾 Implementa modifiche**
   - Segui code style esistente
   - Aggiungi documentazione JSDoc
   - Testa funzionalità

4. **✅ Commit strutturato**
   ```bash
   git commit -m "feat: add amazing feature
   
   - Implements new functionality X
   - Improves performance by Y%
   - Adds comprehensive error handling"
   ```

5. **📤 Push e Pull Request**
   ```bash
   git push origin feature/amazing-feature
   # Crea PR su GitHub con descrizione dettagliata
   ```

### 📋 Checklist Pre-Commit

- [ ] Codice documentato con JSDoc
- [ ] Error handling implementato
- [ ] Logging appropriato aggiunto
- [ ] Configurazioni validate
- [ ] Performance ottimizzate
- [ ] Test eseguiti con successo

## 📄 Licenza

Questo progetto è rilasciato sotto licenza ISC.

## 🆘 Risoluzione Problemi

### 🐧 Problemi WSL/Linux

#### ❌ Node.js Non Trovato
```bash
# Diagnosi problema
which node      # Dovrebbe restituire un percorso
node --version   # Dovrebbe mostrare v19.0.0+

# Soluzione: Reinstallazione Node.js
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verifica risoluzione
npm --version    # Dovrebbe mostrare v8.0.0+
```

#### 🔐 Problemi di Permessi
```bash
# Diagnosi
ls -la install.sh    # Controlla permessi file

# Soluzione: Aggiusta permessi
chmod +x install.sh
chmod +x *.sh

# Per problemi npm globali
npm config set prefix ~/.npm-global
export PATH=~/.npm-global/bin:$PATH
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
```

#### 🌐 Test Connessione Ethereum
```bash
# Test connessione Infura
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://mainnet.infura.io/v3/YOUR_PROJECT_ID

# Risposta attesa (esempio):
# {"jsonrpc":"2.0","id":1,"result":"0x12a456b"}
```

### 🚨 Errori Applicazione Comuni

#### 🔌 Errore Connessione Provider
```bash
# Sintomo
Error: CONNECTION ERROR: Could not connect to the Ethereum provider

# Causa possibili
1. INFURA_PROJECT_ID non configurato
2. Rete internet non disponibile  
3. Provider Infura down

# Soluzioni
# 1. Verifica configurazione
cat .env | grep INFURA

# 2. Test connessione internet
ping 8.8.8.8

# 3. Test provider alternativo
WEB3_PROVIDER_URL=https://cloudflare-eth.com npm start
```

#### 🏊 Pool Non Trovata
```bash
# Sintomo  
Error: Pool configuration not found for key: xyz

# Soluzione
# 1. Verifica pools.json
cat pools.json | jq '.pools'

# 2. Controlla POOL_KEY in .env
grep POOL_KEY .env

# 3. Lista pool disponibili
node -e "console.log(Object.keys(require('./pools.json').pools))"
```

#### 💾 Errori File System
```bash
# Sintomo
EACCES: permission denied, open 'logs/wallets-*.json'

# Soluzioni
# 1. Crea directory logs
mkdir -p logs
chmod 755 logs

# 2. Verifica spazio disco
df -h .

# 3. Controlla permessi
ls -la logs/
```

### 🔧 Debugging Avanzato

#### 📊 Monitoraggio Real-time
```bash
# Monitor log in tempo reale
tail -f logs/wallets-*.json

# Monitor processi Node.js  
ps aux | grep node

# Monitor utilizzo risorse
top -p $(pgrep -f "node.*index.js")
```

#### 🕵️ Analisi Performance
```bash
# Statistiche memoria
node --trace-gc index.js

# Profiling CPU
node --prof index.js
node --prof-process isolate-*.log

# Monitor network calls
tcpdump -i any host mainnet.infura.io
```

### ⚡ Ottimizzazione Performance WSL

```bash
# Verifica versione WSL (deve essere WSL2)
wsl --list --verbose

# Aggiorna WSL se necessario
wsl --update

# Configura memoria WSL (file .wslconfig)
echo -e "[wsl2]\nmemory=4GB\nprocessors=4" > ~/.wslconfig

# Riavvia WSL
wsl --shutdown
# Riapri terminale WSL
```

### 📞 Supporto e Debug

#### 🔍 Raccolta Informazioni Debug
```bash
# Script debug automatico
cat > debug-info.sh << 'EOF'
#!/bin/bash
echo "=== INFURIA DEBUG REPORT ==="
echo "Date: $(date)"
echo "Node.js: $(node --version)"
echo "NPM: $(npm --version)"
echo "OS: $(uname -a)"
echo "WSL Version: $(cat /proc/version)"
echo "Disk Space: $(df -h .)"
echo "Memory: $(free -h)"
echo "Network: $(ping -c 1 8.8.8.8 2>/dev/null && echo "OK" || echo "FAIL")"
echo "ENV Config:"
cat .env 2>/dev/null | sed 's/=.*/=***HIDDEN***/'
echo "Pool Config:"
cat pools.json 2>/dev/null | head -20
echo "Recent Logs:"
ls -la logs/ 2>/dev/null | tail -5
EOF

chmod +x debug-info.sh
./debug-info.sh
```

## � Risorse e Bibliografia

### 🔗 Documentazione Tecnica

| Risorsa | Descrizione | Link |
|---------|-------------|------|
| **Web3.js** | Libreria JavaScript per Ethereum | [📖 Docs](https://web3js.readthedocs.io/) |
| **Pino Logger** | Logger ad alte prestazioni | [📖 Docs](https://getpino.io/) |
| **Infura** | Provider Ethereum Infrastructure | [🌐 Sito](https://infura.io/) |
| **Ethereum JSON-RPC** | Specifiche API Ethereum | [📋 Specs](https://ethereum.org/en/developers/docs/apis/json-rpc/) |

### 🛠️ Strumenti di Sviluppo

| Strumento | Utilizzo | URL |
|-----------|----------|-----|
| **Etherscan** | Explorer blockchain Ethereum | [🔍 Explorer](https://etherscan.io/) |
| **Remix IDE** | IDE per smart contracts | [💻 IDE](https://remix.ethereum.org/) |
| **MetaMask** | Wallet Ethereum browser | [🦊 Extension](https://metamask.io/) |
| **Ganache** | Blockchain Ethereum locale | [⚙️ Tool](https://trufflesuite.com/ganache/) |

### 📖 Guide e Tutorial

- **📘 Node.js Best Practices**: [Guide Complete](https://github.com/goldbergyoni/nodebestpractices)
- **📗 Web3 Development**: [Ethereum Dev Portal](https://ethereum.org/en/developers/)
- **📙 WSL2 Setup**: [Microsoft Docs](https://docs.microsoft.com/en-us/windows/wsl/)
- **📕 JSON-RPC Methods**: [Ethereum Wiki](https://ethereum.github.io/execution-apis/api-documentation/)

---

## 📄 Licenza e Copyright

```
ISC License

Copyright (c) 2025 Infuria Team

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

---

## 🙋 Supporto e Community

### 💬 Canali di Supporto

- **🐛 Issues**: [GitHub Issues](https://github.com/infuria-team/infuria/issues)
- **💡 Feature Requests**: [GitHub Discussions](https://github.com/infuria-team/infuria/discussions)
- **📧 Email**: support@infuria.dev
- **💬 Discord**: [Community Server](https://discord.gg/infuria)

### 🤝 Team di Sviluppo

- **👨‍💻 Lead Developer**: [@username](https://github.com/username)
- **🎨 UI/UX**: [@designer](https://github.com/designer)  
- **🔧 DevOps**: [@devops](https://github.com/devops)
- **📚 Documentation**: [@docs](https://github.com/docs)

### 🏆 Riconoscimenti

Ringraziamenti speciali a:
- **Ethereum Foundation** per l'ecosistema
- **Infura Team** per l'infrastruttura
- **Open Source Community** per le librerie utilizzate

---

<div align="center">

**⭐ Se questo progetto ti è stato utile, lascia una stella su GitHub! ⭐**

[🌟 Star su GitHub](https://github.com/infuria-team/infuria) | [🍴 Fork Project](https://github.com/infuria-team/infuria/fork) | [📖 Docs](https://docs.infuria.dev)

---

*Realizzato con ❤️ dal Team Infuria*

</div>
