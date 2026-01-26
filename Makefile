.PHONY: install doc-serve doc-serve-background doc-stop doc-status build clean test web web-background web-down web-status
.PHONY: devcontainer-install-cli devcontainer-test devcontainer-test-all devcontainer-test-all-parallel devcontainer-test-parallel-local devcontainer-test-parallel-isolated

WEBAPP_DIR := sandbox/raccoon-rocket-lab

include .devcontainer/Makefile

install:
	uv sync

MKDOCS_PGID := .mkdocs.pgid
MKDOCS_PORT := 35101

doc-serve: doc-stop
	@echo "Starting mkdocs (foreground, Ctrl+C to stop)..."
	@rm -rf site/
	@uv run mkdocs serve -a 0.0.0.0:$(MKDOCS_PORT)

doc-serve-background: doc-stop
	@echo "Starting mkdocs (background)..."
	@rm -rf site/
	@setsid sh -c 'echo $$$$ > $(MKDOCS_PGID); exec uv run mkdocs serve -a 0.0.0.0:$(MKDOCS_PORT)' > .mkdocs.log 2>&1 &
	@sleep 1
	@if [ -f $(MKDOCS_PGID) ]; then \
		PGID=$$(cat $(MKDOCS_PGID)); \
		echo "MkDocs started (PGID $$PGID) at http://localhost:$(MKDOCS_PORT). Logs: .mkdocs.log"; \
	else \
		echo "Failed to start MkDocs"; \
		exit 1; \
	fi

doc-stop:
	@if [ -f $(MKDOCS_PGID) ]; then \
		PGID=$$(cat $(MKDOCS_PGID)); \
		if kill -0 -$$PGID 2>/dev/null; then \
			echo "Stopping mkdocs (PGID $$PGID)..."; \
			kill -TERM -$$PGID 2>/dev/null || true; \
		fi; \
		rm -f $(MKDOCS_PGID); \
	fi

doc-status:
	@if [ -f $(MKDOCS_PGID) ]; then \
		PGID=$$(cat $(MKDOCS_PGID)); \
		if kill -0 -$$PGID 2>/dev/null; then \
			echo "MkDocs running (PGID $$PGID) at http://localhost:$(MKDOCS_PORT)"; \
		else \
			echo "MkDocs not running (stale PGID file)"; \
			rm -f $(MKDOCS_PGID); \
		fi; \
	else \
		echo "MkDocs not running"; \
	fi

build:
	uv run mkdocs build --strict

clean:
	rm -rf site/ public/

test:
	@$(MAKE) -C $(WEBAPP_DIR) test

web web-background web-down web-status:
	@$(MAKE) -C $(WEBAPP_DIR) $@

devcontainer-install-cli: install-cli

devcontainer-test: test-profile

devcontainer-test-all: test-all

devcontainer-test-all-parallel: test-all-parallel

devcontainer-test-parallel-local: test-parallel-local

devcontainer-test-parallel-isolated: test-parallel-isolated
