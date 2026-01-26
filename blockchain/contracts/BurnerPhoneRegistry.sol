// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./ECHToken.sol";
import "./ECHORegistry.sol";

contract BurnerPhoneRegistry is AccessControl, ReentrancyGuard {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    ECHToken public echToken;
    ECHORegistry public echoRegistry;
    
    uint256 public constant MINT_COST = 500 * 10**18;  // 500 $ECH
    uint256 public constant PHONE_LIFETIME = 30 days;
    
    struct BurnerPhone {
        string phoneId;
        address owner;
        uint256 mintedAt;
        uint256 expiresAt;
        bool active;
        uint256 messagesCount;
        uint256 transactionsCount;
        string metadataHash;  // IPFS
    }
    
    mapping(string => BurnerPhone) public phones;
    mapping(address => string[]) public ownerPhones;
    
    uint256 public totalPhonesMinted;
    uint256 public totalEchBurned;
    
    event PhoneMinted(string indexed phoneId, address indexed owner, uint256 expiresAt);
    event PhoneUsed(string indexed phoneId, string action);
    event PhoneExpired(string indexed phoneId);
    event PhoneSelfDestructed(string indexed phoneId);
    
    constructor(address _echToken, address _echoRegistry) {
        echToken = ECHToken(_echToken);
        echoRegistry = ECHORegistry(_echoRegistry);
        
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
    }
    
    function mintBurnerPhone(string memory _phoneId) external nonReentrant {
        require(bytes(phones[_phoneId].phoneId).length == 0, "Phone ID exists");
        require(echToken.balanceOf(msg.sender) >= MINT_COST, "Insufficient $ECH");
        
        // Burn $ECH
        echToken.burn(msg.sender, MINT_COST, "burner_phone_mint");
        
        // Mint phone
        uint256 expiresAt = block.timestamp + PHONE_LIFETIME;
        
        BurnerPhone storage phone = phones[_phoneId];
        phone.phoneId = _phoneId;
        phone.owner = msg.sender;
        phone.mintedAt = block.timestamp;
        phone.expiresAt = expiresAt;
        phone.active = true;
        
        ownerPhones[msg.sender].push(_phoneId);
        
        totalPhonesMinted++;
        totalEchBurned += MINT_COST;
        
        // Record ECHO
        bytes32[] memory proofs = new bytes32[](1);
        proofs[0] = keccak256(abi.encodePacked(_phoneId));
        
        echoRegistry.recordECHO(
            msg.sender,
            MINT_COST,
            ECHORegistry.ECHOType.PRIVACY_SEEKER,
            ECHORegistry.Rarity.RARE,
            string(abi.encodePacked('{"action":"burner_phone_mint","phone":"', _phoneId, '"}')),
            proofs
        );
        
        emit PhoneMinted(_phoneId, msg.sender, expiresAt);
    }
    
    function usePhone(string memory _phoneId, string memory _action) external {
        BurnerPhone storage phone = phones[_phoneId];
        
        require(phone.owner == msg.sender, "Not owner");
        require(phone.active, "Phone inactive");
        require(block.timestamp < phone.expiresAt, "Phone expired");
        
        if (keccak256(bytes(_action)) == keccak256(bytes("message"))) {
            phone.messagesCount++;
        } else if (keccak256(bytes(_action)) == keccak256(bytes("transaction"))) {
            phone.transactionsCount++;
        }
        
        emit PhoneUsed(_phoneId, _action);
    }
    
    function selfDestruct(string memory _phoneId) external {
        BurnerPhone storage phone = phones[_phoneId];
        
        require(phone.owner == msg.sender, "Not owner");
        require(phone.active, "Phone already inactive");
        
        phone.active = false;
        
        emit PhoneSelfDestructed(_phoneId);
    }
    
    function expirePhone(string memory _phoneId) external onlyRole(OPERATOR_ROLE) {
        BurnerPhone storage phone = phones[_phoneId];
        
        require(block.timestamp >= phone.expiresAt, "Not expired yet");
        require(phone.active, "Already inactive");
        
        phone.active = false;
        
        emit PhoneExpired(_phoneId);
    }
    
    function getPhone(string memory _phoneId) external view returns (BurnerPhone memory) {
        return phones[_phoneId];
    }
    
    function getOwnerPhones(address _owner) external view returns (string[] memory) {
        return ownerPhones[_owner];
    }
    
    function isPhoneActive(string memory _phoneId) external view returns (bool) {
        BurnerPhone memory phone = phones[_phoneId];
        return phone.active && block.timestamp < phone.expiresAt;
    }
    
    function getStats() external view returns (uint256 totalMinted, uint256 totalBurned) {
        return (totalPhonesMinted, totalEchBurned);
    }
}
