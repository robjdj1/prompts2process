.PHONY: check-prereqs install-cli test-profile test-all test-all-parallel test-parallel-local test-parallel-isolated

TESTS_DIR := .devcontainer/tests
PROFILE ?= claude-code-standard

check-prereqs:
	@command -v devcontainer >/dev/null 2>&1 || { \
		echo "Error: devcontainer CLI not found."; \
		echo "Run: make devcontainer-install-cli"; \
		exit 1; \
	}
	@command -v docker >/dev/null 2>&1 || { \
		echo "Error: docker not found."; \
		echo "Install Docker Desktop or Docker Engine first."; \
		exit 1; \
	}

install-cli:
	@echo "Installing devcontainer CLI..."
	npm install -g @devcontainers/cli

test-profile: check-prereqs
	@bash $(TESTS_DIR)/test-profile.sh $(PROFILE)

test-all: check-prereqs
	@bash $(TESTS_DIR)/run-all-tests.sh

test-all-parallel: check-prereqs
	@PARALLEL=1 bash $(TESTS_DIR)/run-all-tests.sh

test-parallel-local: check-prereqs
	@bash $(TESTS_DIR)/test-parallel-local.sh

test-parallel-isolated: check-prereqs
	@bash $(TESTS_DIR)/run-parallel-isolated.sh
