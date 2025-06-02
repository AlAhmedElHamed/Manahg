const axios = require('axios');
const ethers = require('ethers');
const { createHash } = require('crypto');
const Certificate = require('../models/certificate.model');
const config = require('../config/config');

/**
 * Blockchain Verification Service
 * 
 * Handles the verification and registration of certificates on blockchain networks
 */

// Certificate NFT ABI (simplified for this implementation)
const CERTIFICATE_NFT_ABI = [
  "function mintCertificate(address recipient, string memory tokenURI, string memory certificateId) external returns (uint256)",
  "function verifyCertificate(string memory certificateId) external view returns (bool)",
  "function getCertificateData(uint256 tokenId) external view returns (string memory, address, uint256, string memory)",
  "function revokeCertificate(uint256 tokenId) external",
  "event CertificateMinted(uint256 indexed tokenId, address indexed recipient, string certificateId, uint256 timestamp)"
];

/**
 * Generate a hash of certificate data for blockchain storage
 * @param {Object} certificate - The certificate object
 * @returns {String} - SHA256 hash of certificate data
 */
const generateCertificateHash = (certificate) => {
  const dataToHash = `${certificate.certificateId}|${certificate.userId}|${certificate.courseId}|${certificate.title}|${certificate.issueDate}`;
  return createHash('sha256').update(dataToHash).digest('hex');
};

/**
 * Create IPFS metadata for certificate
 * @param {Object} certificate - The certificate object
 * @returns {Object} - Metadata object for IPFS
 */
const createCertificateMetadata = (certificate) => {
  return {
    name: certificate.title,
    description: certificate.message || `Certificate issued to ${certificate.recipientName}`,
    image: certificate.imageUrl,
    attributes: [
      {
        trait_type: "Issuer",
        value: certificate.issuerName
      },
      {
        trait_type: "Recipient",
        value: certificate.recipientName
      },
      {
        trait_type: "Issue Date",
        value: certificate.issueDate.toISOString()
      },
      {
        trait_type: "Certificate ID",
        value: certificate.certificateId
      },
      {
        display_type: "date",
        trait_type: "Issue Date",
        value: Math.floor(certificate.issueDate.getTime() / 1000)
      },
      {
        trait_type: "Course",
        value: certificate.courseId.toString()
      }
    ],
    properties: {
      certificateId: certificate.certificateId,
      userId: certificate.userId.toString(),
      courseId: certificate.courseId.toString(),
      quizId: certificate.quizId ? certificate.quizId.toString() : null,
      issueDate: certificate.issueDate.toISOString(),
      expiryDate: certificate.expiryDate ? certificate.expiryDate.toISOString() : null,
      status: certificate.status
    }
  };
};

/**
 * Upload certificate metadata to IPFS
 * @param {Object} metadata - The certificate metadata
 * @returns {Promise<String>} - IPFS hash (CID)
 */
const uploadToIPFS = async (metadata) => {
  try {
    // Using Pinata API for IPFS storage
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      metadata,
      {
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': config.pinata.apiKey,
          'pinata_secret_api_key': config.pinata.apiSecret
        }
      }
    );
    
    return response.data.IpfsHash;
  } catch (error) {
    console.error('Error uploading to IPFS:', error);
    throw new Error('Failed to upload certificate metadata to IPFS');
  }
};

/**
 * Mint certificate as NFT on blockchain
 * @param {Object} certificate - The certificate object
 * @param {String} ipfsHash - IPFS hash of certificate metadata
 * @param {String} recipientAddress - Ethereum address of recipient
 * @returns {Promise<Object>} - Transaction data
 */
const mintCertificateNFT = async (certificate, ipfsHash, recipientAddress) => {
  try {
    // Connect to blockchain network
    const provider = new ethers.providers.JsonRpcProvider(config.blockchain.rpcUrl);
    const wallet = new ethers.Wallet(config.blockchain.privateKey, provider);
    
    // Connect to smart contract
    const contract = new ethers.Contract(
      config.blockchain.contractAddress,
      CERTIFICATE_NFT_ABI,
      wallet
    );
    
    // Mint certificate NFT
    const tokenURI = `ipfs://${ipfsHash}`;
    const tx = await contract.mintCertificate(
      recipientAddress,
      tokenURI,
      certificate.certificateId
    );
    
    // Wait for transaction to be mined
    const receipt = await tx.wait();
    
    // Get token ID from event logs
    const event = receipt.events.find(e => e.event === 'CertificateMinted');
    const tokenId = event.args.tokenId.toString();
    
    return {
      transactionId: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      timestamp: new Date(),
      network: config.blockchain.network,
      contractAddress: config.blockchain.contractAddress,
      tokenId,
      ipfsHash
    };
  } catch (error) {
    console.error('Error minting certificate NFT:', error);
    throw new Error('Failed to mint certificate NFT on blockchain');
  }
};

/**
 * Verify certificate on blockchain
 * @param {String} certificateId - The certificate ID
 * @returns {Promise<Boolean>} - Verification result
 */
const verifyCertificateOnChain = async (certificateId) => {
  try {
    // Connect to blockchain network
    const provider = new ethers.providers.JsonRpcProvider(config.blockchain.rpcUrl);
    
    // Connect to smart contract (read-only)
    const contract = new ethers.Contract(
      config.blockchain.contractAddress,
      CERTIFICATE_NFT_ABI,
      provider
    );
    
    // Call verify function
    return await contract.verifyCertificate(certificateId);
  } catch (error) {
    console.error('Error verifying certificate on blockchain:', error);
    return false;
  }
};

/**
 * Register certificate on blockchain
 * @param {String} certificateId - The certificate ID
 * @param {String} recipientAddress - Ethereum address of recipient (optional)
 * @returns {Promise<Object>} - Updated certificate with blockchain data
 */
exports.registerCertificateOnBlockchain = async (certificateId, recipientAddress = null) => {
  try {
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      throw new Error('Certificate not found');
    }
    
    // If already blockchain verified, return
    if (certificate.blockchainVerified) {
      return certificate;
    }
    
    // Create metadata
    const metadata = createCertificateMetadata(certificate);
    
    // Upload to IPFS
    const ipfsHash = await uploadToIPFS(metadata);
    
    // Use default address if not provided
    const recipient = recipientAddress || config.blockchain.defaultRecipientAddress;
    
    // Mint NFT
    const blockchainData = await mintCertificateNFT(certificate, ipfsHash, recipient);
    
    // Update certificate
    certificate.blockchainVerified = true;
    certificate.blockchainData = blockchainData;
    certificate.verificationUrl = `${config.blockchain.explorerUrl}/tx/${blockchainData.transactionId}`;
    
    await certificate.save();
    
    return certificate;
  } catch (error) {
    console.error('Error registering certificate on blockchain:', error);
    throw error;
  }
};

/**
 * Verify certificate using blockchain
 * @param {String} certificateId - The certificate ID
 * @returns {Promise<Object>} - Verification result
 */
exports.verifyCertificate = async (certificateId) => {
  try {
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      return {
        verified: false,
        message: 'Certificate not found'
      };
    }
    
    // If not blockchain verified, return database verification only
    if (!certificate.blockchainVerified) {
      return {
        verified: certificate.status === 'active',
        message: certificate.status === 'active' 
          ? 'Certificate verified in database (not on blockchain)' 
          : `Certificate is ${certificate.status}`,
        certificate: {
          id: certificate.certificateId,
          title: certificate.title,
          recipient: certificate.recipientName,
          issuer: certificate.issuerName,
          issueDate: certificate.issueDate,
          status: certificate.status
        }
      };
    }
    
    // Verify on blockchain
    const onChainVerified = await verifyCertificateOnChain(certificateId);
    
    return {
      verified: onChainVerified && certificate.status === 'active',
      blockchainVerified: onChainVerified,
      message: onChainVerified 
        ? 'Certificate verified on blockchain' 
        : 'Certificate not verified on blockchain',
      certificate: {
        id: certificate.certificateId,
        title: certificate.title,
        recipient: certificate.recipientName,
        issuer: certificate.issuerName,
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        status: certificate.status,
        blockchain: {
          network: certificate.blockchainData.network,
          transactionId: certificate.blockchainData.transactionId,
          contractAddress: certificate.blockchainData.contractAddress,
          ipfsHash: certificate.blockchainData.ipfsHash
        }
      }
    };
  } catch (error) {
    console.error('Error verifying certificate:', error);
    return {
      verified: false,
      message: 'Error verifying certificate'
    };
  }
};

/**
 * Revoke certificate on blockchain
 * @param {String} certificateId - The certificate ID
 * @returns {Promise<Object>} - Updated certificate
 */
exports.revokeCertificate = async (certificateId) => {
  try {
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      throw new Error('Certificate not found');
    }
    
    // If not blockchain verified, just update status
    if (!certificate.blockchainVerified) {
      certificate.status = 'revoked';
      await certificate.save();
      return certificate;
    }
    
    // Connect to blockchain network
    const provider = new ethers.providers.JsonRpcProvider(config.blockchain.rpcUrl);
    const wallet = new ethers.Wallet(config.blockchain.privateKey, provider);
    
    // Connect to smart contract
    const contract = new ethers.Contract(
      config.blockchain.contractAddress,
      CERTIFICATE_NFT_ABI,
      wallet
    );
    
    // Revoke certificate NFT
    const tx = await contract.revokeCertificate(certificate.blockchainData.tokenId);
    
    // Wait for transaction to be mined
    await tx.wait();
    
    // Update certificate
    certificate.status = 'revoked';
    await certificate.save();
    
    return certificate;
  } catch (error) {
    console.error('Error revoking certificate:', error);
    throw error;
  }
};

/**
 * Batch register certificates on blockchain
 * @param {Array<String>} certificateIds - Array of certificate IDs
 * @returns {Promise<Object>} - Results of batch operation
 */
exports.batchRegisterCertificates = async (certificateIds) => {
  const results = {
    total: certificateIds.length,
    successful: 0,
    failed: 0,
    failures: []
  };
  
  for (const certificateId of certificateIds) {
    try {
      await exports.registerCertificateOnBlockchain(certificateId);
      results.successful++;
    } catch (error) {
      results.failed++;
      results.failures.push({
        certificateId,
        error: error.message
      });
    }
  }
  
  return results;
};
