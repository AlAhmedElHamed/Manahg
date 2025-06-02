/**
 * Blockchain Utility Functions for CourseFunnels Certificate System
 * Provides helper methods for blockchain certificate verification and issuance
 */

const ethers = require('ethers');
const config = require('../config/config');

// ABI for the Certificate Contract
const CERTIFICATE_ABI = [
  "function issueCertificate(address recipient, string certificateId, string metadataHash) public returns (uint256)",
  "function verifyCertificate(string certificateId) public view returns (bool, address, string, uint256)",
  "function revokeCertificate(string certificateId) public",
  "function getCertificateCount() public view returns (uint256)",
  "event CertificateIssued(address indexed recipient, string certificateId, string metadataHash, uint256 timestamp)"
];

/**
 * Initialize blockchain provider and contract
 * @returns {Object} Provider and contract instances
 */
function initBlockchain() {
  try {
    // Create provider
    const provider = new ethers.providers.JsonRpcProvider(config.blockchain.networkUrl);
    
    // Create wallet with private key
    const wallet = new ethers.Wallet(config.blockchain.privateKey, provider);
    
    // Connect to certificate contract
    const contract = new ethers.Contract(
      config.blockchain.contractAddress,
      CERTIFICATE_ABI,
      wallet
    );
    
    return { provider, wallet, contract };
  } catch (error) {
    console.error('Error initializing blockchain connection:', error);
    throw error;
  }
}

/**
 * Issue a certificate on the blockchain
 * @param {string} recipientAddress - Ethereum address of the certificate recipient
 * @param {string} certificateId - Unique certificate ID
 * @param {string} metadataHash - IPFS hash of certificate metadata
 * @returns {Object} Transaction receipt
 */
async function issueCertificate(recipientAddress, certificateId, metadataHash) {
  try {
    const { contract } = initBlockchain();
    
    // Issue certificate
    const tx = await contract.issueCertificate(
      recipientAddress,
      certificateId,
      metadataHash
    );
    
    // Wait for transaction to be mined
    const receipt = await tx.wait();
    
    return {
      success: true,
      transactionHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      certificateId
    };
  } catch (error) {
    console.error('Error issuing certificate on blockchain:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Verify a certificate on the blockchain
 * @param {string} certificateId - Unique certificate ID
 * @returns {Object} Verification result
 */
async function verifyCertificate(certificateId) {
  try {
    const { contract } = initBlockchain();
    
    // Verify certificate
    const [isValid, recipient, metadataHash, timestamp] = await contract.verifyCertificate(certificateId);
    
    return {
      success: true,
      isValid,
      recipient,
      metadataHash,
      timestamp: new Date(timestamp.toNumber() * 1000),
      certificateId
    };
  } catch (error) {
    console.error('Error verifying certificate on blockchain:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Revoke a certificate on the blockchain
 * @param {string} certificateId - Unique certificate ID
 * @returns {Object} Transaction receipt
 */
async function revokeCertificate(certificateId) {
  try {
    const { contract } = initBlockchain();
    
    // Revoke certificate
    const tx = await contract.revokeCertificate(certificateId);
    
    // Wait for transaction to be mined
    const receipt = await tx.wait();
    
    return {
      success: true,
      transactionHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      certificateId
    };
  } catch (error) {
    console.error('Error revoking certificate on blockchain:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Generate a deterministic Ethereum address for a student
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @returns {string} Ethereum address
 */
function generateStudentAddress(userId, email) {
  try {
    // Create deterministic wallet from user data
    const seed = `coursefunnels-${userId}-${email}-${config.server.jwtSecret}`;
    const wallet = ethers.Wallet.createRandom({ extraEntropy: seed });
    
    return wallet.address;
  } catch (error) {
    console.error('Error generating student address:', error);
    throw error;
  }
}

/**
 * Calculate hash of certificate data for storing on blockchain
 * @param {Object} certificateData - Certificate data
 * @returns {string} Hash of certificate data
 */
function hashCertificateData(certificateData) {
  try {
    const dataString = JSON.stringify(certificateData);
    return ethers.utils.id(dataString);
  } catch (error) {
    console.error('Error hashing certificate data:', error);
    throw error;
  }
}

module.exports = {
  issueCertificate,
  verifyCertificate,
  revokeCertificate,
  generateStudentAddress,
  hashCertificateData
};
