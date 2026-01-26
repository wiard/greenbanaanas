// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "./ECHToken.sol";

contract BurnerPhoneRegistry is AccessControl {
    ECHToken public echToken;
    uint256 public constant MINT_COST = 500 * 10**18;
    
    struct BurnerPhone {
        string phoneId;
        address owner;
        uint256 mintedAt;
        bool active;
    }
    
    mapping(string => BurnerPhone) public phones;
    uint256 public totalPhonesMinted;
    uint256 public totalEchBurned;
    
    event PhoneMinted(string indexed phoneId, address indexed owner);
    
    constructor(address _echToken) {
        echToken = ECHToken(_echToken);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }
    
    function mintBurnerPhone(string memory _phoneId) external {
        require(bytes(phones[_phoneId].phoneId).length == 0, "Exists");
        
        // SIMPLE: Just burn from user
        echToken.burn(msg.sender, MINT_COST, "burner_phone");
        
        BurnerPhone storage p = phones[_phoneId];
        p.phoneId = _phoneId;
        p.owner = msg.sender;
        p.mintedAt = block.timestamp;
        p.active = true;
        
        totalPhonesMinted++;
        totalEchBurned += MINT_COST;
        
        emit PhoneMinted(_phoneId, msg.sender);
    }
    
    function getPhone(string memory _id) external view returns (BurnerPhone memory) {
        return phones[_id];
    }
    
    function getStats() external view returns (uint256, uint256) {
        return (totalPhonesMinted, totalEchBurned);
    }
}
