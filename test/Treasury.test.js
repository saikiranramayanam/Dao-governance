const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Treasury", function () {
  let treasury, owner, attacker;

  beforeEach(async () => {
    [owner, attacker] = await ethers.getSigners();

    // Deploy Treasury with owner as timelock placeholder
    const Treasury = await ethers.getContractFactory("Treasury");
    treasury = await Treasury.deploy(owner.address);
    await treasury.waitForDeployment();

    // Fund treasury
    await owner.sendTransaction({
      to: treasury.target,
      value: ethers.parseEther("1"),
    });
  });

  it("should set owner correctly", async () => {
    expect(await treasury.owner()).to.equal(owner.address);
  });

  it("should allow owner to release funds", async () => {
    const balanceBefore = await ethers.provider.getBalance(attacker.address);

    const tx = await treasury.releaseFunds(
      attacker.address,
      ethers.parseEther("0.5")
    );
    await tx.wait();

    const balanceAfter = await ethers.provider.getBalance(attacker.address);
    expect(balanceAfter).to.be.gt(balanceBefore);
  });

  it("should NOT allow non-owner to release funds", async () => {
  try {
    await treasury
      .connect(attacker)
      .releaseFunds(attacker.address, ethers.parseEther("0.1"));
    expect.fail("Expected revert");
  } catch (error) {
    expect(error.message).to.include("caller is not the owner");
  }
});


  it("should revert if insufficient balance", async () => {
    await expect(
      treasury.releaseFunds(
        attacker.address,
        ethers.parseEther("10")
      )
    ).to.be.revertedWith("Insufficient balance");
  });
});
