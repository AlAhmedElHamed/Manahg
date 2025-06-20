# Flutter Admin App Makefile

.PHONY: help clean get build-runner deps upgrade lint format build-dev build-staging build-prod run-dev run-staging run-prod test

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

clean: ## Clean the project
	flutter clean

get: ## Get dependencies
	flutter pub get

deps: get ## Alias for get

upgrade: ## Upgrade dependencies
	flutter pub upgrade

lint: ## Run linter
	flutter analyze

format: ## Format code
	dart format .

build-runner: ## Run build runner
	flutter packages pub run build_runner build

test: ## Run tests
	flutter test

# Development environment
run-dev: ## Run app in development environment
	flutter run -t lib/main_development.dart --flavor development

build-dev-apk: ## Build APK for development
	flutter build apk -t lib/main_development.dart --flavor development

build-dev-ios: ## Build iOS for development
	flutter build ios -t lib/main_development.dart --flavor development

# Staging environment
run-staging: ## Run app in staging environment
	flutter run -t lib/main_staging.dart --flavor staging

build-staging-apk: ## Build APK for staging
	flutter build apk -t lib/main_staging.dart --flavor staging

build-staging-ios: ## Build iOS for staging
	flutter build ios -t lib/main_staging.dart --flavor staging

# Production environment
run-prod: ## Run app in production environment
	flutter run -t lib/main_production.dart --flavor production

build-prod-apk: ## Build APK for production
	flutter build apk -t lib/main_production.dart --flavor production

build-prod-ios: ## Build iOS for production
	flutter build ios -t lib/main_production.dart --flavor production

# Combined commands
setup: clean get ## Setup project (clean + get dependencies)

check: lint test ## Run all checks (lint + test)

build-all-apk: build-dev-apk build-staging-apk build-prod-apk ## Build APK for all environments

build-all-ios: build-dev-ios build-staging-ios build-prod-ios ## Build iOS for all environments