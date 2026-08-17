#!/bin/bash
# ==============================================================================
# AI Palmistry & Tarot Intelligence Platform
# Production Deployment Script for AWS/Azure Ubuntu Virtual Machines
# ==============================================================================

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting deployment process for Palmistry & Tarot Platform...${NC}"

# 1. System Update & Dependencies
echo -e "\n${YELLOW}[1/5] Updating system packages and installing dependencies...${NC}"
sudo apt-get update
sudo apt-get upgrade -y
sudo apt-get install -y ca-certificates curl gnupg git unzip

# 2. Install Docker & Docker Compose
if ! command -v docker &> /dev/null; then
    echo -e "\n${YELLOW}[2/5] Installing Docker...${NC}"
    sudo install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    sudo chmod a+r /etc/apt/keyrings/docker.gpg
    
    echo \
      "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
      sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
      
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    
    # Add current user to docker group
    sudo usermod -aG docker $USER
    echo -e "${GREEN}Docker installed successfully.${NC}"
else
    echo -e "\n${GREEN}[2/5] Docker is already installed. Skipping...${NC}"
fi

# 3. Setup Project Directory
echo -e "\n${YELLOW}[3/5] Setting up project environment...${NC}"
PROJECT_DIR="$HOME/infosys-proj"

if [ ! -d "$PROJECT_DIR" ]; then
    echo "Creating project directory..."
    mkdir -p $PROJECT_DIR
    echo -e "${YELLOW}Please upload your project files to $PROJECT_DIR or run 'git clone <repo-url> $PROJECT_DIR'${NC}"
    # Wait for user if running interactively
    read -p "Press Enter to continue once the files are uploaded to $PROJECT_DIR..."
fi

cd $PROJECT_DIR

# 4. Environment Variables
echo -e "\n${YELLOW}[4/5] Configuring environment variables...${NC}"
if [ ! -f .env ]; then
    if [ -f prod.env.example ]; then
        cp prod.env.example .env
        echo -e "${RED}Created .env from template. PLEASE UPDATE the .env file with your actual GEMINI_API_KEY and secure passwords before continuing.${NC}"
        read -p "Press Enter to continue once you have edited the .env file..."
    else
        echo -e "${RED}No .env or prod.env.example found! Please create a .env file.${NC}"
        exit 1
    fi
fi

# 5. Build and Deploy
echo -e "\n${YELLOW}[5/5] Building and starting Docker containers...${NC}"
sudo docker compose -f docker-compose.prod.yml up --build -d

echo -e "\n${GREEN}==============================================================================${NC}"
echo -e "${GREEN}Deployment Successful!${NC}"
echo -e "The platform is now running in the background."
echo -e "Access the website via your server's Public IP address."
echo -e "To view logs, run: ${YELLOW}sudo docker compose -f docker-compose.prod.yml logs -f${NC}"
echo -e "${GREEN}==============================================================================${NC}"
