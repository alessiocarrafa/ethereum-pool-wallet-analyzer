/**
 * @fileoverview Ethereum Pool Swap Monitor
 * @description This module monitors swap events on Ethereum pools and collects unique wallet addresses
 * @author Infuria Team
 * @version 1.0.0
 */

import fs from 'fs/promises';
import { existsSync } from 'fs';
import Web3 from 'web3';
import pino from 'pino';
import dotenv from 'dotenv';
import config from './pools.json' assert { type: 'json' };

// Load environment variables
dotenv.config();

// === LOGGER CONFIGURATION ===
/**
 * Configure Pino logger with pretty printing for development
 * and structured logging for production
 */
const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transport: process.env.NODE_ENV === 'production' ? undefined : {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname'
    }
  }
});

// === CONSTANTS ===
/**
 * Configuration constants for the swap monitor
 */
const CONSTANTS = {
  MAX_WALLETS: 500,
  BLOCKS_PER_BATCH: 1000,
  DELAY_BETWEEN_BATCHES: 500, // milliseconds
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // milliseconds
  LOGS_DIRECTORY: 'logs'
};

/**
 * Pool ABI for Swap events
 * @type {Array<Object>}
 */
const POOL_ABI = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'sender', type: 'address' },
      { indexed: false, name: 'amount0In', type: 'uint256' },
      { indexed: false, name: 'amount1In', type: 'uint256' },
      { indexed: false, name: 'amount0Out', type: 'uint256' },
      { indexed: false, name: 'amount1Out', type: 'uint256' },
      { indexed: true, name: 'to', type: 'address' }
    ],
    name: 'Swap',
    type: 'event'
  }
];

// === VALIDATION FUNCTIONS ===
/**
 * Validates the configuration and environment setup
 * @throws {Error} If configuration is invalid
 */
function validateConfiguration() {
  if (!config?.pools) {
    throw new Error('Invalid configuration: pools not found in config');
  }

  const poolKey = process.env.POOL_KEY || 'maga';
  const currentPoolSettings = config.pools[poolKey];

  if (!currentPoolSettings) {
    throw new Error(`Pool configuration not found for key: ${poolKey}`);
  }

  if (!currentPoolSettings.address) {
    throw new Error('Pool address not configured');
  }

  if (!currentPoolSettings.startBlock) {
    throw new Error('Start block not configured');
  }

  if (!process.env.INFURA_PROJECT_ID && !process.env.WEB3_PROVIDER_URL) {
    logger.warn('No Infura project ID or custom provider URL found in environment variables, using default');
  }

  return currentPoolSettings;
}

/**
 * Validates if an address is a valid Ethereum address
 * @param {string} address - The address to validate
 * @returns {boolean} True if valid Ethereum address
 */
function isValidAddress(address) {
  return Web3.utils.isAddress(address);
}

// === UTILITY FUNCTIONS ===
/**
 * Ensures the logs directory exists
 * @returns {Promise<void>}
 */
async function ensureLogsDirectory() {
  try {
    if (!existsSync(CONSTANTS.LOGS_DIRECTORY)) {
      await fs.mkdir(CONSTANTS.LOGS_DIRECTORY, { recursive: true });
      logger.info(`Created logs directory: ${CONSTANTS.LOGS_DIRECTORY}`);
    }
  } catch (error) {
    logger.error({ error: error.message }, 'Failed to create logs directory');
    throw error;
  }
}

/**
 * Delays execution for the specified number of milliseconds
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retries a function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} baseDelay - Base delay in milliseconds
 * @returns {Promise<any>} Result of the function
 */
async function retryWithBackoff(fn, maxRetries = CONSTANTS.MAX_RETRIES, baseDelay = CONSTANTS.RETRY_DELAY) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxRetries) {
        logger.error({
          error: error.message,
          attempt,
          maxRetries
        }, 'All retry attempts failed');
        throw error;
      }

      const delayMs = baseDelay * Math.pow(2, attempt - 1);
      logger.warn({
        error: error.message,
        attempt,
        maxRetries,
        retryInMs: delayMs
      }, 'Operation failed, retrying...');

      await delay(delayMs);
    }
  }

  throw lastError;
}

// === MAIN CLASS ===
/**
 * SwapMonitor class handles monitoring of Ethereum pool swap events
 */
class SwapMonitor {
  /**
   * Creates a new SwapMonitor instance
   * @param {Object} poolSettings - Pool configuration settings
   * @param {Web3} web3Instance - Web3 instance
   */
  constructor(poolSettings, web3Instance) {
    this.poolSettings = poolSettings;
    this.web3 = web3Instance;
    this.poolContract = new web3Instance.eth.Contract(POOL_ABI, poolSettings.address);
    this.uniqueWallets = new Set();
    this.fromBlock = poolSettings.startBlock;
    this.isRunning = false;

    logger.info({
      poolAddress: poolSettings.address,
      startBlock: poolSettings.startBlock
    }, 'SwapMonitor initialized');
  }

  /**
   * Handles a single swap event and extracts wallet addresses
   * @param {Object} event - The swap event object
   * @returns {Promise<void>}
   */
  async handleSwapEvent(event) {
    try {
      const { sender, to } = event.returnValues;

      // Validate addresses
      if (!isValidAddress(sender) || !isValidAddress(to)) {
        logger.warn({ sender, to }, 'Invalid addresses in swap event');
        return;
      }

      // Add addresses to unique wallets set
      const initialSize = this.uniqueWallets.size;
      this.uniqueWallets.add(sender.toLowerCase()); // Normalize to lowercase
      this.uniqueWallets.add(to.toLowerCase());

      const newWalletsAdded = this.uniqueWallets.size - initialSize;

      if (newWalletsAdded > 0) {
        logger.debug({
          sender,
          to,
          totalWallets: this.uniqueWallets.size,
          newWalletsAdded
        }, 'Processed swap event');
      }

    } catch (error) {
      logger.error({
        error: error.message,
        event: event.id
      }, 'Error handling swap event');
    }
  }

  /**
   * Fetches past events for a specific block range
   * @param {number} fromBlock - Starting block number
   * @param {number} toBlock - Ending block number
   * @returns {Promise<Array>} Array of swap events
   */
  async fetchPastEvents(fromBlock, toBlock) {
    return retryWithBackoff(async () => {
      logger.debug({ fromBlock, toBlock }, 'Fetching past events');

      const events = await this.poolContract.getPastEvents('Swap', {
        fromBlock,
        toBlock
      });

      logger.debug({
        fromBlock,
        toBlock,
        eventCount: events.length
      }, 'Successfully fetched past events');

      return events;
    });
  }

  /**
   * Saves the collected wallet addresses to a JSON file
   * @returns {Promise<void>}
   */
  async saveWallets() {
    try {
      await ensureLogsDirectory();

      const filename = `wallets-${this.poolSettings.address}.json`;
      const filepath = `${CONSTANTS.LOGS_DIRECTORY}/${filename}`;

      const walletData = {
        poolAddress: this.poolSettings.address,
        collectedAt: new Date().toISOString(),
        totalWallets: this.uniqueWallets.size,
        wallets: Array.from(this.uniqueWallets).sort()
      };

      await fs.writeFile(filepath, JSON.stringify(walletData, null, 2), 'utf8');

      logger.info({
        filename,
        totalWallets: this.uniqueWallets.size
      }, 'Successfully saved wallet addresses');

    } catch (error) {
      logger.error({ error: error.message }, 'Failed to save wallet addresses');
      throw error;
    }
  }

  /**
   * Main monitoring loop that fetches events and processes them
   * @returns {Promise<void>}
   */
  async monitorSwaps() {
    if (this.isRunning) {
      logger.warn('Monitor is already running');
      return;
    }

    this.isRunning = true;
    logger.info('Starting swap monitoring...');

    try {
      while (this.uniqueWallets.size < CONSTANTS.MAX_WALLETS && this.isRunning) {
        const toBlock = this.fromBlock + CONSTANTS.BLOCKS_PER_BATCH;

        logger.info({
          fromBlock: this.fromBlock,
          toBlock,
          uniqueWallets: this.uniqueWallets.size,
          progress: `${((this.uniqueWallets.size / CONSTANTS.MAX_WALLETS) * 100).toFixed(1)}%`
        }, 'Processing block range');

        // Fetch and process events
        const events = await this.fetchPastEvents(this.fromBlock, toBlock);

        // Process all events
        await Promise.all(events.map(event => this.handleSwapEvent(event)));

        // Update progress
        if (this.uniqueWallets.size > 0) {
          logger.info({
            uniqueWallets: this.uniqueWallets.size,
            target: CONSTANTS.MAX_WALLETS,
            progress: `${((this.uniqueWallets.size / CONSTANTS.MAX_WALLETS) * 100).toFixed(1)}%`
          }, 'Collection progress');
        }

        // Check if we've reached our target
        if (this.uniqueWallets.size >= CONSTANTS.MAX_WALLETS) {
          logger.info({
            collected: this.uniqueWallets.size,
            target: CONSTANTS.MAX_WALLETS
          }, 'Target wallet count reached');
          break;
        }

        // Update block range for next iteration
        this.fromBlock = toBlock + 1;

        // Delay to avoid overwhelming the API
        await delay(CONSTANTS.DELAY_BETWEEN_BATCHES);
      }

      // Save collected wallets
      if (this.uniqueWallets.size > 0) {
        await this.saveWallets();
        logger.info({
          totalCollected: this.uniqueWallets.size
        }, 'Monitoring completed successfully');
      } else {
        logger.warn('No wallet addresses were collected');
      }

    } catch (error) {
      logger.error({ error: error.message }, 'Error during swap monitoring');
      throw error;
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Gracefully stops the monitoring process
   */
  stop() {
    logger.info('Stopping swap monitor...');
    this.isRunning = false;
  }
}

// === INITIALIZATION AND STARTUP ===
/**
 * Initializes Web3 connection with the configured provider
 * @returns {Web3} Configured Web3 instance
 */
function initializeWeb3() {
  const providerUrl = process.env.WEB3_PROVIDER_URL ||
    `https://mainnet.infura.io/v3/${process.env.INFURA_PROJECT_ID || '030ca94a0ffe4792993c2eb0585cfd83'}`;

  logger.info({ providerUrl: providerUrl.replace(/\/v3\/.*/, '/v3/***') }, 'Initializing Web3 connection');

  return new Web3(providerUrl);
}

/**
 * Main application entry point
 */
async function main() {
  try {
    logger.info('Starting Ethereum Swap Monitor');

    // Validate configuration
    const poolSettings = validateConfiguration();
    logger.info({ poolAddress: poolSettings.address }, 'Configuration validated');

    // Initialize Web3
    const web3 = initializeWeb3();

    // Test connection
    await retryWithBackoff(async () => {
      const blockNumber = await web3.eth.getBlockNumber();
      logger.info({ blockNumber }, 'Successfully connected to Ethereum network');
    });

    // Create and start monitor
    const monitor = new SwapMonitor(poolSettings, web3);

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      logger.info('Received SIGINT, shutting down gracefully...');
      monitor.stop();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      logger.info('Received SIGTERM, shutting down gracefully...');
      monitor.stop();
      process.exit(0);
    });

    // Start monitoring
    await monitor.monitorSwaps();

  } catch (error) {
    logger.fatal({ error: error.message }, 'Application failed to start');
    process.exit(1);
  }
}

// Start the application
main().catch(error => {
  logger.fatal({ error: error.message }, 'Unhandled application error');
  process.exit(1);
});