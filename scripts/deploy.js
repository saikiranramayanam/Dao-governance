const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with:", deployer.address);
  console.log("Balance:", (await deployer.getBalance()).toString());

  /*//////////////////////////////////////////////////////////////
                          GOV TOKEN
  //////////////////////////////////////////////////////////////*/
  const GOVToken = await ethers.getContractFactory("GOVToken");
  const token = await GOVToken.deploy(
    ethers.parseEther("1000000") // 1M GOV
  );
  await token.waitForDeployment();

  console.log("GOVToken deployed to:", token.target);

  // Self-delegate votes
  await token.delegate(deployer.address);

  /*//////////////////////////////////////////////////////////////
                          TIMELOCK
  //////////////////////////////////////////////////////////////*/
  const DAOTimelock = await ethers.getContractFactory("DAOTimelock");
  const timelock = await DAOTimelock.deploy(
    60,                // minDelay (seconds)
    [],                // proposers
    [],                // executors
    deployer.address   // admin
  );
  await timelock.waitForDeployment();

  console.log("Timelock deployed to:", timelock.target);

  /*//////////////////////////////////////////////////////////////
                          GOVERNOR
  //////////////////////////////////////////////////////////////*/
  const DAOGovernor = await ethers.getContractFactory("DAOGovernor");
  const governor = await DAOGovernor.deploy(
    token.target,
    timelock.target
  );
  await governor.waitForDeployment();

  console.log("Governor deployed to:", governor.target);

  /*//////////////////////////////////////////////////////////////
                          ROLES
  //////////////////////////////////////////////////////////////*/
  const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
  const EXECUTOR_ROLE = await timelock.EXECUTOR_ROLE();

  await timelock.grantRole(PROPOSER_ROLE, governor.target);
  await timelock.grantRole(EXECUTOR_ROLE, ethers.ZeroAddress);

  console.log("Roles granted");

  /*//////////////////////////////////////////////////////////////
                          TREASURY
  //////////////////////////////////////////////////////////////*/
  const Treasury = await ethers.getContractFactory("Treasury");
  const treasury = await Treasury.deploy(governor.target);
  await treasury.waitForDeployment();

  console.log("Treasury deployed to:", treasury.target);

  console.log("\n🎉 DAO GOVERNANCE DEPLOYED SUCCESSFULLY");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
