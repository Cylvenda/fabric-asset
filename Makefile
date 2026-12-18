
.DEFAULT_GOAL := help

SHELL := /bin/zsh
.SHELLFLAGS := -eu -o pipefail -c

# ==========================================
# HYPERLEDGER FABRIC CONFIGURATION
# ==========================================

FABRIC_VERSION ?= 2.5.16

ROOT_DIR := $(CURDIR)/fabric-samples
BIN_DIR := $(ROOT_DIR)/bin
TEST_NETWORK := $(ROOT_DIR)/test-network
GATEWAY_DIR := $(ROOT_DIR)/asset-transfer-basic/application-gateway-typescript
APP_DIR := $(CURDIR)/my-app

NETWORK_SCRIPT := ./network.sh

CHANNEL_NAME ?= mychannel

# ==========================================
# HELP
# ==========================================

.PHONY: help

help:
	@echo "  ========================================"
	@echo "  HYPERLEDGER FABRIC DEVELOPMENT COMMANDS"
	@echo "  ========================================"
	@echo ""
	@echo "  Installation:"
	@echo "    make check             Verify prerequisites and binaries"
	@echo "    make versions          Show Fabric binary versions"
	@echo ""
	@echo "  Network:"
	@echo "    make up                Start Fabric network"
	@echo "    make up-ca             Start network with Fabric CA"
	@echo "    make up-channel        Start network and create channel"
	@echo "    make down              Stop and clean network"
	@echo "    make restart           Restart network with channel"
	@echo "    make ps                List running containers"
	@echo ""
	@echo "  Channels:"
	@echo "    make channel           Create channel"
	@echo "    make channel-list      List channels "
	@echo "    make channel-info      Show channel info"
	@echo ""
	@echo "  Chaincode:"
	@echo "    make deploy            Deploy TypeScript chaincode"
	@echo ""
	@echo "  Maintenance:"
	@echo "    make logs              Follow Org1 peer logs"
	@echo "    make clean             Stop and clean network"
	@echo ""

# ==========================================
# INSTALLATION AND VERIFICATION
# ==========================================

.PHONY: check versions

check:
	@command -v docker >/dev/null
	@command -v git >/dev/null
	@docker compose version
	@docker info >/dev/null
	@test -x "$(BIN_DIR)/peer"
	@test -x "$(BIN_DIR)/orderer"
	@test -x "$(BIN_DIR)/configtxgen"
	@echo "All prerequisites and Fabric binaries are available."

versions:
	@$(BIN_DIR)/peer version
	@$(BIN_DIR)/orderer version
	@$(BIN_DIR)/configtxgen --version

# ==========================================
# NETWORK MANAGEMENT
# ==========================================

.PHONY: up up-ca up-channel down restart ps

up:
	cd "$(TEST_NETWORK)" && $(NETWORK_SCRIPT) up

up-ca:
	cd "$(TEST_NETWORK)" && $(NETWORK_SCRIPT) up -ca

up-channel:
	cd "$(TEST_NETWORK)" && $(NETWORK_SCRIPT) up createChannel -c $(CHANNEL_NAME)

down:
	cd "$(TEST_NETWORK)" && $(NETWORK_SCRIPT) down

restart: down up-channel

ps:
	docker ps -a

# ==========================================
# CHANNEL MANAGEMENT
# ==========================================

.PHONY: channel channel-list channel-info

channel:
	cd "$(TEST_NETWORK)" && $(NETWORK_SCRIPT) createChannel -c $(CHANNEL_NAME)



channel-list:
	cd "$(TEST_NETWORK)" && \
	bash -c 'export PATH="$${PWD}/../bin:$$PATH"; export FABRIC_CFG_PATH="$${PWD}/../config"; source ./scripts/envVar.sh && setGlobals 1 && peer channel list'

channel-info:
	cd "$(TEST_NETWORK)" && \
	bash -c 'export PATH="$${PWD}/../bin:$$PATH"; export FABRIC_CFG_PATH="$${PWD}/../config"; source ./scripts/envVar.sh && setGlobals 1 && peer channel getinfo -c "$(CHANNEL_NAME)"'


# ==========================================
# CHAINCODE MANAGEMENT
# ==========================================

.PHONY: deploy-basic deploy

deploy:
	cd "$(TEST_NETWORK)" && $(NETWORK_SCRIPT) deployCC \
		-ccn basic \
		-ccp ../asset-transfer-basic/chaincode-typescript \
		-ccl typescript \
		-c $(CHANNEL_NAME)

# ==========================================
# LOGS AND MAINTENANCE
# ==========================================


.PHONY: logs clean

logs:
	docker logs -f peer0.org1.example.com

clean: down


.PHONY: start-fabric-gateway

start-fabric-gateway:
	@echo "Starting Fabric Gateway..."
	@cd "$(GATEWAY_DIR)" && npm start

.PHONY: start-app

start-app:
	@echo "Starting My App Fontend  and Backend..."
	@cd "$(APP_DIR)/frontend" && npm start
	@cd "$(APP_DIR)/backend" && npm start

.PHONY: start-weft

start-weft:
	@echo "Starting Weft..."
	@cd "$(CURDIR)/fabric-weft" && pnpm dev all