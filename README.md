# ARSW | Comprehensive Testing Strategy

## Laboratory: Comprehensive Testing Strategy for Web Applications and Microservices

**Course:** Software Architectures - ARSW  
**Authors:** Stiven Pardo, Diego Montes

---

## Table of Contents

1. [Description](#description)
2. [What the guide requested vs What was implemented](#what-the-guide-requested-vs-what-was-implemented)
3. [Requested Activities](#requested-activities)
4. [Final Challenge](#final-challenge)
5. [Technical Analysis: Types of Tests](#technical-analysis-types-of-tests)
6. [Testing Strategy for CI/CD](#testing-strategy-for-cicd)
7. [Reflection: Which tests provide the most value?](#reflection-which-tests-provide-the-most-value)
8. [Screenshots](#screenshots)
9. [How to Run](#how-to-run)

---

## Description

This repository contains the complete implementation of the ARSW testing laboratory. A REST API for Orders was built using Spring Boot, and a comprehensive, layered testing strategy was applied: unit tests, API tests, integration tests, E2E tests, and load tests.

---

## What the guide requested vs What was implemented

### Base Spring Boot Project (Section 4)

| Requested Item | Status | Observations |
|---|---|---|
| Project with Java 17+, Maven, Spring Web, Spring Data JPA, Validation, H2, Spring Boot Test | ✅ Implemented | `pom.xml` configured with all requested dependencies. Java 17. Spring Boot 3.4.0 |
| `TestingApplication.java` | ✅ Implemented | Main application class |
| `Order` entity with fields id, customerId, total, status, createdAt | ✅ Implemented | Identical to the guide |
| `CreateOrderRequest` DTO with `@NotBlank` and `@Min(1)` validations | ✅ Implemented | Identical to the guide |
| `OrderResponse` DTO as a record | ✅ Implemented | Identical to the guide |
| `OrderRepository` (JpaRepository) | ✅ Implemented | Identical to the guide |
| `OrderService` with creation and search logic, maximum limit validation | ✅ Implemented | Identical to the guide |
| `OrderController` with POST `/orders` and GET `/orders/{id}` | ✅ Implemented | Identical to the guide |
| `GlobalExceptionHandler` | ✅ Implemented | **Additional** to the guide. Handles `IllegalArgumentException` and `MethodArgumentNotValidException` returning HTTP 400 with a JSON message. Necessary for validation E2E tests to work properly |

---

### Unit tests with JUnit and Mockito (Section 5)

| Requested Item | Status | Observations |
|---|---|---|
| Test: create valid order (`shouldCreateOrderWhenRequestIsValid`) | ✅ Implemented | Verifies successful creation and `save()` invocation |
| Test: reject order exceeding limit (`shouldRejectOrderWhenTotalExceedsLimit`) | ✅ Implemented | Verifies exception and that `save()` is never invoked |
| **Activity 1:** Test for `findById` returns existing order | ✅ Implemented | `shouldReturnOrderWhenFoundById` — validates id, customerId, total and status |
| **Activity 1:** Test for `findById` throws exception if not exists | ✅ Implemented | `shouldThrowExceptionWhenOrderNotFound` — validates `IllegalArgumentException` |

**Total unit tests: 4**

---

### API tests with MockMvc (Section 6)

| Requested Item | Status | Observations |
|---|---|---|
| Test: create order via POST (`shouldCreateOrder`) | ✅ Implemented | Validates HTTP 201, id, customerId and status |
| Test: reject invalid request (`shouldRejectInvalidRequest`) | ✅ Implemented | Validates HTTP 400 with empty customerId and negative total |
| **Activity 2:** Test for GET `/orders/{id}` (`shouldFindOrderById`) | ✅ Implemented | Validates HTTP 200, id, customerId and status |
| Additional test: GET with non-existent id (`shouldReturn404WhenOrderNotFound`) | ✅ Implemented | Validates HTTP 400 (Bad Request) when order doesn't exist |

**Total API tests: 4**

---

### Integration tests with Spring Boot and Testcontainers (Section 7)

| Requested Item | Status | Observations |
|---|---|---|
| Integration test with `@SpringBootTest` and H2 (`shouldCreateAndFindOrder`) | ✅ Implemented | Creates and finds an order using the full Spring context |
| Integration test: reject order exceeding limit | ✅ Implemented | `shouldRejectOrderExceedingMaxTotal` |
| Integration test: order not found | ✅ Implemented | `shouldThrowWhenOrderNotFound` |
| Test with Testcontainers and PostgreSQL (`OrderIntegrationTestWithContainers`) | ✅ Implemented | Spins up a PostgreSQL 16-alpine container. Requires Docker |
| Testcontainers dependencies in `pom.xml` | ✅ Implemented | `testcontainers-bom`, `junit-jupiter` and `postgresql` |
| **Activity 3:** Explain difference between unit test, MockMvc and integration | ✅ Answered | See [Technical Analysis](#technical-analysis-types-of-tests) section below |

**Total integration tests: 3 (H2) + 1 (Testcontainers/PostgreSQL)**

---

### Automated frontend tests with Playwright (Section 8)

| Requested Item | Status | Observations |
|---|---|---|
| Playwright project in `frontend-tests/` | ✅ Implemented | `package.json` with `@playwright/test`, `playwright.config.js` configured |
| **Activity 4:** E2E test: create order successfully | ✅ Implemented | Sends POST to API and validates HTTP 201 with all fields |
| **Activity 4:** E2E test: error if invalid total | ✅ Implemented | Sends negative total and validates HTTP 400 |
| **Activity 4:** E2E test: fetch order by ID | ✅ Implemented | Creates an order, then fetches it with GET and validates data |
| Additional tests: empty customerId, non-existent order, exceeds max | ✅ Implemented | 3 additional tests covering more error scenarios |

> **Note:** Playwright tests were implemented as API tests (using Playwright's `request`) since there is no visual frontend. This is valid and functional against the REST API directly.

**Total E2E tests: 6**

---

### Load testing with k6 (Section 9)

| Requested Item | Status | Observations |
|---|---|---|
| Basic load script with 10 VUs and 30s | ✅ Implemented | `k6/load-test-basic.js` — GET to `/orders/ORD-1` with status and response time checks |
| Script with stages and thresholds | ✅ Implemented | `k6/load-test-stages.js` — Ramp-up to 10 VUs (20s), peak at 30 VUs (30s), ramp-down (20s). Thresholds: failure <5%, p95 <800ms |
| **Activity 5:** Execute and document results | ✅ Implemented | Results captured. See [Screenshots](#screenshots) section |

---

### CI/CD Pipeline with GitHub Actions (Section 10)

| Requested Item | Status | Observations |
|---|---|---|
| GitHub Actions workflow for backend tests | ✅ Implemented | `backend-tests` job: checkout, setup Java 17, `mvn test` |
| Extended workflow with E2E tests | ✅ Implemented | `e2e-tests` job: starts Spring Boot app, installs Playwright, runs tests, uploads report as artifact |

---

### Final Challenge (Section 11.2)

| # | Challenge Requirement | Status |
|---|---|---|
| 1 | Implement a functional unit test | ✅ 4 unit tests working |
| 2 | Implement an API test with MockMvc | ✅ 4 API tests working |
| 3 | Implement an integration test | ✅ 3 tests with H2 + 1 with Testcontainers |
| 4 | Propose or implement an E2E frontend test | ✅ 6 E2E tests with Playwright |
| 5 | Create a k6 load script | ✅ 2 scripts: basic and with stages/thresholds |
| 6 | Execute tests and attach evidence | ✅ Screenshots added |
| 7 | Analyze load metrics | ✅ See k6 screenshot results |
| 8 | Propose a testing pipeline | ✅ GitHub Actions with 2 jobs |
| 9 | Reflect on which tests add more value | ✅ See [Reflection](#reflection-which-tests-provide-the-most-value) section |

---

## Requested Activities

### Activity 1 — Additional unit tests for `findById`

Two tests were added to `OrderServiceTest.java`:

- **`shouldReturnOrderWhenFoundById`**: Mocks the repository returning an existing order and validates that the service correctly returns all its fields.
- **`shouldThrowExceptionWhenOrderNotFound`**: Mocks the repository returning empty and validates that the service throws an `IllegalArgumentException`.

### Activity 2 — API Test for GET `/orders/{id}`

The `shouldFindOrderById` test was added to `OrderControllerTest.java`:

- Configures the service mock to return an order.
- Makes a GET request to `/orders/ORD-1`.
- Validates HTTP 200, order id, customerId and status.

### Activity 3 — Difference between types of tests

See the full section in [Technical Analysis](#technical-analysis-types-of-tests).

### Activity 4 — Three E2E frontend tests

Implemented in `frontend-tests/tests/orders.spec.js`:

| Test | Flow | Input Data | Expected Result |
|---|---|---|---|
| Create order successfully | POST `/orders` | customerId: "CUS-01", total: 120000 | HTTP 201, body with id, customerId, total, status="CREATED", createdAt |
| Error if invalid total | POST `/orders` | customerId: "CUS-01", total: -10 | HTTP 400 |
| Fetch order by ID | POST `/orders` → GET `/orders/{id}` | customerId: "CUS-02", total: 50000 | HTTP 200, body with id, customerId, total, status="CREATED" |

### Activity 5 — Load testing with k6

Scripts are ready in the `k6/` folder. For execution results, see the [Screenshots](#screenshots) section.

---

## Technical Analysis: Types of Tests

### Difference between unit test, MockMvc and integration (Activity 3)

| Aspect | Unit Test (Mockito) | API Test (MockMvc) | Integration Test (SpringBootTest) |
|---|---|---|---|
| **What it validates** | Business logic of an isolated class | Web layer: endpoints, HTTP status, JSON, validations | Full interaction between service, repository, and database |
| **Spring Context** | Does not load context | Loads only the web layer (`@WebMvcTest`) | Loads the full context (`@SpringBootTest`) |
| **Dependencies** | All mocked | Service is mocked, controller is real | All real (service, repository, DB) |
| **Speed** | Very fast (~0.1s) | Fast (~2-3s) | Slower (~3-5s) |
| **Confidence** | Medium: only verifies isolated logic | Medium-high: verifies HTTP contract and serialization | High: verifies the real end-to-end flow |
| **Maintenance Cost** | Low | Medium: depends on API changes | Medium-high: depends on DB and config |
| **When to use** | Validate business rules, calculations, conditions | Validate API contract, HTTP validations | Validate everything works together before deploying |

---

## Testing Strategy for CI/CD

### Integration Activity — Strategy for an e-commerce application

For an e-commerce application (React + Spring Boot + PostgreSQL + AWS):

| Test Type | Tools | Layer Validated | Pipeline Execution Moment | Errors Detected |
|---|---|---|---|---|
| Unit | JUnit, Mockito, Jest | Business logic, React components | Every commit | Logic errors, calculation regressions |
| API | MockMvc, REST Assured | REST Endpoints, JSON contracts | Every commit | Broken contracts, missing validations, wrong HTTP status |
| Integration | SpringBootTest, Testcontainers | Service + repository + DB | Pull request | Incorrect queries, persistence issues, transactions |
| Frontend E2E | Playwright | Full user flows | Pull request | Broken flows, navigation issues, UI errors |
| Load | k6 | Performance under demand | Before release | Bottlenecks, degradation, concurrency limits |
| Security | OWASP ZAP | Authentication, authorization | Before release | Vulnerabilities, injections, unauthorized access |

---

## Reflection: Which tests provide the most value?

**Unit tests** provide the highest value for their cost-benefit ratio: they are fast, cheap, easy to maintain, and detect most business logic errors. They are the foundation of the testing pyramid.

**Integration tests** provide the highest confidence: they verify that components actually work together with a real database. A system can pass all unit tests and fail in integration due to a malformed query or configuration issue.

**Load tests** are the hardest to replace: they are the only way to know if the system can handle real demand. No other type of test can reveal performance bottlenecks.

The optimal strategy is a **balanced combination**: many fast unit tests, integration tests for critical flows, API tests for the contract, E2E tests for the most important user flows, and load tests before every release.

---

## Screenshots

The following screenshots have been added to the repository in the `img/` folder:

### Necessary captures and how to take them

1. **Successful execution of unit + API + integration tests:**
   - Execute: `mvn test -Dtest="OrderServiceTest,OrderControllerTest,OrderIntegrationTest"`
   - Terminal showing "Tests run: 11, Failures: 0, Errors: 0" and "BUILD SUCCESS"
   ![Backend Tests (unit + API + integration)](img/backend-tests.png)

2. **Execution of Playwright tests:**
   - Terminal showing the results of the 6 tests
   - HTML report showing all checks passed
   ![Playwright Tests (E2E)](img/playwright-tests.png)


3. **Execution of k6 load tests:**
   - Full k6 output showing: VUs, duration, total requests, failure %, p95 latency, thresholds result
   ![k6 Load Tests](img/k6-load-tests.png)


---

## How to Run

### Prerequisites

- Java 17 or higher
- Maven
- Node.js 18+ (for Playwright)
- k6 installed (for load testing)
- Docker (only for Testcontainers)

### Backend Tests

```bash
# All tests (except Testcontainers)
mvn test -Dtest="OrderServiceTest,OrderControllerTest,OrderIntegrationTest"

# Unit tests only
mvn test -Dtest="OrderServiceTest"

# API tests only
mvn test -Dtest="OrderControllerTest"

# H2 Integration tests only
mvn test -Dtest="OrderIntegrationTest"

# Testcontainers Integration tests (requires Docker)
mvn test -Dtest="OrderIntegrationTestWithContainers"
```

### E2E Tests with Playwright

```bash
# 1. Start the application
mvn spring-boot:run

# 2. In another terminal
cd frontend-tests
npm install
npx playwright install chromium
npx playwright test

# View visual report
npx playwright show-report
```

### Load Tests with k6

```bash
# 1. Start the application
mvn spring-boot:run

# 2. In another terminal - basic test
k6 run k6/load-test-basic.js

# Test with stages and thresholds
k6 run k6/load-test-stages.js
```
