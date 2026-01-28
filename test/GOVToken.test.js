const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GOVToken", function () {
  let govToken;
  let owner, addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();

    const GOVToken = await ethers.getContractFactory("GOVToken");

    const initialSupply = ethers.parseEther("1000000");
    govToken = await GOVToken.deploy(initialSupply);
    await govToken.waitForDeployment();
  });

  it("Should mint the full supply to the deployer", async function () {
    const totalSupply = await govToken.totalSupply();
    const ownerBalance = await govToken.balanceOf(owner.address);

    expect(ownerBalance).to.equal(totalSupply);
  });

  it("Should allow self-delegation and reflect voting power", async function () {
    await govToken.delegate(owner.address);

    const votes = await govToken.getVotes(owner.address);
    expect(votes).to.equal(await govToken.balanceOf(owner.address));
  });

  it("Should correctly return past votes from a snapshot", async function () {
    await govToken.delegate(owner.address);

    await ethers.provider.send("evm_mine");
    const snapshotBlock = await ethers.provider.getBlockNumber();

    await govToken.transfer(addr1.address, ethers.parseEther("100"));

    const pastVotes = await govToken.getPastVotes(owner.address, snapshotBlock);
    expect(pastVotes).to.equal(await govToken.totalSupply());
  });
});
