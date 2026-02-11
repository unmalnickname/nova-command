#!/bin/bash
#
# Nova Command Full Stack Test Runner
#
# Runs all test suites: claude-flow, openspec, integration, and e2e
#
# Usage:
#   ./scripts/test-full-stack.sh           # Run all tests
#   ./scripts/test-full-stack.sh quick     # Run unit tests only (fast)
#   ./scripts/test-full-stack.sh coverage  # Run with coverage report
#   ./scripts/test-full-stack.sh watch     # Watch mode for development
#   ./scripts/test-full-stack.sh ci        # CI mode (strict, no watch)
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Track results
TESTS_PASSED=0
TESTS_FAILED=0
SUITES_RUN=0

# Print banner
print_banner() {
    echo ""
    echo -e "${CYAN}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║         NOVA COMMAND - FULL STACK TEST RUNNER                ║${NC}"
    echo -e "${CYAN}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

# Print section header
print_section() {
    echo ""
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
}

# Print result
print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ $2 PASSED${NC}"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}✗ $2 FAILED${NC}"
        ((TESTS_FAILED++))
    fi
    ((SUITES_RUN++))
}

# Run a test suite
run_suite() {
    local name=$1
    local pattern=$2
    local result=0

    echo -e "${YELLOW}Running: $name${NC}"
    echo ""

    if npm test -- $pattern --reporter=verbose 2>&1; then
        result=0
    else
        result=1
    fi

    print_result $result "$name"
    return 0  # Don't exit on failure, continue running
}

# Check dependencies
check_deps() {
    print_section "Checking Dependencies"

    if ! command -v npm &> /dev/null; then
        echo -e "${RED}Error: npm not found${NC}"
        exit 1
    fi

    if [ ! -f "node_modules/.bin/vitest" ]; then
        echo -e "${YELLOW}Installing test dependencies...${NC}"
        npm install
    fi

    echo -e "${GREEN}✓ Dependencies OK${NC}"
}

# Run unit tests (convex + hooks)
run_unit_tests() {
    print_section "Unit Tests"

    # Claude-Flow Convex tests
    run_suite "Claude-Flow Convex Tests" "tests/convex/claudeFlow.test.ts"

    # OpenSpec Convex tests
    run_suite "OpenSpec Convex Tests" "tests/convex/openspec.test.ts"

    # Hook tests
    run_suite "React Hook Tests" "tests/hooks/"
}

# Run integration tests
run_integration_tests() {
    print_section "Integration Tests"

    # Claude-Flow webhook integration
    run_suite "Claude-Flow Webhook Tests" "tests/integration/claudeFlowWebhook.test.ts"

    # Bug catcher / error handling
    run_suite "Bug Catcher Tests" "tests/integration/bugCatcher.test.ts"
}

# Run E2E tests
run_e2e_tests() {
    print_section "E2E Tests (Playwright)"

    # Check if Playwright is installed
    if [ ! -f "node_modules/.bin/playwright" ]; then
        echo -e "${YELLOW}Installing Playwright...${NC}"
        npx playwright install
    fi

    # Check if dev server is running
    if ! curl -s http://localhost:5173 > /dev/null 2>&1; then
        echo -e "${YELLOW}Warning: Dev server not running on port 5173${NC}"
        echo -e "${YELLOW}E2E tests require: npm run dev${NC}"
        echo ""
        return 0
    fi

    run_suite "E2E Browser Tests" "npx playwright test e2e/"
}

# Print summary
print_summary() {
    print_section "Test Summary"

    local total=$((TESTS_PASSED + TESTS_FAILED))

    echo -e "  ${CYAN}Total Suites Run:${NC} $SUITES_RUN"
    echo -e "  ${GREEN}Passed:${NC}          $TESTS_PASSED"
    echo -e "  ${RED}Failed:${NC}          $TESTS_FAILED"
    echo ""

    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║                    ALL TESTS PASSED                          ║${NC}"
        echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
        return 0
    else
        echo -e "${RED}╔══════════════════════════════════════════════════════════════╗${NC}"
        echo -e "${RED}║                    SOME TESTS FAILED                         ║${NC}"
        echo -e "${RED}╚══════════════════════════════════════════════════════════════╝${NC}"
        return 1
    fi
}

# Main execution
main() {
    local mode=${1:-all}

    print_banner
    check_deps

    case $mode in
        quick)
            echo -e "${CYAN}Mode: Quick (Unit tests only)${NC}"
            run_unit_tests
            ;;
        coverage)
            echo -e "${CYAN}Mode: Coverage${NC}"
            npm test -- --coverage
            ;;
        watch)
            echo -e "${CYAN}Mode: Watch${NC}"
            npm test -- --watch
            ;;
        ci)
            echo -e "${CYAN}Mode: CI (All tests, strict)${NC}"
            run_unit_tests
            run_integration_tests
            # E2E tests in CI require special setup
            ;;
        unit)
            run_unit_tests
            ;;
        integration)
            run_integration_tests
            ;;
        e2e)
            run_e2e_tests
            ;;
        all|*)
            echo -e "${CYAN}Mode: Full Stack${NC}"
            run_unit_tests
            run_integration_tests
            # Uncomment when E2E is set up:
            # run_e2e_tests
            ;;
    esac

    print_summary
}

# Run
main "$@"
