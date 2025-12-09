#!/bin/bash

# =========================================
# AgentLens Full Diagnostic Script
# =========================================

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PROJECT_DIR=~/web3/AgentLens

echo ""
echo "=========================================="
echo "🔍 AgentLens Diagnostic Tool"
echo "=========================================="
echo ""

# =========================================
# 1. CHECK PROJECT DIRECTORY
# =========================================
echo -e "${BLUE}[1/10] Checking Project Directory...${NC}"
if [ -d "$PROJECT_DIR" ]; then
    echo -e "${GREEN}✓ Project directory exists${NC}"
    cd $PROJECT_DIR
else
    echo -e "${RED}✗ Project directory not found: $PROJECT_DIR${NC}"
    exit 1
fi

# =========================================
# 2. CHECK ENVIRONMENT FILE
# =========================================
echo ""
echo -e "${BLUE}[2/10] Checking Environment Variables...${NC}"

if [ -f ".env.local" ]; then
    echo -e "${GREEN}✓ .env.local exists${NC}"
    
    # Check each required variable
    REQUIRED_VARS=(
        "NEXT_PUBLIC_SUPABASE_URL"
        "NEXT_PUBLIC_SUPABASE_ANON_KEY"
        "SUPABASE_SERVICE_ROLE_KEY"
        "NEXT_PUBLIC_PAYMENT_ADDRESS"
        "NEXT_PUBLIC_PAYMENT_NETWORK"
        "NEXT_PUBLIC_APP_URL"
    )
    
    OPTIONAL_VARS=(
        "ALCHEMY_API_TOKEN"
        "ALCHEMY_WEBHOOK_SIGNING_KEY"
    )
    
    for var in "${REQUIRED_VARS[@]}"; do
        if grep -q "^${var}=" .env.local; then
            VALUE=$(grep "^${var}=" .env.local | cut -d'=' -f2 | head -c 30)
            echo -e "${GREEN}  ✓ $var = ${VALUE}...${NC}"
        else
            echo -e "${RED}  ✗ $var is MISSING${NC}"
        fi
    done
    
    echo ""
    echo "  Optional variables:"
    for var in "${OPTIONAL_VARS[@]}"; do
        if grep -q "^${var}=" .env.local; then
            echo -e "${GREEN}  ✓ $var is set${NC}"
        else
            echo -e "${YELLOW}  ⚠ $var not set (optional)${NC}"
        fi
    done
else
    echo -e "${RED}✗ .env.local NOT FOUND${NC}"
fi

# =========================================
# 3. CHECK API ROUTES
# =========================================
echo ""
echo -e "${BLUE}[3/10] Checking API Routes...${NC}"

API_ROUTES=(
    "src/app/api/payments/create/route.ts"
    "src/app/api/payments/status/route.ts"
    "src/app/api/webhooks/alchemy/route.ts"
    "src/app/api/agents/route.ts"
    "src/app/auth/callback/route.ts"
)

for route in "${API_ROUTES[@]}"; do
    if [ -f "$route" ]; then
        LINES=$(wc -l < "$route")
        echo -e "${GREEN}  ✓ $route ($LINES lines)${NC}"
    else
        echo -e "${RED}  ✗ $route MISSING${NC}"
    fi
done

# =========================================
# 4. CHECK PAGE ROUTES
# =========================================
echo ""
echo -e "${BLUE}[4/10] Checking Page Routes...${NC}"

PAGE_ROUTES=(
    "src/app/page.tsx"
    "src/app/login/page.tsx"
    "src/app/dashboard/page.tsx"
    "src/app/pricing/page.tsx"
)

for route in "${PAGE_ROUTES[@]}"; do
    if [ -f "$route" ]; then
        LINES=$(wc -l < "$route")
        echo -e "${GREEN}  ✓ $route ($LINES lines)${NC}"
    else
        echo -e "${RED}  ✗ $route MISSING${NC}"
    fi
done

# =========================================
# 5. CHECK COMPONENTS
# =========================================
echo ""
echo -e "${BLUE}[5/10] Checking Components...${NC}"

COMPONENTS=(
    "src/components/CryptoCheckout.tsx"
    "src/hooks/useUser.ts"
    "src/lib/supabase/client.ts"
    "src/lib/supabase/server.ts"
    "src/types/database.ts"
)

for comp in "${COMPONENTS[@]}"; do
    if [ -f "$comp" ]; then
        LINES=$(wc -l < "$comp")
        echo -e "${GREEN}  ✓ $comp ($LINES lines)${NC}"
    else
        echo -e "${RED}  ✗ $comp MISSING${NC}"
    fi
done

# =========================================
# 6. CHECK PACKAGE.JSON
# =========================================
echo ""
echo -e "${BLUE}[6/10] Checking Dependencies...${NC}"

if [ -f "package.json" ]; then
    echo -e "${GREEN}✓ package.json exists${NC}"
    
    DEPS=(
        "@supabase/supabase-js"
        "@supabase/ssr"
        "next"
        "react"
    )
    
    for dep in "${DEPS[@]}"; do
        if grep -q "\"$dep\"" package.json; then
            VERSION=$(grep "\"$dep\"" package.json | head -1 | sed 's/.*: "\([^"]*\)".*/\1/')
            echo -e "${GREEN}  ✓ $dep: $VERSION${NC}"
        else
            echo -e "${RED}  ✗ $dep NOT FOUND${NC}"
        fi
    done
else
    echo -e "${RED}✗ package.json NOT FOUND${NC}"
fi

# =========================================
# 7. CHECK NODE_MODULES
# =========================================
echo ""
echo -e "${BLUE}[7/10] Checking node_modules...${NC}"

if [ -d "node_modules" ]; then
    COUNT=$(ls node_modules | wc -l)
    echo -e "${GREEN}✓ node_modules exists ($COUNT packages)${NC}"
else
    echo -e "${RED}✗ node_modules NOT FOUND - run 'npm install'${NC}"
fi

# =========================================
# 8. TEST SUPABASE CONNECTION
# =========================================
echo ""
echo -e "${BLUE}[8/10] Testing Supabase Connection...${NC}"

if [ -f ".env.local" ]; then
    SUPABASE_URL=$(grep "^NEXT_PUBLIC_SUPABASE_URL=" .env.local | cut -d'=' -f2)
    
    if [ -n "$SUPABASE_URL" ]; then
        HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$SUPABASE_URL/rest/v1/" -H "apikey: $(grep "^NEXT_PUBLIC_SUPABASE_ANON_KEY=" .env.local | cut -d'=' -f2)" 2>/dev/null)
        
        if [ "$HTTP_CODE" = "200" ]; then
            echo -e "${GREEN}✓ Supabase connection OK (HTTP $HTTP_CODE)${NC}"
        else
            echo -e "${RED}✗ Supabase connection failed (HTTP $HTTP_CODE)${NC}"
        fi
    else
        echo -e "${RED}✗ SUPABASE_URL not set${NC}"
    fi
fi

# =========================================
# 9. TEST ALCHEMY API
# =========================================
echo ""
echo -e "${BLUE}[9/10] Testing Alchemy API...${NC}"

if [ -f ".env.local" ]; then
    ALCHEMY_TOKEN=$(grep "^ALCHEMY_API_TOKEN=" .env.local | cut -d'=' -f2)
    
    if [ -n "$ALCHEMY_TOKEN" ]; then
        RESPONSE=$(curl -s -X POST "https://base-mainnet.g.alchemy.com/v2/$ALCHEMY_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' 2>/dev/null)
        
        if echo "$RESPONSE" | grep -q "result"; then
            BLOCK=$(echo "$RESPONSE" | grep -o '"result":"[^"]*"' | cut -d'"' -f4)
            echo -e "${GREEN}✓ Alchemy API OK (Block: $BLOCK)${NC}"
        else
            echo -e "${RED}✗ Alchemy API failed: $RESPONSE${NC}"
        fi
    else
        echo -e "${YELLOW}⚠ ALCHEMY_API_TOKEN not set (optional)${NC}"
    fi
fi

# =========================================
# 10. CHECK BUILD STATUS
# =========================================
echo ""
echo -e "${BLUE}[10/10] Checking Build Status...${NC}"

if [ -d ".next" ]; then
    BUILD_TIME=$(stat -c %y .next 2>/dev/null || stat -f %Sm .next 2>/dev/null)
    echo -e "${GREEN}✓ .next directory exists (Last build: $BUILD_TIME)${NC}"
else
    echo -e "${YELLOW}⚠ .next directory NOT FOUND - run 'npm run build'${NC}"
fi

# =========================================
# 11. CHECK VERCEL CONFIG
# =========================================
echo ""
echo -e "${BLUE}[Bonus] Checking Vercel Config...${NC}"

if [ -d ".vercel" ]; then
    if [ -f ".vercel/project.json" ]; then
        PROJECT_ID=$(grep -o '"projectId":"[^"]*"' .vercel/project.json | cut -d'"' -f4)
        ORG_ID=$(grep -o '"orgId":"[^"]*"' .vercel/project.json | cut -d'"' -f4)
        echo -e "${GREEN}✓ Vercel linked${NC}"
        echo -e "  Project ID: $PROJECT_ID"
        echo -e "  Org ID: $ORG_ID"
    fi
else
    echo -e "${YELLOW}⚠ Not linked to Vercel - run 'vercel'${NC}"
fi

# =========================================
# SUMMARY
# =========================================
echo ""
echo "=========================================="
echo "📋 QUICK FIXES"
echo "=========================================="
echo ""
echo "If API route missing:"
echo "  mkdir -p src/app/api/payments/create"
echo "  # Create route.ts with proper code"
echo ""
echo "If node_modules missing:"
echo "  npm install"
echo ""
echo "If .next missing:"
echo "  npm run build"
echo ""
echo "If Supabase fails:"
echo "  Check .env.local keys match Supabase Dashboard"
echo ""
echo "If Alchemy fails:"
echo "  Check ALCHEMY_API_TOKEN in .env.local"
echo ""
echo "=========================================="
echo "🔗 LIVE TEST URLS"
echo "=========================================="
echo ""
echo "Local:     http://localhost:3001"
echo "Dashboard: http://localhost:3001/dashboard"
echo "Pricing:   http://localhost:3001/pricing"
echo "API Test:  http://localhost:3001/api/webhooks/alchemy"
echo ""
echo "Production:"
echo "  https://agentlenz.vercel.app"
echo "  https://agentlenz.vercel.app/api/webhooks/alchemy"
echo ""
echo "=========================================="
echo "✅ Diagnostic Complete"
echo "=========================================="
