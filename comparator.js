/**
 * @fileoverview Wallet Address Comparator
 * @description Analyzes wallet data from multiple pool monitoring files and identifies common addresses
 * @author Infuria Team
 * @version 1.0.0
 */

import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pino from 'pino';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Convert import.meta.url to a file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// === LOGGER CONFIGURATION ===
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
const CONSTANTS = {
    LOGS_DIRECTORY: 'logs',
    OUTPUT_FILE: 'comparison-results.json',
    ETHERSCAN_BASE_URL: 'https://etherscan.io/address'
};

/**
 * WalletComparator class handles analysis of wallet data across multiple pools
 */
class WalletComparator {
    constructor() {
        this.logsDir = path.join(__dirname, CONSTANTS.LOGS_DIRECTORY);
        this.walletCounts = new Map();
        this.poolData = new Map();
    }

    /**
     * Validates if a string is a valid Ethereum address
     * @param {string} address - The address to validate
     * @returns {boolean} True if valid Ethereum address
     */
    isValidAddress(address) {
        return typeof address === 'string' &&
            address.length === 42 &&
            address.startsWith('0x') &&
            /^0x[a-fA-F0-9]{40}$/.test(address);
    }

    /**
     * Reads and parses a wallet data file
     * @param {string} filePath - Path to the JSON file
     * @returns {Promise<Object|null>} Parsed wallet data or null if error
     */
    async readWalletFile(filePath) {
        try {
            const data = await fs.readFile(filePath, 'utf8');
            const jsonData = JSON.parse(data);

            // Handle both old format (array) and new format (object)
            if (Array.isArray(jsonData)) {
                logger.warn({ filePath }, 'Found old format wallet file');
                return {
                    wallets: jsonData,
                    poolAddress: 'unknown',
                    totalWallets: jsonData.length,
                    collectedAt: 'unknown'
                };
            }

            return jsonData;
        } catch (error) {
            logger.error({
                error: error.message,
                filePath
            }, 'Failed to read wallet file');
            return null;
        }
    }

    /**
     * Processes all wallet files in the logs directory
     * @returns {Promise<void>}
     */
    async processWalletFiles() {
        try {
            if (!existsSync(this.logsDir)) {
                throw new Error(`Logs directory not found: ${this.logsDir}`);
            }

            const files = await fs.readdir(this.logsDir);
            const walletFiles = files.filter(file =>
                file.startsWith('wallets-') && file.endsWith('.json')
            );

            if (walletFiles.length === 0) {
                throw new Error('No wallet files found in logs directory');
            }

            logger.info({
                directory: this.logsDir,
                fileCount: walletFiles.length
            }, 'Processing wallet files');

            for (const file of walletFiles) {
                const filePath = path.join(this.logsDir, file);
                const walletData = await this.readWalletFile(filePath);

                if (!walletData) {
                    continue;
                }

                // Store pool data
                this.poolData.set(file, {
                    poolAddress: walletData.poolAddress,
                    totalWallets: walletData.totalWallets,
                    collectedAt: walletData.collectedAt,
                    fileName: file
                });

                // Process each wallet address
                const wallets = walletData.wallets || [];
                let validWallets = 0;

                for (const wallet of wallets) {
                    const normalizedWallet = wallet.toLowerCase();

                    if (!this.isValidAddress(normalizedWallet)) {
                        logger.warn({ wallet, file }, 'Invalid wallet address found');
                        continue;
                    }

                    validWallets++;

                    if (this.walletCounts.has(normalizedWallet)) {
                        this.walletCounts.get(normalizedWallet).count++;
                        this.walletCounts.get(normalizedWallet).files.add(file);
                    } else {
                        this.walletCounts.set(normalizedWallet, {
                            count: 1,
                            files: new Set([file])
                        });
                    }
                }

                logger.info({
                    file,
                    totalWallets: wallets.length,
                    validWallets,
                    poolAddress: walletData.poolAddress
                }, 'Processed wallet file');
            }

            logger.info({
                totalFiles: walletFiles.length,
                uniqueWallets: this.walletCounts.size
            }, 'Completed processing all wallet files');

        } catch (error) {
            logger.error({ error: error.message }, 'Failed to process wallet files');
            throw error;
        }
    }

    /**
     * Generates analysis results
     * @returns {Object} Analysis results
     */
    generateAnalysis() {
        const results = {
            summary: {
                totalUniqueWallets: this.walletCounts.size,
                totalPoolFiles: this.poolData.size,
                generatedAt: new Date().toISOString()
            },
            pools: Array.from(this.poolData.entries()).map(([file, data]) => ({
                fileName: file,
                poolAddress: data.poolAddress,
                totalWallets: data.totalWallets,
                collectedAt: data.collectedAt
            })),
            walletAnalysis: {
                commonWallets: [],
                uniqueToPool: [],
                frequencyDistribution: {}
            }
        };

        // Convert wallet counts to sorted array
        const sortedWallets = Array.from(this.walletCounts.entries())
            .sort((a, b) => b[1].count - a[1].count);

        // Analyze wallet frequency
        const frequencyDistribution = {};
        sortedWallets.forEach(([, data]) => {
            const count = data.count;
            frequencyDistribution[count] = (frequencyDistribution[count] || 0) + 1;
        });

        results.walletAnalysis.frequencyDistribution = frequencyDistribution;

        // Find common wallets (appearing in multiple pools)
        results.walletAnalysis.commonWallets = sortedWallets
            .filter(([, data]) => data.count > 1)
            .map(([wallet, data]) => ({
                address: wallet,
                occurrences: data.count,
                pools: Array.from(data.files),
                etherscanUrl: `${CONSTANTS.ETHERSCAN_BASE_URL}/${wallet}#tokentxns`
            }));

        // Find wallets unique to single pools
        results.walletAnalysis.uniqueToPool = sortedWallets
            .filter(([, data]) => data.count === 1)
            .slice(0, 100) // Limit to top 100 for readability
            .map(([wallet, data]) => ({
                address: wallet,
                pool: Array.from(data.files)[0],
                etherscanUrl: `${CONSTANTS.ETHERSCAN_BASE_URL}/${wallet}#tokentxns`
            }));

        return results;
    }

    /**
     * Displays analysis results in console
     * @param {Object} results - Analysis results
     */
    displayResults(results) {
        logger.info('='.repeat(60));
        logger.info('WALLET ANALYSIS RESULTS');
        logger.info('='.repeat(60));

        // Summary
        logger.info({
            totalUniqueWallets: results.summary.totalUniqueWallets,
            totalPoolFiles: results.summary.totalPoolFiles
        }, 'Analysis Summary');

        // Pool information
        logger.info('\nPool Information:');
        results.pools.forEach(pool => {
            logger.info({
                fileName: pool.fileName,
                poolAddress: pool.poolAddress,
                totalWallets: pool.totalWallets
            }, 'Pool data');
        });

        // Frequency distribution
        logger.info('\nWallet Frequency Distribution:');
        Object.entries(results.walletAnalysis.frequencyDistribution)
            .sort((a, b) => parseInt(b[0]) - parseInt(a[0]))
            .forEach(([occurrences, count]) => {
                logger.info(`Wallets appearing in ${occurrences} pool(s): ${count}`);
            });

        // Common wallets
        if (results.walletAnalysis.commonWallets.length > 0) {
            logger.info('\nMost Common Wallets (appearing in multiple pools):');
            results.walletAnalysis.commonWallets.slice(0, 20).forEach(wallet => {
                logger.info(`${wallet.etherscanUrl} : ${wallet.occurrences} occurrences`);
            });
        } else {
            logger.info('\nNo wallets found appearing in multiple pools');
        }

        logger.info('='.repeat(60));
    }

    /**
     * Saves analysis results to file
     * @param {Object} results - Analysis results
     * @returns {Promise<void>}
     */
    async saveResults(results) {
        try {
            const outputPath = path.join(__dirname, CONSTANTS.OUTPUT_FILE);
            await fs.writeFile(outputPath, JSON.stringify(results, null, 2), 'utf8');

            logger.info({
                outputFile: CONSTANTS.OUTPUT_FILE,
                totalWallets: results.summary.totalUniqueWallets
            }, 'Analysis results saved');
        } catch (error) {
            logger.error({ error: error.message }, 'Failed to save analysis results');
            throw error;
        }
    }

    /**
     * Runs the complete wallet comparison analysis
     * @returns {Promise<void>}
     */
    async runAnalysis() {
        try {
            logger.info('Starting wallet comparison analysis');

            await this.processWalletFiles();
            const results = this.generateAnalysis();

            this.displayResults(results);
            await this.saveResults(results);

            logger.info('Wallet comparison analysis completed successfully');

        } catch (error) {
            logger.error({ error: error.message }, 'Wallet comparison analysis failed');
            throw error;
        }
    }
}

/**
 * Main application entry point
 */
async function main() {
    try {
        const comparator = new WalletComparator();
        await comparator.runAnalysis();
    } catch (error) {
        logger.fatal({ error: error.message }, 'Application failed');
        process.exit(1);
    }
}

// Start the application
main().catch(error => {
    logger.fatal({ error: error.message }, 'Unhandled application error');
    process.exit(1);
});