.PHONY: install serve build clean test web web-background web-down web-status
.PHONY: devcontainer-install-cli devcontainer-test devcontainer-test-all devcontainer-test-all-parallel

WEBAPP_DIR := sandbox/raccoon-rocket-lab

include .devcontainer/Makefile

install:
	uv sync

serve:
	uv run mkdocs serve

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
