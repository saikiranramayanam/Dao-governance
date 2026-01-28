require("@nomicfoundation/hardhat-ethers");
require("@nomicfoundation/hardhat-chai-matchers");

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 1, // keeps Governor bytecode under limits
      },
    },
  },

  networks: {
    hardhat: {
      allowUnlimitedContractSize: true, // local + Docker only
    },
  },
};
