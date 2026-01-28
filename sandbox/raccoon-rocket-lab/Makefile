.PHONY: web web-background web-down web-status test mutation deadcode

WEBAPP_PGID := .webapp.pgid

web: web-down
	@echo "Starting webapp (foreground, Ctrl+C to stop)..."
	@bun run dev

web-background: web-down
	@echo "Starting webapp (background)..."
	@setsid bun run dev > .webapp.log 2>&1 & \
		PGID=$$!; \
		echo $$PGID > $(WEBAPP_PGID); \
		echo "Webapp started (PGID $$PGID). Logs: .webapp.log"

web-down:
	@if [ -f $(WEBAPP_PGID) ]; then \
		PGID=$$(cat $(WEBAPP_PGID)); \
		if kill -0 -$$PGID 2>/dev/null; then \
			echo "Stopping webapp (PGID $$PGID)..."; \
			kill -TERM -$$PGID 2>/dev/null || true; \
		fi; \
		rm -f $(WEBAPP_PGID); \
	fi

web-status:
	@if [ -f $(WEBAPP_PGID) ]; then \
		PGID=$$(cat $(WEBAPP_PGID)); \
		if kill -0 -$$PGID 2>/dev/null; then \
			echo "Webapp running (PGID $$PGID)"; \
		else \
			echo "Webapp not running (stale PGID file)"; \
			rm -f $(WEBAPP_PGID); \
		fi; \
	else \
		echo "Webapp not running"; \
	fi

test:
	@echo "Running tests..."
	@bun run test

mutation:
	@echo "Running mutation testing..."
	@bun turbo test:mutation

deadcode:
	@echo "Running dead code analysis..."
	@bun x knip
