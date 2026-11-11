"""One-time operator command: python -m backend.admin farmer@example.com.

Requires database credentials; the account must already exist. Never exposed as API.
"""
import argparse
from .main import get_db

def main():
    parser = argparse.ArgumentParser(description='Promote an existing AgriVision account to administrator')
    parser.add_argument('email')
    args = parser.parse_args()
    result = get_db().users.update_one({'email': args.email.strip().lower()}, {'$set': {'role': 'admin'}})
    if result.matched_count != 1:
        parser.exit(1, 'Account does not exist. Register it first.\n')
    print('Administrator role enabled for the existing account.')

if __name__ == '__main__':
    main()
