# ChainSight - Blockchain-Enabled Intelligent Supply Chain OS

A smart decision support platform for Micro, Small, and Medium Enterprises (MSMEs) combining AI/ML forecasting, inventory optimization, logistics intelligence, and blockchain-enabled audit trails.

---

## 🌟 Key Features

1. **AI/ML Demand Forecasting**: Predicts future demand using historical sales and seasonal trends. Runs a 60/40 ensemble of **XGBoost** (feature-based regression) and **ARIMA** (trend extrapolation + moving average) models to generate predictions along with a $\pm 10\%$ confidence interval margin.
2. **Smart Inventory Optimization**: Computes optimal **Safety Stock (SS)**, **Reorder Points (ROP)**, and **Economic Order Quantity (EOQ)** dynamically. Monitors stock levels and automatically flags critical shortages or triggers reorder actions.
3. **Logistics & Dispatch Management**: Matches orders to transporters, registers trucks with real-time capacity/location tracking, handles carrier assignments, and monitors active jobs.
4. **On-Chain Audit Trail**: Anchored on an Ethereum/Hardhat blockchain ledger, logging critical lifecycle events (`Dispatch`, `Delivery`, `InventoryUpdate`, `DelayEvent`, `ReorderAction`) immutably using a custom `SupplyChain.sol` contract.
5. **QR/Barcode Product Passports**: Scan or search shipments using generated QR codes. Displays real-time provenance, recipient verification, on-chain timeline history, and authenticity confirmation.
6. **Machine Learning Bottleneck Analysis**: Scores stages of the supply chain (Procurement, Production, Inbound/Outbound Logistics, Warehousing, QC, Dispatch) to flag warnings or critical bottlenecks based on simulated delays and throughput metrics.
7. **Role-Based Workspaces**: Specialized dashboards tailor-made for:
   - **Suppliers**: Manage incoming orders, log dispatches, track supply inventory.
   - **Distributors**: Oversee inbound/outbound logistics, assign carrier fleets.
   - **Retailers**: Place orders, track deliveries, view stock levels.
   - **Transporters**: Register trucks, claim delivery jobs, stake/reputation systems.

---

## 🏗️ Project Architecture

```mermaid
graph TD
    A[React Dashboard UI] -->|REST API| B[Spring Boot API Server]
    B -->|JPA / PostgreSQL| C[(PostgreSQL Database)]
    B -->|Web3j / RPC| D[Hardhat Local Ethereum Node]
    B -->|Triggers Simulation| E[Python ML Engine]
    E -->|Ensemble Predictions| B
```

- **`frontend/`**: React + Vite SPA using modern UI/UX design (glassmorphism, clean dark accents) and Chart.js dashboards.
- **`backend-java/`**: Spring Boot API managing authentication, order workflows, inventory transactions, reputation tracking, and Web3j RPC integration.
- **`blockchain/`**: Hardhat development environment with Solidity smart contracts for event-logging audits.
- **`ml/`**: Mathematical optimization and predictive modeling scripts in Python (NumPy, Pandas).

---

## 🛠️ Prerequisites

Ensure you have the following installed on your system:
- **Node.js** (v18 or higher) & **npm**
- **Java Development Kit (JDK)** (v21 or higher)
- **Apache Maven** (v3.8 or higher)
- **Python** (v3.10 or higher) with `pip`
- **PostgreSQL** (v14 or higher)

---

## 🚀 Step-by-Step Installation & Setup

### 1. Database Configuration
1. Create a PostgreSQL database named `msme_supplychain`.
2. Configure credentials in `backend-java/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/msme_supplychain
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

### 2. Local Blockchain Node Setup
The application logs supply chain transactions on-chain. Set up Hardhat in a separate terminal:
```bash
# Navigate to the blockchain directory
cd blockchain

# Install Node dependencies
npm install

# Run the local Hardhat EVM node (runs on http://127.0.0.1:8545)
npx hardhat node
```
*In another terminal (still in `blockchain/`):*
```bash
# Deploy the Smart Contract to the local network
npx hardhat run scripts/deploy.js --network localhost
```
Make note of the deployed contract address and ensure it matches the `contractAddress` in `BlockchainService.java` (`0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`).

### 3. Run Java Spring Boot Backend
The API server acts as the central middleware.
```bash
cd backend-java
mvn clean install
mvn spring-boot:run
```
The server will start on port `4000` and automatically initialize database tables.

### 4. Run Machine Learning Scripts
Optionally, execute the ML pipelines to check simulations:
```bash
cd ml
# Set up virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install numpy pandas

# Execute individual modules
python demand_forecasting.py
python inventory_optimizer.py
python bottleneck_detector.py
```

### 5. Run React Frontend Dashboard
The user interface.
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

---

## 📖 Deep Dive: Core Modules & Logic

### 1. Demand Forecasting Ensemble
* **Location**: `ml/demand_forecasting.py`
* **Features**: Combines XGBoost-style feature-based linear regression (weighting historical trends, months, lags) and ARIMA-style moving average extrapolation.
* **Ensemble Weighting**:
  $$\text{Forecast} = 0.6 \times \text{XGBoost} + 0.4 \times \text{ARIMA}$$
* **Confidence Margins**: Calculates an upper and lower boundary of $\pm 10\%$ around the blend.

### 2. Inventory Optimization
* **Location**: `ml/inventory_optimizer.py`
* **Formulae**:
  * **Safety Stock**: $SS = Z \times \sigma_{\text{demand}} \times \sqrt{L}$ where $Z = 1.645$ (95% service level) and $L$ is lead time.
  * **Reorder Point**: $ROP = (d \times L) + SS$ where $d$ is daily demand.
  * **Economic Order Quantity**: $EOQ = \sqrt{\frac{2DS}{H}}$ where $D$ is annual demand, $S$ is setup/order cost, and $H$ is unit holding cost.

### 3. SupplyChain.sol Solidity Smart Contract
* **Location**: `blockchain/contracts/SupplyChain.sol`
* **Key Events Recorded**:
  * `Dispatch`: Logs dispatch timestamps, expected ETAs, origin, and destination.
  * `Delivery`: Confirms delivery, captures actual delivery timestamps.
  * `DelayEvent`: Logged by carrier with delayed hours and reason, shifting the expected ETA on-chain.
  * `InventoryUpdate`: Keeps a ledger of quantities, ROP thresholds, and safety stock.
  * `ReorderAction`: Triggered automatically if inventory dips below the reorder point.

### 4. Bottleneck Detection
* **Location**: `ml/bottleneck_detector.py`
* **Logic**: Evaluates Procurement, Inbound Logistics, Warehousing, Production, Quality Control, Dispatch, and Outbound Logistics.
* **Scoring Formula**:
  $$\text{Score} = (\text{DelayRate} \times 50) + ((100 - \text{Throughput}) \times 0.5)$$
  * $\text{Score} \ge 70$: **CRITICAL** (Red)
  * $\text{Score} \ge 40$: **WARNING** (Yellow)
  * $\text{Score} < 40$: **OK** (Green)

---

**ChainSight** - Empowering MSMEs with Data-Driven Supply Chain Management.