#!/bin/bash
# ===========================================
# Claude-Flow Integration Test Runner
# ===========================================
#
# Run all tests related to claude-flow integration:
# - Convex backend tests (schema, mutations, HTTP)
# - Frontend hook tests
# - Integration tests (webhook flow)
# - E2E tests (UI flow)
#
# Usage:
#   ./scripts/test-claude-flow.sh           # Run all tests
#   ./scripts/test-claude-flow.sh unit      # Run unit tests only
#   ./scripts/test-claude-flow.sh e2e       # Run e2e tests only
#   ./scripts/test-claude-flow.sh watch     # Run in watch mode

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}"
echo "=========================================="
echo "  Claude-Flow Integration Test Suite"
echo "=========================================="
echo -e "${NC}"

# Change to project directory
cd "$(dirname "$0")/.."

# Test mode
MODE=${1:-all}

run_unit_tests() {
    echo -e "${GREEN}[1/3] Running Unit Tests...${NC}"
    echo ""

    # Convex backend tests
    echo -e "${CYAN}  → Convex Backend Tests${NC}"
    npm test -- tests/convex/claudeFlow.test.ts --reporter=verbose 2>&1 || {
        echo -e "${RED}  ✗ Convex tests failed${NC}"
        UNIT_FAILED=1
    }

    # Frontend hook tests
    echo -e "${CYAN}  → Frontend Hook Tests${NC}"
    npm test -- tests/hooks/useClaudeFlow.test.ts --reporter=verbose 2>&1 || {
        echo -e "${RED}  ✗ Hook tests failed${NC}"
        UNIT_FAILED=1
    }

    if [ -z "$UNIT_FAILED" ]; then
        echo -e "${GREEN}  ✓ All unit tests passed${NC}"
    fi
}

run_integration_tests() {
    echo -e "${GREEN}[2/3] Running Integration Tests...${NC}"
    echo ""

    echo -e "${CYAN}  → Webhook Flow Tests${NC}"
    npm test -- tests/integration/claudeFlowWebhook.test.ts --reporter=verbose 2>&1 || {
        echo -e "${RED}  ✗ Integration tests failed${NC}"
        INTEGRATION_FAILED=1
    }

    if [ -z "$INTEGRATION_FAILED" ]; then
        echo -e "${GREEN}  ✓ All integration tests passed${NC}"
    fi
}

run_e2e_tests() {
    echo -e "${GREEN}[3/3] Running E2E Tests...${NC}"
    echo ""

    # Check if dev server is running
    if ! curl -s http://localhost:5173 > /dev/null 2>&1; then
        echo -e "${YELLOW}  ⚠ Dev server not running. Starting...${NC}"
        npm run dev &
        DEV_PID=$!
        sleep 5
    fi

    echo -e "${CYAN}  → Playwright E2E Tests${NC}"
    npm run test:e2e -- e2e/claudeFlow.spec.ts 2>&1 || {
        echo -e "${RED}  ✗ E2E tests failed${NC}"
        E2E_FAILED=1
    }

    # Stop dev server if we started it
    if [ ! -z "$DEV_PID" ]; then
        kill $DEV_PID 2>/dev/null || true
    fi

    if [ -z "$E2E_FAILED" ]; then
        echo -e "${GREEN}  ✓ All E2E tests passed${NC}"
    fi
}

run_watch() {
    echo -e "${GREEN}Running tests in watch mode...${NC}"
    npm test -- tests/convex/claudeFlow.test.ts tests/hooks/useClaudeFlow.test.ts tests/integration/claudeFlowWebhook.test.ts --watch
}

# Execute based on mode
case $MODE in
    unit)
        run_unit_tests
        ;;
    integration)
        run_integration_tests
        ;;
    e2e)
        run_e2e_tests
        ;;
    watch)
        run_watch
        ;;
    all)
        run_unit_tests
        echo ""
        run_integration_tests
        echo ""
        run_e2e_tests
        ;;
    *)
        echo "Usage: $0 {all|unit|integration|e2e|watch}"
        exit 1
        ;;
esac

# Summary
echo ""
echo -e "${CYAN}=========================================="
echo "  Test Summary"
echo "==========================================${NC}"

FAILED=0
if [ ! -z "$UNIT_FAILED" ]; then
    echo -e "  ${RED}✗ Unit Tests: FAILED${NC}"
    FAILED=1
else
    echo -e "  ${GREEN}✓ Unit Tests: PASSED${NC}"
fi

if [ ! -z "$INTEGRATION_FAILED" ]; then
    echo -e "  ${RED}✗ Integration Tests: FAILED${NC}"
    FAILED=1
else
    echo -e "  ${GREEN}✓ Integration Tests: PASSED${NC}"
fi

if [ ! -z "$E2E_FAILED" ]; then
    echo -e "  ${RED}✗ E2E Tests: FAILED${NC}"
    FAILED=1
else
    echo -e "  ${GREEN}✓ E2E Tests: PASSED${NC}"
fi

echo ""

if [ $FAILED -eq 1 ]; then
    echo -e "${RED}Some tests failed. Fix the issues above before deploying.${NC}"
    exit 1
else
    echo -e "${GREEN}All tests passed! Ready to implement.${NC}"
    exit 0
fi
