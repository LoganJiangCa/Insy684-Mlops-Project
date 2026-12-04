"""Provide PostgreSQL credentials to the current GitHub Actions job."""

import os
import secrets
from pathlib import Path
from urllib.parse import quote


password = os.environ.get("CI_POSTGRES_PASSWORD") or secrets.token_hex(32)
if "\n" in password or "\r" in password:
    raise SystemExit("CI_POSTGRES_PASSWORD must be a single line.")

url_password = quote(password, safe="")
for value in {password, url_password}:
    print("::add-mask::" + value.replace("%", "%25"))

with Path(os.environ["GITHUB_ENV"]).open("a", encoding="utf-8") as env:
    print(f"POSTGRES_PASSWORD={password}", file=env)
    print(f"CI_POSTGRES_URL_PASSWORD={url_password}", file=env)
    print(f"DATABASE_URL=postgresql+psycopg://mlops:{url_password}@postgres:5432/mlops", file=env)
    print(f"TEST_DATABASE_URL=postgresql+psycopg://mlops:{url_password}@localhost:5432/api_test", file=env)
