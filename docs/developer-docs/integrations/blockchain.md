# Blockchain-Verified Certificates

This document details the implementation of blockchain-verified certificates in CourseFunnels, providing tamper-proof verification of course completion and credentials.

## Overview

The blockchain certificate system uses distributed ledger technology to create immutable records of student achievements. This ensures certificates cannot be forged and can be independently verified by third parties without requiring access to CourseFunnels' database.

As of Phase 9.5, blockchain-verified certificates are fully integrated with the [Certificate Marketplace](../marketplace/certificate-marketplace.md), allowing students to list their verified certificates for sale or transfer.

## Technical Implementation

### Certificate Model

```javascript
const certificateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  certificateHash: {
    type: String,
    required: true,
    unique: true
  },
  blockchainData: {
    network: {
      type: String,
      enum: ['ethereum', 'polygon', 'solana', 'binance'],
      default: 'polygon'
    },
    transactionId: String,
    blockNumber: Number,
    contractAddress: String,
    tokenId: String,
    ipfsHash: String
  },
  metadata: {
    name: String,
    description: String,
    image: String,
    attributes: [{
      trait_type: String,
      value: String
    }]
  },
  revoked: {
    type: Boolean,
    default: false
  },
  revokedReason: String,
  revokedDate: Date
});
```

### Blockchain Verification Service

The verification service handles the interaction with blockchain networks:

```javascript
class BlockchainVerificationService {
  constructor(network = 'polygon') {
    this.network = network;
    this.provider = this._getProvider(network);
    this.contract = this._getContract();
  }

  async registerCertificate(certificate) {
    // Generate metadata for the certificate
    const metadata = this._generateMetadata(certificate);
    
    // Store metadata on IPFS
    const ipfsHash = await this._storeOnIPFS(metadata);
    
    // Mint NFT certificate on blockchain
    const tx = await this.contract.mintCertificate(
      certificate.userId,
      ipfsHash,
      certificate.certificateHash
    );
    
    // Wait for transaction confirmation
    const receipt = await tx.wait();
    
    // Return blockchain data
    return {
      network: this.network,
      transactionId: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      contractAddress: this.contract.address,
      tokenId: receipt.events[0].args.tokenId.toString(),
      ipfsHash
    };
  }

  async verifyCertificate(certificateHash) {
    // Query blockchain for certificate
    const result = await this.contract.verifyCertificate(certificateHash);
    
    // Return verification result
    return {
      isValid: result.isValid,
      issueDate: new Date(result.issueDate * 1000),
      ipfsHash: result.ipfsHash,
      metadata: await this._getIPFSMetadata(result.ipfsHash)
    };
  }

  async revokeCertificate(certificateHash, reason) {
    // Revoke certificate on blockchain
    const tx = await this.contract.revokeCertificate(certificateHash);
    const receipt = await tx.wait();
    
    return {
      transactionId: receipt.transactionHash,
      blockNumber: receipt.blockNumber
    };
  }

  // Private helper methods
  _getProvider(network) {
    // Return appropriate provider based on network
  }
  
  _getContract() {
    // Return contract instance
  }
  
  _generateMetadata(certificate) {
    // Generate metadata for IPFS
  }
  
  _storeOnIPFS(metadata) {
    // Store metadata on IPFS and return hash
  }
  
  _getIPFSMetadata(ipfsHash) {
    // Retrieve metadata from IPFS
  }
}
```

## IPFS Metadata Storage

Certificate metadata is stored on IPFS (InterPlanetary File System) to ensure decentralized and permanent storage:

1. **Metadata Structure**:
   ```json
   {
     "name": "Advanced Web Development Certificate",
     "description": "This certifies that John Doe has successfully completed the Advanced Web Development course",
     "image": "ipfs://Qm...",
     "attributes": [
       {
         "trait_type": "Course",
         "value": "Advanced Web Development"
       },
       {
         "trait_type": "Completion Date",
         "value": "2025-06-15"
       },
       {
         "trait_type": "Grade",
         "value": "A"
       },
       {
         "trait_type": "Instructor",
         "value": "Dr. Jane Smith"
       }
     ]
   }
   ```

2. **IPFS Integration**:
   - Uses NFT.Storage or Pinata for pinning files to IPFS
   - Content addressing ensures data integrity
   - Gateway integration for easy access to metadata

## NFT Certificate Registration

Certificates are registered as NFTs (Non-Fungible Tokens) on the blockchain:

1. **Smart Contract**:
   ```solidity
   // SPDX-License-Identifier: MIT
   pragma solidity ^0.8.0;

   import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
   import "@openzeppelin/contracts/access/Ownable.sol";

   contract CourseFunnelsCertificates is ERC721URIStorage, Ownable {
       mapping(string => uint256) private certificateHashToTokenId;
       mapping(string => bool) private revokedCertificates;
       mapping(uint256 => string) private tokenIdToCertificateHash;
       mapping(string => uint256) private certificateIssueDates;

       event CertificateIssued(string certificateHash, uint256 tokenId);
       event CertificateRevoked(string certificateHash, uint256 tokenId);

       constructor() ERC721("CourseFunnels Certificate", "CFC") {}

       function mintCertificate(
           address recipient,
           string memory tokenURI,
           string memory certificateHash
       ) public onlyOwner returns (uint256) {
           require(certificateHashToTokenId[certificateHash] == 0, "Certificate already exists");
           
           uint256 newTokenId = totalSupply() + 1;
           _mint(recipient, newTokenId);
           _setTokenURI(newTokenId, tokenURI);
           
           certificateHashToTokenId[certificateHash] = newTokenId;
           tokenIdToCertificateHash[newTokenId] = certificateHash;
           certificateIssueDates[certificateHash] = block.timestamp;
           
           emit CertificateIssued(certificateHash, newTokenId);
           
           return newTokenId;
       }

       function revokeCertificate(string memory certificateHash) public onlyOwner {
           uint256 tokenId = certificateHashToTokenId[certificateHash];
           require(tokenId != 0, "Certificate does not exist");
           require(!revokedCertificates[certificateHash], "Certificate already revoked");
           
           revokedCertificates[certificateHash] = true;
           
           emit CertificateRevoked(certificateHash, tokenId);
       }

       function verifyCertificate(string memory certificateHash) public view returns (
           bool isValid,
           uint256 issueDate,
           string memory ipfsHash
       ) {
           uint256 tokenId = certificateHashToTokenId[certificateHash];
           bool exists = tokenId != 0;
           bool revoked = revokedCertificates[certificateHash];
           
           return (
               exists && !revoked,
               certificateIssueDates[certificateHash],
               tokenURI(tokenId)
           );
       }
   }
   ```

2. **Networks Supported**:
   - Polygon (default) - Low gas fees, high throughput
   - Ethereum - High security, wide adoption
   - Binance Smart Chain - Alternative with low fees
   - Solana - High performance option

## Certificate Verification Process

### Public Verification Portal

A public-facing verification portal allows anyone to verify certificate authenticity:

1. **Verification Flow**:
   - Enter certificate ID or scan QR code
   - System retrieves blockchain data
   - Verification status displayed with certificate details
   - Option to view full certificate metadata

2. **Implementation**:
   ```jsx
   import React, { useState } from 'react';
   import { verifyBlockchainCertificate } from '../api/certificate';

   const CertificateVerifier = () => {
     const [certificateId, setCertificateId] = useState('');
     const [verificationResult, setVerificationResult] = useState(null);
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState(null);

     const handleVerify = async () => {
       setLoading(true);
       setError(null);
       
       try {
         const result = await verifyBlockchainCertificate(certificateId);
         setVerificationResult(result);
       } catch (err) {
         setError('Certificate verification failed. Please check the ID and try again.');
       } finally {
         setLoading(false);
       }
     };

     return (
       <div className="certificate-verifier">
         <h2>Verify Certificate Authenticity</h2>
         
         <div className="verification-input">
           <input
             type="text"
             value={certificateId}
             onChange={(e) => setCertificateId(e.target.value)}
             placeholder="Enter Certificate ID"
           />
           <button 
             onClick={handleVerify}
             disabled={loading || !certificateId}
           >
             {loading ? 'Verifying...' : 'Verify'}
           </button>
         </div>
         
         {error && <div className="error-message">{error}</div>}
         
         {verificationResult && (
           <div className={`verification-result ${verificationResult.isValid ? 'valid' : 'invalid'}`}>
             <div className="status-badge">
               {verificationResult.isValid ? 'Valid Certificate' : 'Invalid Certificate'}
             </div>
             
             {verificationResult.isValid && (
               <div className="certificate-details">
                 <h3>{verificationResult.metadata.name}</h3>
                 <p>{verificationResult.metadata.description}</p>
                 
                 <div className="certificate-attributes">
                   {verificationResult.metadata.attributes.map((attr, index) => (
                     <div key={index} className="attribute">
                       <span className="label">{attr.trait_type}:</span>
                       <span className="value">{attr.value}</span>
                     </div>
                   ))}
                 </div>
                 
                 <div className="blockchain-details">
                   <h4>Blockchain Verification</h4>
                   <p>Network: {verificationResult.network}</p>
                   <p>Issue Date: {new Date(verificationResult.issueDate).toLocaleString()}</p>
                   <a 
                     href={`https://polygonscan.com/tx/${verificationResult.transactionId}`}
                     target="_blank"
                     rel="noopener noreferrer"
                   >
                     View on Blockchain Explorer
                   </a>
                 </div>
               </div>
             )}
           </div>
         )}
       </div>
     );
   };

   export default CertificateVerifier;
   ```

## Certificate Management Interface

### Admin Interface

Course administrators can manage certificates through a dedicated interface:

1. **Features**:
   - Issue certificates to students
   - Revoke certificates with reason
   - View certificate status and blockchain data
   - Batch certificate operations

2. **Implementation**:
   - Certificate management dashboard
   - Certificate template designer
   - Blockchain transaction monitoring
   - Gas fee estimation and management

## API Endpoints

```
# Certificate Management
POST /api/certificates - Issue new certificate
GET /api/certificates - List certificates
GET /api/certificates/:id - Get certificate details
DELETE /api/certificates/:id - Revoke certificate

# Verification
GET /api/verify/:certificateHash - Verify certificate
```

## Security Considerations

1. **Private Key Management**:
   - Secure storage of blockchain wallet private keys
   - Hardware security module (HSM) integration for enterprise customers
   - Key rotation policies

2. **Certificate Hashing**:
   - Secure hash generation using SHA-256
   - Includes user ID, course ID, completion date, and random salt
   - Prevents certificate forgery

3. **Access Control**:
   - Role-based permissions for certificate issuance
   - Audit logging for all certificate operations
   - Multi-signature requirements for enterprise customers

## Future Enhancements

1. **Cross-Chain Verification**: Support for verification across multiple blockchain networks
2. **Decentralized Identity Integration**: Connect certificates to DIDs (Decentralized Identifiers)
3. **Credential Ecosystems**: Integration with Verifiable Credentials standards
4. **Badge Systems**: Extend to support micro-credentials and skill badges
