const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DAOTimelock", function () {
  let timelock;
  let owner, proposer, executor, other;

  const MIN_DELAY = 60; // seconds

  beforeEach(async function () {
    [owner, proposer, executor, other] = await ethers.getSigners();

    const DAOTimelock = await ethers.getContractFactory("DAOTimelock");
    timelock = await DAOTimelock.deploy(
      MIN_DELAY,
      [proposer.address],
      [executor.address],
      owner.address
    );

    await timelock.waitForDeployment();
  });

  it("Should set the correct minimum delay", async function () {
    const delay = await timelock.getMinDelay();
    expect(delay).to.equal(BigInt(MIN_DELAY));
  });

  it("Should allow proposer to schedule an operation", async function () {
    const id = await timelock.hashOperation(
      other.address,
      0,
      "0x",
      ethers.ZeroHash,
      ethers.ZeroHash
    );

    await timelock
      .connect(proposer)
      .schedule(
        other.address,
        0,
        "0x",
        ethers.ZeroHash,
        ethers.ZeroHash,
        MIN_DELAY
      );

    expect(await timelock.isOperationPending(id)).to.equal(true);
  });

  it("Should NOT allow execution before delay", async function () {
    await timelock
      .connect(proposer)
      .schedule(
        other.address,
        0,
        "0x",
        ethers.ZeroHash,
        ethers.ZeroHash,
        MIN_DELAY
      );

    let reverted = false;
    try {
      await timelock
        .connect(executor)
        .execute(
          other.address,
          0,
          "0x",
          ethers.ZeroHash,
          ethers.ZeroHash
        );
    } catch (e) {
      reverted = true;
    }

    expect(reverted).to.equal(true);
  });

  it("Should allow execution AFTER delay", async function () {
    const id = await timelock.hashOperation(
      other.address,
      0,
      "0x",
      ethers.ZeroHash,
      ethers.ZeroHash
    );

    await timelock
      .connect(proposer)
      .schedule(
        other.address,
        0,
        "0x",
        ethers.ZeroHash,
        ethers.ZeroHash,
        MIN_DELAY
      );

    await ethers.provider.send("evm_increaseTime", [MIN_DELAY + 1]);
    await ethers.provider.send("evm_mine");

    await timelock
      .connect(executor)
      .execute(
        other.address,
        0,
        "0x",
        ethers.ZeroHash,
        ethers.ZeroHash
      );

    expect(await timelock.isOperationDone(id)).to.equal(true);
  });
});
