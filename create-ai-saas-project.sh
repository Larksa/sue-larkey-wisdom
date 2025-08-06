#!/bin/bash

# AI SaaS Starter - Project Creation Script
# Creates a new project from the AI SaaS starter template

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Template location
TEMPLATE_DIR="$HOME/templates/ai-saas-starter-template"

# Function to print colored output
print_info() {
    echo -e "${BLUE}ℹ ${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Header
echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}                       AI SaaS Starter - Project Creator                       ${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check if template exists
if [ ! -d "$TEMPLATE_DIR" ]; then
    print_error "Template not found at $TEMPLATE_DIR"
    print_info "Please ensure the template is installed correctly."
    exit 1
fi

# Get project name from argument or prompt
if [ -z "$1" ]; then
    echo -n "Enter project name (e.g., my-saas-app): "
    read PROJECT_NAME
else
    PROJECT_NAME=$1
fi

# Validate project name
if [ -z "$PROJECT_NAME" ]; then
    print_error "Project name cannot be empty"
    exit 1
fi

# Sanitize project name (replace spaces with hyphens, lowercase)
PROJECT_NAME=$(echo "$PROJECT_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-')

# Get target directory
if [ -z "$2" ]; then
    TARGET_DIR="$HOME/projects/$PROJECT_NAME"
    print_info "No target directory specified, using: $TARGET_DIR"
else
    TARGET_DIR="$2/$PROJECT_NAME"
fi

# Check if directory already exists
if [ -d "$TARGET_DIR" ]; then
    print_warning "Directory $TARGET_DIR already exists!"
    echo -n "Do you want to overwrite it? (y/N): "
    read CONFIRM
    if [ "$CONFIRM" != "y" ] && [ "$CONFIRM" != "Y" ]; then
        print_info "Project creation cancelled."
        exit 0
    fi
    rm -rf "$TARGET_DIR"
fi

# Create project directory
print_info "Creating project directory..."
mkdir -p "$TARGET_DIR"

# Copy template files
print_info "Copying template files..."
cp -r "$TEMPLATE_DIR/"* "$TARGET_DIR/" 2>/dev/null || true
cp -r "$TEMPLATE_DIR/".* "$TARGET_DIR/" 2>/dev/null || true

# Remove .DS_Store if it exists
rm -f "$TARGET_DIR/.DS_Store"

print_success "Template files copied"

# Navigate to project directory
cd "$TARGET_DIR"

# Update package.json with project name
print_info "Updating package.json..."
if [ -f "package.json" ]; then
    # Use sed to update the name field
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/\"name\": \"ai-saas-starter\"/\"name\": \"$PROJECT_NAME\"/" package.json
    else
        # Linux
        sed -i "s/\"name\": \"ai-saas-starter\"/\"name\": \"$PROJECT_NAME\"/" package.json
    fi
    print_success "Updated package.json"
fi

# Initialize git repository
print_info "Initializing git repository..."
git init -q
git add .
git commit -q -m "Initial commit from AI SaaS Starter template"
print_success "Git repository initialized"

# Create .env file
if [ -f ".env.example" ]; then
    print_info "Creating .env file from .env.example..."
    cp .env.example .env
    print_success "Created .env file"
fi

# Install dependencies
echo ""
print_info "Installing dependencies (this may take a minute)..."
npm install --silent 2>&1 | { 
    while IFS= read -r line; do
        # Only show warnings and errors
        if [[ "$line" == *"WARN"* ]] || [[ "$line" == *"ERR"* ]]; then
            echo "$line"
        fi
    done
}
print_success "Dependencies installed"

# Success message
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}                           Project Created Successfully!                        ${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}📁 Project location:${NC} $TARGET_DIR"
echo -e "${BLUE}📦 Project name:${NC} $PROJECT_NAME"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo ""
echo "  1. Navigate to your project:"
echo -e "     ${GREEN}cd $TARGET_DIR${NC}"
echo ""
echo "  2. Start the development server:"
echo -e "     ${GREEN}npm run dev${NC}"
echo ""
echo "  3. Open in your browser:"
echo -e "     ${GREEN}http://localhost:3000${NC}"
echo ""
echo "  4. Customize your project:"
echo "     • Read CUSTOMIZATION_CHECKLIST.md for a complete guide"
echo "     • Update branding in src/app/layout.tsx"
echo "     • Configure environment variables in .env"
echo ""
echo -e "${BLUE}📚 Documentation:${NC}"
echo "  • TEMPLATE_SETUP.md - Quick start guide"
echo "  • CUSTOMIZATION_CHECKLIST.md - Full customization checklist"
echo "  • CLAUDE.md - Architecture and conventions"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
echo ""

# Optional: Open in VS Code
if command -v code &> /dev/null; then
    echo -n "Open in VS Code? (y/N): "
    read OPEN_VSCODE
    if [ "$OPEN_VSCODE" = "y" ] || [ "$OPEN_VSCODE" = "Y" ]; then
        code "$TARGET_DIR"
        print_success "Opened in VS Code"
    fi
fi