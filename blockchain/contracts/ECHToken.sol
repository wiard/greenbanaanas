// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract ECHToken is ERC20, AccessControl, Pausable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    uint256 public constant MAX_SUPPLY = 100_000_000 * 10**18;
    uint256 public constant YEAR_1_DAILY = 110_000 * 10**18;
    uint256 public constant YEAR_2_DAILY = 80_000 * 10**18;
    uint256 public constant YEAR_3_DAILY = 50_000 * 10**18;

    uint256 public immutable deploymentTime;
    uint256 public constant SECONDS_PER_DAY = 86400;
    uint256 public constant DAYS_PER_YEAR = 365;

    uint256 public totalEmitted;
    uint256 public lastEmissionDay;
    uint256 public totalBurned;

    event TokensEmitted(address indexed to, uint256 amount, uint256 dayNumber);
    event TokensBurned(address indexed from, uint256 amount, string reason);

    constructor() ERC20("Greenbanaanas ECHO", "ECH") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(BURNER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
        deploymentTime = block.timestamp;
        lastEmissionDay = 0;
    }

    function getCurrentDay() public view returns (uint256) {
        return (block.timestamp - deploymentTime) / SECONDS_PER_DAY;
    }

    function getDailyEmission(uint256 dayNumber) public pure returns (uint256) {
        if (dayNumber < DAYS_PER_YEAR) {
            return YEAR_1_DAILY;
        } else if (dayNumber < DAYS_PER_YEAR * 2) {
            return YEAR_2_DAILY;
        } else {
            return YEAR_3_DAILY;
        }
    }

    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused {
        require(totalSupply() + amount <= MAX_SUPPLY, "ECH: Max supply exceeded");
        totalEmitted += amount;
        _mint(to, amount);
        emit TokensEmitted(to, amount, getCurrentDay());
    }

    function burn(address from, uint256 amount, string memory reason) 
        external 
        onlyRole(BURNER_ROLE) 
        whenNotPaused 
    {
        require(balanceOf(from) >= amount, "ECH: Insufficient balance");
        totalBurned += amount;
        _burn(from, amount);
        emit TokensBurned(from, amount, reason);
    }

    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }
}
