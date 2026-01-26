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
    
    uint256 public constant CLAIM_COST = 500 * 10**18;
    uint256 public constant UPGRADE_COST = 1000 * 10**18;
    
    enum ParcelStatus { UNCLAIMED, CLAIMED, UPGRADED }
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
        uint256 buildingLevel;
    }
    
    mapping(string => Parcel) public parcels;
    mapping(address => string[]) public ownerParcels;
    string[] public allParcelIds;
    
    event ParcelRegistered(string indexed parcelId);
    event ParcelClaimed(string indexed parcelId, address indexed owner);
    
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
        require(bytes(parcels[_parcelId].parcelId).length == 0, "Exists");
        
        Parcel storage p = parcels[_parcelId];
        p.parcelId = _parcelId;
        p.txid = _txid;
        p.x = _x;
        p.y = _y;
        p.size = _size;
        p.status = ParcelStatus.UNCLAIMED;
        p.parcelType = _type;
        p.blockHeight = _blockHeight;
        p.valueSatoshis = _valueSatoshis;
        
        allParcelIds.push(_parcelId);
        emit ParcelRegistered(_parcelId);
    }
    
    function claimParcel(string memory _parcelId) external nonReentrant {
        Parcel storage p = parcels[_parcelId];
        require(bytes(p.parcelId).length > 0, "Not found");
        require(p.status == ParcelStatus.UNCLAIMED, "Claimed");
        
        // SIMPLE: Just burn directly from user (they approved us)
        echToken.burn(msg.sender, CLAIM_COST, "land_claim");
        
        p.owner = msg.sender;
        p.status = ParcelStatus.CLAIMED;
        p.claimedAt = block.timestamp;
        ownerParcels[msg.sender].push(_parcelId);
        
        emit ParcelClaimed(_parcelId, msg.sender);
    }
    
    function getParcel(string memory _id) external view returns (Parcel memory) {
        return parcels[_id];
    }
    
    function getTotalParcels() external view returns (uint256) {
        return allParcelIds.length;
    }
}
