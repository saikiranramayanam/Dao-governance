const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DAO Governance Flow", function () {
  let token, timelock, governor, treasury;
  let owner;

  beforeEach(async () => {
    [owner] = await ethers.getSigners();

    /*//////////////////////////////////////////////////////////////
                          1. GOV TOKEN
    //////////////////////////////////////////////////////////////*/
    const GOVToken = await ethers.getContractFactory("GOVToken");
    token = await GOVToken.deploy(ethers.parseEther("1000000"));
    await token.waitForDeployment();

    // Delegate voting power
    await token.delegate(owner.address);

    /*//////////////////////////////////////////////////////////////
                          2. TIMELOCK
    //////////////////////////////////////////////////////////////*/
    const Timelock = await ethers.getContractFactory("DAOTimelock");
    timelock = await Timelock.deploy(
      60,            // minDelay (seconds)
      [],            // proposers
      [],            // executors
      owner.address  // admin
    );
    await timelock.waitForDeployment();

    /*//////////////////////////////////////////////////////////////
                          3. GOVERNOR
    //////////////////////////////////////////////////////////////*/
    const Governor = await ethers.getContractFactory("DAOGovernor");
    governor = await Governor.deploy(
      token.target,
      timelock.target
    );
    await governor.waitForDeployment();

    /*//////////////////////////////////////////////////////////////
                          4. ROLES
    //////////////////////////////////////////////////////////////*/
    await timelock.grantRole(
      await timelock.PROPOSER_ROLE(),
      governor.target
    );

    await timelock.grantRole(
      await timelock.EXECUTOR_ROLE(),
      ethers.ZeroAddress // anyone can execute
    );

    /*//////////////////////////////////////////////////////////////
                          5. TREASURY
            🔥 OWNER MUST BE TIMELOCK 🔥
    //////////////////////////////////////////////////////////////*/
    const Treasury = await ethers.getContractFactory("Treasury");
    treasury = await Treasury.deploy(timelock.target);
    await treasury.waitForDeployment();

    // Fund treasury
    await owner.sendTransaction({
      to: treasury.target,
      value: ethers.parseEther("1"),
    });
  });

  it("should execute full governance lifecycle", async () => {
    /*//////////////////////////////////////////////////////////////
                        PROPOSAL CREATION
    //////////////////////////////////////////////////////////////*/
    const encodedCall = treasury.interface.encodeFunctionData(
      "releaseFunds",
      [owner.address, ethers.parseEther("1")]
    );

    const proposeTx = await governor.propose(
      [treasury.target],
      [0],
      [encodedCall],
      "Release treasury funds"
    );

    const receipt = await proposeTx.wait();

    const event = receipt.logs.find(
      (log) => log.fragment && log.fragment.name === "ProposalCreated"
    );
    const proposalId = event.args.proposalId;

    /*//////////////////////////////////////////////////////////////
                          VOTING
    //////////////////////////////////////////////////////////////*/
    await ethers.provider.send("evm_mine"); // votingDelay
    await governor.castVote(proposalId, 1); // FOR

    // Advance blocks to end voting
    for (let i = 0; i < 45818; i++) {
      await ethers.provider.send("evm_mine");
    }

    /*//////////////////////////////////////////////////////////////
                          QUEUE
    //////////////////////////////////////////////////////////////*/
    const descHash = ethers.id("Release treasury funds");

    await governor.queue(
      [treasury.target],
      [0],
      [encodedCall],
      descHash
    );

    /*//////////////////////////////////////////////////////////////
                          EXECUTE
    //////////////////////////////////////////////////////////////*/
    await ethers.provider.send("evm_increaseTime", [61]);
    await ethers.provider.send("evm_mine");

    await governor.execute(
      [treasury.target],
      [0],
      [encodedCall],
      descHash
    );

    /*//////////////////////////////////////////////////////////////
                          ASSERT
    //////////////////////////////////////////////////////////////*/
    const balance = await ethers.provider.getBalance(treasury.target);
    expect(balance).to.equal(0n);
  });
});
