# Testing Guide

This guide covers testing practices and patterns for the Aura ILP codebase.

## Table of Contents

- [Quick Start](#quick-start)
- [Running Tests](#running-tests)
- [Writing Tests](#writing-tests)
- [Test Patterns](#test-patterns)
- [Mocking Strategies](#mocking-strategies)
- [Best Practices](#best-practices)

---

## Quick Start

### Install Dependencies
```bash
npm install
```

### Run Tests
```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

---

## Running Tests

### Available Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run tests in watch mode (development) |
| `npm run test:ui` | Open Vitest UI in browser |
| `npm run test:run` | Run all tests once (CI) |
| `npm run test:coverage` | Generate coverage report |

### Watch Mode

In watch mode, tests automatically re-run when files change:
```bash
npm test
```

Press keys in the terminal to:
- `a` - Run all tests
- `f` - Run only failed tests
- `p` - Filter by filename pattern
- `t` - Filter by test name pattern
- `q` - Quit watch mode

### UI Mode

For a visual testing experience:
```bash
npm run test:ui
```

Opens `http://localhost:51204` with:
- Interactive test tree
- Real-time test execution
- Code coverage visualization
- Component testing playground

---

## Writing Tests

### File Naming Convention

- Unit tests: `*.test.ts` or `*.test.tsx`
- Integration tests: `*.integration.test.ts`
- E2E tests: `*.e2e.test.ts`

Place tests next to the code they test:
```
lib/
├── embeddings.ts
└── __tests__/
    └── embeddings.test.ts
```

### Basic Test Structure

```typescript
import { describe, it, expect } from 'vitest';

describe('Feature Name', () => {
  it('should do something', () => {
    const result = myFunction();
    expect(result).toBe(expectedValue);
  });
});
```

### React Component Test

```typescript
import { render, screen } from '../../tests/utils/test-utils';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('should render with correct text', () => {
    render(<MyComponent title="Hello" />);

    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('should handle click events', async () => {
    const handleClick = vi.fn();
    render(<MyComponent onClick={handleClick} />);

    const button = screen.getByRole('button');
    await userEvent.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### API Endpoint Test

```typescript
import request from 'supertest';
import { describe, it, expect } from 'vitest';

describe('GET /api/practices', () => {
  it('should return practices list', async () => {
    const response = await request(app)
      .get('/api/practices')
      .expect(200);

    expect(response.body).toHaveLength(10);
    expect(response.body[0]).toHaveProperty('name');
  });
});
```

---

## Test Patterns

### 1. Unit Tests (Utilities, Services)

Test individual functions in isolation:

```typescript
// lib/__tests__/embeddings.test.ts
import { generateEmbedding, cosineSimilarity } from '../embeddings';

describe('generateEmbedding', () => {
  it('should generate 1024-dimensional vector', async () => {
    const embedding = await generateEmbedding('test text');
    expect(embedding).toHaveLength(1024);
  });
});
```

### 2. Integration Tests (Services with Dependencies)

Test services that interact with other modules:

```typescript
// services/__tests__/intelligenceHub.test.ts
import { getIntelligentGuidance } from '../intelligenceHub';

vi.mock('../openRouterService', () => ({
  generateOpenRouterResponse: vi.fn().mockResolvedValue('mock response'),
}));

describe('getIntelligentGuidance', () => {
  it('should generate guidance from context', async () => {
    const context = { wizardSessions: [], insights: [], practices: [] };
    const result = await getIntelligentGuidance(context);

    expect(result.synthesis).toBeTruthy();
  });
});
```

### 3. Component Tests

Test React components:

```typescript
// components/__tests__/WizardCard.test.tsx
import { render, screen } from '../../tests/utils/test-utils';
import { WizardCard } from '../WizardCard';

describe('WizardCard', () => {
  it('should display wizard name', () => {
    render(<WizardCard name="IFS Wizard" type="shadow" />);
    expect(screen.getByText('IFS Wizard')).toBeInTheDocument();
  });
});
```

### 4. API Tests

Test Express routes:

```typescript
// api/__tests__/insights.test.ts
import request from 'supertest';
import app from '../server';

describe('POST /api/insights/generate', () => {
  it('should generate insights', async () => {
    const response = await request(app)
      .post('/api/insights/generate')
      .send({ userId: 'user-123', sessions: [] })
      .expect(200);

    expect(response.body).toHaveProperty('insights');
  });
});
```

---

## Mocking Strategies

### Mock LLM Responses

Use pre-defined mocks for AI services:

```typescript
import { mockGeminiResponse, mockIntelligenceHubGuidance } from '../../tests/mocks/llm-mocks';

vi.mock('../geminiService', () => ({
  generateText: vi.fn().mockResolvedValue('Mocked response'),
}));
```

### Mock Database

Use mock database client:

```typescript
import { createMockDatabase } from '../../tests/mocks/api-mocks';

const mockDb = createMockDatabase();

vi.mock('../../lib/db', () => ({
  getDatabase: () => mockDb,
}));
```

### Mock localStorage

Already mocked in `tests/setup.ts`:

```typescript
it('should save to localStorage', () => {
  localStorage.setItem('key', 'value');
  expect(localStorage.getItem('key')).toBe('value');
});
```

### Mock API Calls (MSW)

For HTTP requests:

```typescript
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  http.post('/api/chat', () => {
    return HttpResponse.json({ message: 'Mocked response' });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

---

## Best Practices

### 1. Test Behavior, Not Implementation

❌ **Bad** - Tests implementation details:
```typescript
it('should call setState with new value', () => {
  const component = render(<MyComponent />);
  expect(component.setState).toHaveBeenCalledWith({ value: 'new' });
});
```

✅ **Good** - Tests user-visible behavior:
```typescript
it('should update displayed value when button clicked', async () => {
  render(<MyComponent />);
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByText('new value')).toBeInTheDocument();
});
```

### 2. Use Descriptive Test Names

❌ **Bad**:
```typescript
it('works', () => { ... });
it('test #2', () => { ... });
```

✅ **Good**:
```typescript
it('should generate guidance when user has sufficient data', () => { ... });
it('should fallback to default when API fails', () => { ... });
```

### 3. Arrange-Act-Assert Pattern

```typescript
it('should calculate similarity correctly', () => {
  // Arrange
  const vec1 = [1, 0, 0];
  const vec2 = [1, 0, 0];

  // Act
  const similarity = cosineSimilarity(vec1, vec2);

  // Assert
  expect(similarity).toBeCloseTo(1);
});
```

### 4. Test Edge Cases

```typescript
describe('cosineSimilarity', () => {
  it('should handle identical vectors', () => { ... });
  it('should handle orthogonal vectors', () => { ... });
  it('should handle zero vectors', () => { ... });
  it('should throw error for different lengths', () => { ... });
});
```

### 5. Keep Tests Independent

Each test should run in isolation:

```typescript
beforeEach(() => {
  // Reset state before each test
  vi.clearAllMocks();
  localStorage.clear();
  await initializeUpstash(); // Fresh instance
});
```

### 6. Use Factories for Test Data

```typescript
// tests/factories/user.ts
export const createMockUser = (overrides = {}) => ({
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  ...overrides,
});

// Usage
const user = createMockUser({ email: 'custom@example.com' });
```

### 7. Don't Test External Libraries

❌ **Bad** - Testing React:
```typescript
it('should call useState', () => { ... });
```

✅ **Good** - Test your code:
```typescript
it('should update count when increment clicked', () => { ... });
```

---

## Common Assertions

### Values
```typescript
expect(value).toBe(5);                    // Exact equality
expect(value).toEqual({ a: 1 });          // Deep equality
expect(value).toBeTruthy();               // Truthy check
expect(value).toBeDefined();              // Not undefined
expect(value).toBeNull();                 // Null check
```

### Numbers
```typescript
expect(value).toBeGreaterThan(10);
expect(value).toBeLessThanOrEqual(100);
expect(value).toBeCloseTo(0.3, 5);        // Floating point
```

### Strings
```typescript
expect(text).toMatch(/pattern/);
expect(text).toContain('substring');
expect(text).toHaveLength(10);
```

### Arrays
```typescript
expect(array).toHaveLength(5);
expect(array).toContain(item);
expect(array).toContainEqual({ a: 1 });
```

### Functions
```typescript
expect(fn).toHaveBeenCalled();
expect(fn).toHaveBeenCalledTimes(2);
expect(fn).toHaveBeenCalledWith('arg');
expect(fn).toThrow('error message');
```

### DOM (React Testing Library)
```typescript
expect(element).toBeInTheDocument();
expect(element).toHaveTextContent('text');
expect(element).toHaveClass('active');
expect(element).toBeDisabled();
```

---

## Debugging Tests

### 1. Use `screen.debug()`

```typescript
import { render, screen } from '@testing-library/react';

it('should render', () => {
  render(<MyComponent />);
  screen.debug(); // Prints DOM tree
});
```

### 2. Use `console.log` in Tests

```typescript
it('should do something', () => {
  const result = myFunction();
  console.log('Result:', result);
  expect(result).toBe(expected);
});
```

### 3. Run Single Test

```typescript
it.only('should run only this test', () => { ... });
```

### 4. Skip Tests Temporarily

```typescript
it.skip('should be skipped', () => { ... });
```

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      - run: npm install
      - run: npm run test:run
      - run: npm run test:coverage
```

---

## Coverage Goals

Aim for:
- **Services**: 80%+ coverage
- **Utilities**: 90%+ coverage
- **Components**: 70%+ coverage
- **API Routes**: 75%+ coverage

Run coverage report:
```bash
npm run test:coverage
```

View HTML report: `coverage/index.html`

---

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [MSW (Mock Service Worker)](https://mswjs.io/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

*Last updated: December 2024*
