#!/bin/bash

# Load env variables
cd ~/web3/AgentLens
export $(grep ALCHEMY_WEBHOOK_SIGNING_KEY .env.local | xargs)

# Test payload
PAYLOAD='{
  "webhookId": "test-webhook",
  "id": "test-id",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "type": "ADDRESS_ACTIVITY",
  "event": {
    "network": "BASE_MAINNET",
    "activity": [
      {
        "fromAddress": "0x1234567890123456789012345678901234567890",
        "toAddress": "0x0c91a97a2c885b6659fd7889e2d7f7f03e14d1c1",
        "value": 9.005561,
        "asset": "USDC",
        "hash": "0xtest123456789",
        "rawContract": {
          "address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
        }
      }
    ]
  }
}'

# Generate HMAC-SHA256 signature
SIGNATURE=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$ALCHEMY_WEBHOOK_SIGNING_KEY" | sed 's/^.* //')

echo "🔑 Signing Key: ${ALCHEMY_WEBHOOK_SIGNING_KEY:0:10}..."
echo "📝 Signature: $SIGNATURE"
echo ""
echo "🚀 Sending webhook to production..."

# Send request with signature
curl -X POST https://agentlenz.vercel.app/api/webhooks/alchemy \
  -H "Content-Type: application/json" \
  -H "x-alchemy-signature: $SIGNATURE" \
  -d "$PAYLOAD"

echo ""
echo ""
echo "✅ Done! Check Vercel Logs for details."
