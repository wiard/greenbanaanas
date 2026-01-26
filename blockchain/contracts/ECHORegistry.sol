// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract ECHORegistry is AccessControl, ReentrancyGuard {
    bytes32 public constant RECORDER_ROLE = keccak256("RECORDER_ROLE");

    enum ECHOType {
        TERRITORY_STAKE,
        LAND_ACQUISITION,
        TERRITORY_UPGRADE,
        LEGENDARY_VICTORY,
        EPIC_VICTORY,
        COOPERATION,
        RIVALRY_FORMED,
        CHALLENGE_WON,
        CHALLENGE_LOST,
        MOD_CREATED,
        PRIVACY_SEEKER,
        ANONYMOUS_OPERATION,
        TRUST_BUILT,
        GOVERNANCE_VOTE,
        PROPOSAL_CREATED,
        ALLIANCE_FORMED,
        NEWBIE_HELPED
    }

    enum Rarity {
        COMMON,
        UNCOMMON,
        RARE,
        EPIC,
        LEGENDARY
    }

    struct ECHO {
        uint256 id;
        address player;
        uint256 echAmount;
        ECHOType echoType;
        Rarity rarity;
        uint256 blockHeight;
        string context;
        bytes32[] proofs;
        uint256 timestamp;
    }

    uint256 public nextEchoId;
    mapping(uint256 => ECHO) public echoes;
    mapping(address => uint256[]) public playerEchoes;
    mapping(address => uint256) public playerResonance;

    event ECHORecorded(
        uint256 indexed echoId,
        address indexed player,
        ECHOType echoType,
        uint256 echAmount,
        Rarity rarity
    );
    event ResonanceUpdated(address indexed player, uint256 newResonance);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(RECORDER_ROLE, msg.sender);
        nextEchoId = 1;
    }

    function recordECHO(
        address player,
        uint256 echAmount,
        ECHOType echoType,
        Rarity rarity,
        string memory context,
        bytes32[] memory proofs
    ) external onlyRole(RECORDER_ROLE) nonReentrant returns (uint256) {
        uint256 echoId = nextEchoId++;

        ECHO storage newEcho = echoes[echoId];
        newEcho.id = echoId;
        newEcho.player = player;
        newEcho.echAmount = echAmount;
        newEcho.echoType = echoType;
        newEcho.rarity = rarity;
        newEcho.blockHeight = block.number;
        newEcho.context = context;
        newEcho.timestamp = block.timestamp;
        
        for(uint i = 0; i < proofs.length; i++) {
            newEcho.proofs.push(proofs[i]);
        }

        playerEchoes[player].push(echoId);
        _updateResonance(player, echoId);

        emit ECHORecorded(echoId, player, echoType, echAmount, rarity);

        return echoId;
    }

    function _updateResonance(address player, uint256 echoId) internal {
        ECHO memory echo = echoes[echoId];
        
        uint256 qualityScore = _getQualityScore(echo.echoType);
        uint256 rarityMultiplier = _getRarityMultiplier(echo.rarity);
        uint256 ageBonus = (block.number - echo.blockHeight) / 1000;
        
        uint256 contribution = (qualityScore * rarityMultiplier * (100 + ageBonus)) / 100;
        uint256 newResonance = playerResonance[player] + contribution;
        
        if (newResonance > 100) {
            newResonance = 100;
        }
        
        playerResonance[player] = newResonance;
        emit ResonanceUpdated(player, newResonance);
    }

    function _getQualityScore(ECHOType echoType) internal pure returns (uint256) {
        if (echoType == ECHOType.LEGENDARY_VICTORY) return 10;
        if (echoType == ECHOType.GOVERNANCE_VOTE) return 8;
        if (echoType == ECHOType.COOPERATION) return 8;
        if (echoType == ECHOType.EPIC_VICTORY) return 7;
        if (echoType == ECHOType.NEWBIE_HELPED) return 7;
        if (echoType == ECHOType.TERRITORY_STAKE) return 5;
        if (echoType == ECHOType.MOD_CREATED) return 5;
        if (echoType == ECHOType.CHALLENGE_WON) return 6;
        return 3;
    }

    function _getRarityMultiplier(Rarity rarity) internal pure returns (uint256) {
        if (rarity == Rarity.LEGENDARY) return 5;
        if (rarity == Rarity.EPIC) return 3;
        if (rarity == Rarity.RARE) return 2;
        if (rarity == Rarity.UNCOMMON) return 15;
        return 10;
    }

    function getPlayerEchoes(address player) external view returns (uint256[] memory) {
        return playerEchoes[player];
    }

    function getECHO(uint256 echoId) external view returns (ECHO memory) {
        return echoes[echoId];
    }
}
