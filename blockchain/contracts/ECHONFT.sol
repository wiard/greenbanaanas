// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ECHONFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;
    
    // Mapping from tokenId to metadata
    mapping(uint256 => string) public echoNames;
    mapping(uint256 => uint256) public echoBirthBlock;
    
    event ECHOMinted(uint256 indexed tokenId, address indexed owner, string name);
    
    constructor() ERC721("Greenbanaanas ECHO", "ECHO") Ownable(msg.sender) {
        _nextTokenId = 1;
    }
    
    function mint(address to, string memory name, string memory tokenURI) 
        public 
        onlyOwner 
        returns (uint256) 
    {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        echoNames[tokenId] = name;
        echoBirthBlock[tokenId] = block.number;
        
        emit ECHOMinted(tokenId, to, name);
        
        return tokenId;
    }
    
    function getECHOInfo(uint256 tokenId) 
        external 
        view 
        returns (
            address owner,
            string memory name,
            uint256 birthBlock,
            string memory uri
        ) 
    {
        require(ownerOf(tokenId) != address(0), "Token does not exist");
        
        return (
            ownerOf(tokenId),
            echoNames[tokenId],
            echoBirthBlock[tokenId],
            tokenURI(tokenId)
        );
    }
    
    function totalSupply() external view returns (uint256) {
        return _nextTokenId - 1;
    }
    
    // Override required by Solidity
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
