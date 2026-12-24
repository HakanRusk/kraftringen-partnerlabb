"""Maintained browser suites; serve dist before running. No production writes."""
import os
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parent.parent
os.chdir(root)
failures = []
for suite in ('acquisition-browser.py', 'market-browser.py', 'demo-login-browser.py', 'property-intake.py', 'partner-compensation-browser.py', 'navigation-consistency-browser.py', 'commerce-browser.py', 'commission-studio-browser.py', 'direct-workspace-browser.py', 'property-commission-browser.py', 'estate-workspace-browser.py', 'period-picker-browser.py', 'movein-drafts.py', 'movein-service.py', 'partner-types.py', 'crm-identifiers-browser.py', 'crm-workflow-browser.py', 'report-mobile-browser.py', 'partner-orders-browser.py', 'brand-profile-browser.py', 'user-roles-browser.py', 'academy-program-browser.py'):
    print(f'\nSuite: {suite}', flush=True)
    args = ['--suite', 'excel'] if suite == 'property-intake.py' else []
    if subprocess.run([sys.executable, str(root / 'qa' / suite), *args]).returncode:
        failures.append(suite)
if failures:
    raise SystemExit('Failed: ' + ', '.join(failures))
