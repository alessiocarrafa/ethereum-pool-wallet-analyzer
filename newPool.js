import Web3 from 'web3';

// Inserisci l'endpoint del provider Ethereum (Infura, Alchemy, ecc.)
const web3 = new Web3('wss://mainnet.infura.io/ws/v3/030ca94a0ffe4792993c2eb0585cfd83',
  {
    clientConfig: {
      keepalive: true,
      keepaliveInterval: 60000,
    },
    reconnect: {
      auto: true,
      delay: 5000,
      maxAttempts: 5,
      onTimeout: false,
    },
  },
);

// Indirizzi dei contratti delle factory di Uniswap e SushiSwap
const uniswapFactoryAddress = '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f'; // Uniswap V2
const sushiswapFactoryAddress = '0xC0AEe478e3658e2610c5F7A4A2E1777ce9e4f2Ac'; // SushiSwap

// ABI minimale della funzione di creazione della pool
const factoryAbi = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "name": "token0",
        "type": "address"
      },
      {
        "indexed": true,
        "name": "token1",
        "type": "address"
      },
      {
        "indexed": false,
        "name": "pair",
        "type": "address"
      }
    ],
    "name": "PairCreated",
    "type": "event"
  }
];

// Creiamo le istanze dei contratti factory
const uniswapFactoryContract = new web3.eth.Contract(factoryAbi, uniswapFactoryAddress);
const sushiswapFactoryContract = new web3.eth.Contract(factoryAbi, sushiswapFactoryAddress);

// Funzione per ascoltare la creazione di nuove pool e gli eventi passati
const listenToNewPools = async (factoryContract, exchangeName) => {
  try {
    console.log(`Inizio ascolto su ${exchangeName}...`);

    // Recupera eventi passati per verificare il funzionamento
    const pastEvents = await factoryContract.getPastEvents('PairCreated', {
      fromBlock: 0, // Puoi impostare un blocco specifico
      toBlock: 'latest'
    });

    if (pastEvents.length > 0) {
      console.log(`Eventi passati trovati su ${exchangeName}:`);
      pastEvents.forEach(event => {
        console.log(`Token 0: ${event.returnValues.token0}`);
        console.log(`Token 1: ${event.returnValues.token1}`);
        console.log(`Pair Address: ${event.returnValues.pair}`);
        console.log('---------------------------');
      });
    } else {
      console.log(`Nessun evento passato trovato su ${exchangeName}.`);
    }

    // Ascolta nuovi eventi in tempo reale
    const subscription = factoryContract.events.PairCreated({
      fromBlock: 'latest'
    });

    subscription.on('data', event => {
      console.log(`Nuova pool creata su ${exchangeName}:`);
      console.log(`Token 0: ${event.returnValues.token0}`);
      console.log(`Token 1: ${event.returnValues.token1}`);
      console.log(`Pair Address: ${event.returnValues.pair}`);
      console.log('---------------------------');
    });

    subscription.on('error', error => {
      console.error(`Errore durante l'ascolto su ${exchangeName}:`, error);
    });

    factoryContract.on("PairCreated", async (token0, token1, addressPair, event) => {
      console.log(`[ON] Nuova pool creata su ${exchangeName}:`);
      console.log(`[ON] Token 0: ${token0}`);
      console.log(`[ON] Token 1: ${token1}`);
      console.log(`[ON] Pair Address: ${addressPair}`);
      console.log('---------------------------');
    });


  } catch (error) {
    console.error(`Errore durante l'inizializzazione dell'ascolto su ${exchangeName}:`, error);
  }
}

(async () => {
  // Avviamo l'ascolto per Uniswap e SushiSwap
  await listenToNewPools(uniswapFactoryContract, 'Uniswap');
  await listenToNewPools(sushiswapFactoryContract, 'SushiSwap');
})();