# Bubble.io Setup Guide
1. Sign up at bubble.io → New App: BandwidthShare
2. Data → Add Types: User (email, balance, etc.), UsageLog, Payout
3. Pages: Signup, Dashboard, Withdraw
4. Workflows: Signup creates User, Report Usage updates balance += gb * 0.12
5. API Connector: POST to /payout on Render URL