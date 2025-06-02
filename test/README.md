# CourseFunnels Comprehensive Testing Framework

This is a complete testing framework for the CourseFunnels platform that ensures seamless integration between frontend and backend components. The framework provides automation for all levels of testing, from unit tests to end-to-end tests, and includes performance and security testing capabilities.

## Features

- **Centralized Test Runner**: Run all tests from a single location with detailed logging and reporting
- **Multi-level Testing**: Support for unit, integration, end-to-end, performance, and security tests
- **Consistent Test Data**: Automated database seeding for reliable test environments
- **Cross-browser Testing**: Test across multiple browsers and device configurations
- **Comprehensive Reporting**: Detailed reports with test coverage metrics and failure analysis

## Directory Structure

```
test/
├── integration/          # Integration tests
│   ├── school-role-api.test.js
│   ├── oauth-flow.test.js
│   ├── webhook-reliability.test.js
│   ├── lti-integration.test.js
│   └── run-integration-tests.js
├── unit/                 # Unit tests
│   ├── frontend/         # Frontend unit tests
│   └── backend/          # Backend unit tests
├── e2e/                  # End-to-end tests
├── performance/          # Performance tests
├── security/             # Security tests
├── utils/                # Test utilities
│   └── seed-test-db.js   # Database seeding utility
├── master-test-runner.js # Main test runner
├── test-config.js        # Test configuration
└── README.md             # This file
```

## How to Use

### Running All Tests

```bash
node test/master-test-runner.js
```

This will run all test types and generate a detailed report.

### Running Specific Test Types

```bash
node test/master-test-runner.js --type unit integration
```

Available test types: `unit`, `integration`, `e2e`, `performance`, `security`, `all`

### Additional Options

```bash
node test/master-test-runner.js --verbose --report
```

- `--verbose` or `-v`: Enable verbose logging
- `--report` or `-r`: Generate HTML report (default: true)
- `--ci`: Running in CI environment
- `--help` or `-h`: Show help

## Test Data Management

The framework includes a database seeding utility that creates consistent test data:

```bash
node test/utils/seed-test-db.js
```

This will populate the test database with:
- Users (admin, school admins, teachers, students)
- Schools
- Courses
- Enrollments
- Notifications

The seed data is saved to a JSON file for reference during testing.

## Configuration

Test configuration is centralized in `test/test-config.js`. This includes:

- Environment-specific settings (development, staging, production, CI)
- Test type configurations
- Test user credentials
- Browser and viewport configurations for cross-browser testing

## Reports and Logs

All test runs generate detailed logs and reports:

- Logs are saved to `logs/tests/`
- Reports are saved to `reports/`
- Test history is tracked in `logs/test-history.json`

## Requirements

The test framework requires Node.js and the following npm packages:

- **Core Dependencies**:
  - jest: Unit testing framework
  - mocha: Integration testing framework
  - chai: Assertion library
  - cypress: End-to-end testing framework
  - artillery: Performance testing tool
  - @faker-js/faker: Test data generation
  - mongoose: MongoDB interaction

- **Support Dependencies**:
  - chalk: Terminal styling
  - moment: Date/time handling
  - cli-table3: Terminal tables
  - yargs: Command-line argument parsing

## Frontend-Backend Integration Testing

A key focus of this framework is ensuring seamless integration between frontend and backend components. This includes:

- Component-to-API contract testing
- End-to-end user flow testing
- Cross-browser compatibility testing
- Responsive design validation

## Continuous Integration

The test framework is designed for CI/CD integration:

```yaml
# In GitHub Actions workflow
steps:
  - name: Run Tests
    run: node test/master-test-runner.js --ci
```

## Adding New Tests

### Unit Tests

Create files with `.spec.js` extension in the `unit/` directory.

### Integration Tests

Create files with `.test.js` extension in the `integration/` directory.

### End-to-End Tests

Create files with `.cy.js` extension in the `e2e/` directory.

### Performance Tests

Create files with `.perf.yaml` extension in the `performance/` directory.

### Security Tests

Create files with `.sec.js` extension in the `security/` directory.
