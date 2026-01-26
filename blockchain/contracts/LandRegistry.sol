// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./ECHToken.sol";
import "./ECHORegistry.sol";

contract LandRegistry is AccessControl, ReentrancyGuard {
    bytes32 public constant CLAIMER_ROLE = keccak256("CLAIMER_ROLE");
    
    ECHToken public echToken;
    ECHORegistry public echoRegistry;
    
    // Claiming costs
    uint256 public constant CLAIM_COST = 500 * 10**18;
    uint256 public constant UPGRADE_COST = 1000 * 10**18;
    uint256 public constant MERGE_COST = 2000 * 10**18;
    uint256 public constant GOVERNANCE_STAKE = 10000 * 10**18;
    
    enum ParcelStatus { UNCLAIMED, CLAIMED, UPGRADED, MERGED }
    enum ParcelType { VACANT, RESIDENTIAL, COMMERCIAL, INDUSTRIAL, AGRICULTURAL }
    
    struct Parcel {
        string parcelId;
        string txid;
        int256 x;
        int256 y;
        uint256 size;
        address owner;
        ParcelStatus status;
        ParcelType parcelType;
        uint256 blockHeight;
        uint256 valueSatoshis;
        uint256 claimedAt;
        uint256 lastUpgradeAt;
        string buildingHash;
        uint256 buildingLevel;
    }
    
    struct Territory {
        string territoryId;
        string blockHash;
        uint256 blockHeight;
        int256 minX;
        int256 maxX;
        int256 minY;
        int256 maxY;
        address governor;
        uint256 governanceStake;
        uint256 totalParcels;
        uint256 claimedParcels;
        mapping(address => uint256) stakes;
    }
    
    mapping(string => Parcel) public parcels;
    mapping(string => Territory) public territories;
    mapping(address => string[]) public ownerParcels;
    mapping(string => string) public parcelTerritory;
    
    string[] public allParcelIds;
    string[] public allTerritoryIds;
    
    event ParcelRegistered(string indexed parcelId, string txid, int256 x, int256 y);
    event ParcelClaimed(string indexed parcelId, address indexed owner, uint256 cost);
    event ParcelUpgraded(string indexed parcelId, uint256 newLevel);
    event TerritoryCreated(string indexed territoryId, string blockHash, uint256 blockHeight);
    event GovernorElected(string indexed territoryId, address indexed governor);
    
    constructor(address _echToken, address _echoRegistry) {
        echToken = ECHToken(_echToken);
        echoRegistry = ECHORegistry(_echoRegistry);
        
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(CLAIMER_ROLE, msg.sender);
    }
    
    function registerParcel(
        string memory _parcelId,
        string memory _txid,
        int256 _x,
        int256 _y,
        uint256 _size,
        uint256 _blockHeight,
        uint256 _valueSatoshis,
        ParcelType _type
    ) external onlyRole(CLAIMER_ROLE) {
        require(bytes(parcels[_parcelId].parcelId).length == 0, "Parcel already registered");
        
        Parcel storage parcel = parcels[_parcelId];
        parcel.parcelId = _parcelId;
        parcel.txid = _txid;
        parcel.x = _x;
        parcel.y = _y;
        parcel.size = _size;
        parcel.status = ParcelStatus.UNCLAIMED;
        parcel.parcelType = _type;
        parcel.blockHeight = _blockHeight;
        parcel.valueSatoshis = _valueSatoshis;
        parcel.buildingLevel = 0;
        
        allParcelIds.push(_parcelId);
        
        emit ParcelRegistered(_parcelId, _txid, _x, _y);
    }
    
    function claimParcel(string memory _parcelId) external nonReentrant {
        Parcel storage parcel = parcels[_parcelId];
        
        require(bytes(parcel.parcelId).length > 0, "Parcel not registered");
        require(parcel.status == ParcelStatus.UNCLAIMED, "Parcel already claimed");
        require(echToken.balanceOf(msg.sender) >= CLAIM_COST, "Insufficient $ECH");
        
        echToken.burn(msg.sender, CLAIM_COST, "land_claim");
        
        parcel.owner = msg.sender;
        parcel.status = ParcelStatus.CLAIMED;
        parcel.claimedAt = block.timestamp;
        
        ownerParcels[msg.sender].push(_parcelId);
        
        bytes32[] memory proofs = new bytes32[](1);
        proofs[0] = keccak256(abi.encodePacked(_parcelId));
        
        // FIX: Use proper enum types
        echoRegistry.recordECHO(
            msg.sender,
            CLAIM_COST,
            ECHORegistry.ECHOType.TERRITORY_STAKE,  // Explicit enum
            _getRarityFromBlockHeight(parcel.blockHeight),  // Returns Rarity enum
            string(abi.encodePacked('{"action":"land_claim","parcel":"', _parcelId, '"}')),
            proofs
        );
        
        emit ParcelClaimed(_parcelId, msg.sender, CLAIM_COST);
    }
    
    function upgradeParcel(string memory _parcelId) external nonReentrant {
        Parcel storage parcel = parcels[_parcelId];
        
        require(parcel.owner == msg.sender, "Not owner");
        require(parcel.status == ParcelStatus.CLAIMED, "Cannot upgrade");
        require(parcel.buildingLevel < 5, "Max level reached");
        require(echToken.balanceOf(msg.sender) >= UPGRADE_COST, "Insufficient $ECH");
        
        echToken.burn(msg.sender, UPGRADE_COST, "parcel_upgrade");
        
        parcel.buildingLevel++;
        parcel.lastUpgradeAt = block.timestamp;
        
        if (parcel.buildingLevel == 5) {
            parcel.status = ParcelStatus.UPGRADED;
        }
        
        emit ParcelUpgraded(_parcelId, parcel.buildingLevel);
    }
    
    function setBuildingData(string memory _parcelId, string memory _ipfsHash) external {
        Parcel storage parcel = parcels[_parcelId];
        require(parcel.owner == msg.sender, "Not owner");
        parcel.buildingHash = _ipfsHash;
    }
    
    function registerTerritory(
        string memory _territoryId,
        string memory _blockHash,
        uint256 _blockHeight,
        int256 _minX,
        int256 _maxX,
        int256 _minY,
        int256 _maxY
    ) external onlyRole(CLAIMER_ROLE) {
        require(bytes(territories[_territoryId].territoryId).length == 0, "Territory exists");
        
        Territory storage territory = territories[_territoryId];
        territory.territoryId = _territoryId;
        territory.blockHash = _blockHash;
        territory.blockHeight = _blockHeight;
        territory.minX = _minX;
        territory.maxX = _maxX;
        territory.minY = _minY;
        territory.maxY = _maxY;
        
        allTerritoryIds.push(_territoryId);
        
        emit TerritoryCreated(_territoryId, _blockHash, _blockHeight);
    }
    
    function stakeForGovernance(string memory _territoryId) external nonReentrant {
        Territory storage territory = territories[_territoryId];
        require(bytes(territory.territoryId).length > 0, "Territory not found");
        require(echToken.balanceOf(msg.sender) >= GOVERNANCE_STAKE, "Insufficient $ECH");
        
        echToken.transferFrom(msg.sender, address(this), GOVERNANCE_STAKE);
        
        territory.stakes[msg.sender] += GOVERNANCE_STAKE;
        territory.governanceStake += GOVERNANCE_STAKE;
        
        if (territory.governor == address(0) || territory.stakes[msg.sender] > territory.stakes[territory.governor]) {
            territory.governor = msg.sender;
            emit GovernorElected(_territoryId, msg.sender);
        }
    }
    
    function getParcel(string memory _parcelId) external view returns (Parcel memory) {
        return parcels[_parcelId];
    }
    
    function getOwnerParcels(address _owner) external view returns (string[] memory) {
        return ownerParcels[_owner];
    }
    
    function getTotalParcels() external view returns (uint256) {
        return allParcelIds.length;
    }
    
    function getTotalTerritories() external view returns (uint256) {
        return allTerritoryIds.length;
    }
    
    // FIX: Return proper Rarity enum
    function _getRarityFromBlockHeight(uint256 blockHeight) internal pure returns (ECHORegistry.Rarity) {
        if (blockHeight < 100000) return ECHORegistry.Rarity.LEGENDARY;
        if (blockHeight < 500000) return ECHORegistry.Rarity.EPIC;
        if (blockHeight < 700000) return ECHORegistry.Rarity.RARE;
        return ECHORegistry.Rarity.UNCOMMON;
    }
}
