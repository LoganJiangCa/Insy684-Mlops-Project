"""Set PostgreSQL credentials for an isolated GitHub Actions test job."""

import os
import secrets
from urllib.parse import quote

password = os.environ.get("CI_POSTGRES_PASSWORD")
if password:
    print("Using the repository Actions secret for the CI database.")
else:
    print("No repository secret available. Generating a password for this job.")
    password = secrets.token_hex(32)

if "\n" in password or "\r" in password:
    raise SystemExit("CI_POSTGRES_PASSWORD must be a single-line password.")

url_password = quote(password, safe="")
for value in {password, url_password}:
    print(f"::add-mask::{value.replace('%', '%25')}")

db_url = f"postgresql+psycopg://mlops:{url_password}"
with open(os.environ["GITHUB_ENV"], "a", encoding="utf-8") as env_file:
    env_file.write(f"POSTGRES_PASSWORD={password}\n")
    env_file.write(f"CI_POSTGRES_URL_PASSWORD={url_password}\n")
    env_file.write(f"DATABASE_URL={db_url}@postgres:5432/mlops\n")
    env_file.write(f"TEST_DATABASE_URL={db_url}@127.0.0.1:5432/api_test\n")
