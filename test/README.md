# CourseFunnels Test Suite

This test suite is designed to help identify and fix errors in the CourseFunnels project without modifying any project files. When you're done testing, you can simply delete this folder.

## Features

- **Dependency Checker**: Identifies missing or incompatible dependencies in both frontend and backend
- **Frontend Tests**: Checks React components, import statements, and browser rendering
- **Backend Tests**: Verifies API endpoints, server configuration, and security settings

## How to Use

1. Run the `run-tests.bat` file to start the test suite
2. Choose which tests you want to run:
   - Dependency Check
   - Frontend Tests
   - Backend Tests
   - All Tests
3. Review the test results and fix any issues in your project
4. When finished, you can delete this test folder

## Test Files

- `dependency-checker.js`: Checks for missing or incompatible dependencies
- `frontend-test.js`: Tests frontend components and pages
- `backend-test.js`: Tests backend API endpoints and configuration
- `run-tests.bat`: Main script to run all tests

## Requirements

The test suite requires Node.js and the following npm packages:
- axios
- chalk
- fs-extra
- puppeteer

These will be automatically installed when you run the tests for the first time.

## Notes

- No project files are modified during testing
- The test suite is completely isolated from your project
- Some tests require the frontend and/or backend servers to be running
