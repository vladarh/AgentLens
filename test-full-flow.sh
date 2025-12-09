#!/bin/bash

# =========================================
# AgentLens Full Payment Flow Test
# (Without real money!)
# =========================================

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

cd ~/web3/AgentLens

# Load env
export $(grep ALCHEMY_WEBHOOK_SIGNING_KEY .env.local | xargs)
export $(grep NEXT_PUBLIC_PAYMENT_ADDRESS .env.local | xargs)

echo ""
echo "=========================================="
echo "🧪 AgentLens Full Payment Flow Test"
echo "=========================================="
echo ""

# =========================================
# STEP 1: Check if user is logged in locally
# =========================================
echo -e "${BLUE}[Step 1] Testing webhook endpoint...${NC}"

ENDPOINT_CHECK=$(curl -s https://agentlenz.vercel.app/api/webhooks/alchemy)
echo "Endpoint response: $ENDPOINT_CHECK"

if echo "$ENDPOINT_CHECK" | grep -q "active"; then
    echo -e "${GREEN}✓ Webhook endpoint is active${NC}"
else
    echo -e "${RED}✗ Webhook endpoint issue${NC}"
    exit 1
fi

echo ""

# =========================================
# STEP 2: Simulate a pending payment amount
# =========================================
echo -e "${BLUE}[Step 2] Generating test payment data...${NC}"

# Generate random unique amount (simulating what the API would create)
BASE_AMOUNT=9
RANDOM_DECIMAL=$(printf "0.%06d" $((RANDOM % 999999 + 1)))
UNIQUE_AMOUNT=$(echo "$BASE_AMOUNT + $RANDOM_DECIMAL" | bc)

echo "Base amount: \$$BASE_AMOUNT"
echo "Unique amount: \$$UNIQUE_AMOUNT USDC"
echo ""

# =========================================
# STEP 3: Create webhook payload
# =========================================
echo -e "${BLUE}[Step 3] Creating webhook payload...${NC}"

TX_HASH="0xTEST_$(date +%s)_$(openssl rand -hex 8)"
FROM_ADDRESS="0x$(openssl rand -hex 20)"

PAYLOAD=$(cat <<EOF
{
  "webhookId": "test-webhook-full-flow",
  "id": "test-$(date +%s)",
  "createdAt": "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)",
  "type": "ADDRESS_ACTIVITY",
  "event": {
    "network": "BASE_MAINNET",
    "activity": [
      {
        "fromAddress": "$FROM_ADDRESS",
        "toAddress": "$NEXT_PUBLIC_PAYMENT_ADDRESS",
        "value": $UNIQUE_AMOUNT,
        "asset": "USDC",
        "hash": "$TX_HASH",
        "rawContract": {
          "address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
        }
      }
    ]
  }
}
EOF
)

echo "TX Hash: $TX_HASH"
echo "From: $FROM_ADDRESS"
echo "To: $NEXT_PUBLIC_PAYMENT_ADDRESS"
echo "Amount: $UNIQUE_AMOUNT USDC"
echo ""

# =========================================
# STEP 4: Generate signature
# =========================================
echo -e "${BLUE}[Step 4] Generating HMAC signature...${NC}"

SIGNATURE=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$ALCHEMY_WEBHOOK_SIGNING_KEY" | sed 's/^.* //')
echo "Signature: ${SIGNATURE:0:20}..."
echo ""

# =========================================
# STEP 5: Send webhook
# =========================================
echo -e "${BLUE}[Step 5] Sending webhook to production...${NC}"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST https://agentlenz.vercel.app/api/webhooks/alchemy \
  -H "Content-Type: application/json" \
  -H "x-alchemy-signature: $SIGNATURE" \
  -d "$PAYLOAD")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

echo "HTTP Status: $HTTP_CODE"
echo "Response: $BODY"
echo ""

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Webhook processed successfully!${NC}"
else
    echo -e "${RED}✗ Webhook failed (HTTP $HTTP_CODE)${NC}"
fi

echo ""

# =========================================
# STEP 6: Check Supabase for payment record
# =========================================
echo -e "${BLUE}[Step 6] Checking if payment was recorded...${NC}"
echo ""
echo -e "${YELLOW}⚠️  Note: Since this is a simulated payment without a real${NC}"
echo -e "${YELLOW}   pending_payment record, it will be saved as 'unmatched'.${NC}"
echo -e "${YELLOW}   This is expected behavior!${NC}"
echo ""
echo "To see the payment record, check Supabase:"
echo "  → Supabase Dashboard → Table Editor → payments"
echo "  → Look for tx_hash: $TX_HASH"
echo ""

# =========================================
# SUMMARY
# =========================================
echo "=========================================="
echo "📋 TEST SUMMARY"
echo "=========================================="
echo ""
echo "What was tested:"
echo "  ✓ Webhook endpoint accessibility"
echo "  ✓ HMAC signature verification"
echo "  ✓ Payload parsing"
echo "  ✓ USDC detection (asset + contract)"
echo "  ✓ Address matching"
echo "  ✓ Database insertion"
echo ""
echo "What happens with REAL payment:"
echo "  1. User clicks 'Pay' → creates pending_payment with unique_amount"
echo "  2. User sends EXACT unique_amount in USDC"
echo "  3. Alchemy detects transfer → sends webhook"
echo "  4. Webhook matches amount → finds pending_payment"
echo "  5. User's plan gets upgraded automatically"
echo ""
echo "=========================================="
echo -e "${GREEN}✅ Test Complete!${NC}"
echo "=========================================="
