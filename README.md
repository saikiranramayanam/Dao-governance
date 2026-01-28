# DAO Governance System  
**Hardhat + OpenZeppelin**

---

## 1. Project Overview

This project implements a complete on-chain DAO governance system using **Solidity**, **Hardhat**, and **OpenZeppelin Governance** modules.

It demonstrates:
- Token-weighted governance
- On-chain proposal creation
- Snapshot-based voting
- Quorum enforcement
- Timelocked execution
- Secure treasury fund management

The system follows industry best practices for **secure, auditable, and decentralized governance**.

---

## 2. Architecture Overview

This DAO follows a modular, production-grade architecture inspired by OpenZeppelin standards.

### Core Components

#### 1. **GOVToken (ERC20Votes)**
- Governance token with delegation support
- Uses checkpoint-based vote snapshots
- Voting power is determined by delegated balances

#### 2. **DAOGovernor**
- Core governance logic
- Handles proposal creation, voting, quorum, and lifecycle
- Integrates with TimelockController for secure execution
- Uses token-weighted voting

#### 3. **DAOTimelock**
- Enforces execution delay on successful proposals
- Prevents instant or malicious execution
- Governor is the only proposer
- Execution is permissionless after delay

#### 4. **Treasury**
- Holds ETH funds
- Funds can only be released via governance execution
- No direct external withdrawals

### Governance Flow

1. Token holders delegate voting power  
2. Proposal is created via Governor  
3. Voting occurs on-chain  
4. If quorum & majority are met, proposal is queued  
5. Timelock delay elapses  
6. Proposal is executed on-chain  

---

## 3. Smart Contracts

### GOVToken
- ERC20Votes-based governance token
- Supports delegation and vote snapshots
- Used for voting and quorum calculation

### DAOTimelock
- Enforces minimum execution delay
- Uses role-based access control
- Only governance-approved actions can execute

### DAOGovernor
- Manages proposal lifecycle
- Enforces voting delay, voting period, and quorum
- Integrates securely with Timelock

### Treasury
- Holds ETH funds
- Only callable through governance execution
- Protected from direct access

---

## 4. Governance Lifecycle

1. Token holders delegate voting power  
2. Proposal is created  
3. Voting period begins after delay  
4. Votes are cast and quorum is checked  
5. Proposal is queued in Timelock  
6. Delay passes  
7. Proposal is executed  
8. Treasury releases funds  

This entire lifecycle is tested end-to-end.

---

## 5. Setup & Installation

### Prerequisites
- Node.js v18+
- npm

### Install Dependencies
```bash
npm install
## 6. Running Tests
Run the complete test suite:

npx hardhat test
This executes:

Unit tests for each contract

Full DAO governance lifecycle test

## 7. Deployment Instructions
Local Deployment (Hardhat Network)
Start a local node:

npx hardhat node
Deploy contracts:

npx hardhat run scripts/deploy.js --network localhost
This deploys:

GOVToken

DAOTimelock

DAOGovernor

Treasury

All required roles are configured automatically.

Testnet Deployment (Optional)
Create environment file:

cp .env.example .env
Add your private key and RPC URL

Deploy to a testnet (e.g. Sepolia):

npx hardhat run scripts/deploy.js --network sepolia
⚠️ Never commit private keys to GitHub.

## 8. Security Considerations
Security is a primary design focus.

Timelock Protection
All proposals must pass through Timelock

Mandatory execution delay

Prevents instant governance attacks

Role-Based Access Control
Governor is the only proposer

Execution is permissionless but delayed

No EOA can bypass governance

Treasury Safety
No direct withdrawals

Only governance-approved calls

Controlled via Timelock

Voting Security
Snapshot-based voting prevents flash-loan attacks

Historical checkpoints ensure vote integrity

Delegation ensures accurate weighting

## 9. Testing & Verification
All tests pass successfully.

Test Suites
GOVToken

DAOTimelock

Treasury

Full DAO Governance Flow

Test Output (Excerpt)
DAO Governance Flow
✓ should execute full governance lifecycle

DAOTimelock
✓ minimum delay enforced
✓ scheduling & execution validated

GOVToken
✓ delegation and vote snapshots

Treasury
✓ owner-only access
✓ insufficient balance protection

12 passing
## 10. Project Structure
contracts/
 ├── GOVToken.sol
 ├── DAOTimelock.sol
 ├── DAOGovernor.sol
 └── Treasury.sol

test/
 ├── GOVToken.test.js
 ├── DAOTimelock.test.js
 ├── DAOGovernor.flow.test.js
 └── Treasury.test.js

scripts/
 └── deploy.js

hardhat.config.js
docker-compose.yml
Dockerfile
.env.example
TEST_REPORT.md
## 11. Docker Support
This project includes full Docker support.

Run Everything with One Command
docker-compose up --build
This will:

Install dependencies

Compile contracts

Run tests in a containerized environment

## 12. Conclusion
This project demonstrates a secure, production-ready DAO governance system using best-practice tooling and patterns.

All core requirements — governance, voting, quorum, timelock execution, treasury control, testing, and Dockerization — are fully implemented and verified.