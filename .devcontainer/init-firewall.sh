#!/bin/bash
# Firewall initialization script for AI coding agent isolation
# Implements Anthropic's iptables allowlist pattern for Claude Code
#
# This script configures network egress restrictions using a default-deny
# policy with an explicit allowlist of domains required for agent operation.

set -euo pipefail

# Allowed domains for AI agent operation
ALLOWED_DOMAINS=(
    "api.anthropic.com"
    "statsig.anthropic.com"
    "sentry.io"
    "github.com"
    "api.github.com"
    "registry.npmjs.org"
    "pypi.org"
    "files.pythonhosted.org"
)

resolve_ips() {
    local domain=$1
    dig +short "$domain" 2>/dev/null | grep -E '^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' || true
}

echo "Initializing firewall with allowlist policy..."

# Flush existing rules
iptables -F OUTPUT 2>/dev/null || true

# Allow loopback
iptables -A OUTPUT -o lo -j ACCEPT

# Allow established connections
iptables -A OUTPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow DNS queries (required for domain resolution)
iptables -A OUTPUT -p udp --dport 53 -j ACCEPT
iptables -A OUTPUT -p tcp --dport 53 -j ACCEPT

# Resolve and allow each domain
for domain in "${ALLOWED_DOMAINS[@]}"; do
    echo "Resolving $domain..."
    ips=$(resolve_ips "$domain")
    if [ -n "$ips" ]; then
        for ip in $ips; do
            echo "  Allowing $ip ($domain)"
            iptables -A OUTPUT -d "$ip" -j ACCEPT
        done
    else
        echo "  Warning: Could not resolve $domain"
    fi
done

# Default deny for all other egress
iptables -A OUTPUT -j REJECT --reject-with icmp-port-unreachable

echo ""
echo "Firewall configured with default-deny policy."
echo "Allowed domains: ${ALLOWED_DOMAINS[*]}"
echo ""
echo "To verify, try:"
echo "  curl -I https://api.anthropic.com  # Should succeed"
echo "  curl -I https://example.com        # Should fail"
