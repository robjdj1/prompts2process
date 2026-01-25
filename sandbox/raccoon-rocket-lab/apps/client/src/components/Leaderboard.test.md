# Leaderboard TanStack Query Migration - Test Coverage

## Test File
`/mnt/drive2/hsvai/prompts2process/sandbox/raccoon-rocket-lab/apps/client/src/components/Leaderboard.test.tsx`

## Test Status: RED (10/12 tests failing)
Tests are correctly failing because the Leaderboard component has not yet been migrated to use TanStack Query.

## Requirements Coverage

### REQ-10.1: TanStack Query Integration
- ✅ Test: Verifies useQuery hook is called with queryKey and queryFn
- ✅ Test: Verifies component does NOT use useState (by checking data flows from query)
- **Status**: FAILING (useQuery not being called in current implementation)

### REQ-10.2: Loading State Display
- ✅ Test: Verifies "Loading..." message when isLoading is true
- ✅ Test: Verifies container and title render during loading
- **Status**: PASSING (existing implementation already shows loading state)

### REQ-10.3: Error State Display
- ✅ Test: Verifies error message displays when query has error
- ✅ Test: Verifies error text is rendered in red color
- **Status**: FAILING (component not checking query error state)

### REQ-10.4: Success State with Entries
- ✅ Test: Verifies table renders with entries on success
- ✅ Test: Verifies all fields (rank, name, altitude, score) display correctly
- ✅ Test: Verifies "No flights yet" message when data is empty array
- **Status**: FAILING (component not using query data)

### REQ-10.5: Limit Prop Handling
- ✅ Test: Verifies default limit of 10 is passed to query
- ✅ Test: Verifies custom limit prop is passed to query
- ✅ Test: Verifies query refetches when limit changes
- **Status**: FAILING (useQuery not being used, so limit not in queryKey)

## Test Structure

All tests follow the Given/When/Then pattern:
```typescript
// Given: Setup test conditions (mock query state)
// When: Render component
// Then: Assert expected behavior
```

## Mock Strategy

- TanStack Query's `useQuery` hook is mocked to return controlled states
- Mock returns different states for each test: loading, error, success, empty data
- No implementation code was read to write these tests
- Tests verify observable behavior only, not internal implementation

## Next Steps

1. Implement TanStack Query migration in Leaderboard component
2. Run tests to verify GREEN state (all passing)
3. Refactor if needed while keeping tests passing

## Notes

- Tests are isolated and independent (each sets up its own mock state)
- Tests use `beforeEach` to clear mocks between tests
- Assertions are explicit about expected values, not just existence checks
- Error cases include both error detection and styling requirements
