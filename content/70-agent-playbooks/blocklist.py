#!/usr/bin/env python3
"""Add an IP to the local blocklist. Example target script for FortiSOAR remote-command playbooks."""
import argparse, ipaddress, json, sys, time
from pathlib import Path

LIST = Path("/var/lib/ir/blocklist.jsonl")

ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument("--ip", required=True, help="IPv4 or IPv6 address to block")
ap.add_argument("--reason", required=True, help="Free text, stored as given")
ap.add_argument("--ticket", default="", help="Alert or ticket id")
ap.add_argument("--ttl-hours", type=int, default=24)
a = ap.parse_args()
try:
    ip = str(ipaddress.ip_address(a.ip))
except ValueError:
    print(json.dumps({"ok": False, "error": f"not an IP address: {a.ip!r}"}))
    sys.exit(2)
entry = {"ip": ip, "reason": a.reason, "ticket": a.ticket, "ttl_hours": a.ttl_hours, "added": int(time.time())}
LIST.parent.mkdir(parents=True, exist_ok=True)
with LIST.open("a") as f:
    f.write(json.dumps(entry) + "\n")
print(json.dumps({"ok": True, "entry": entry, "total": sum(1 for _ in LIST.open())}))
