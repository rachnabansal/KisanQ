"""Run from database/ against the disposable Unix socket created by validate.yml."""
import sys
from pathlib import Path
import subprocess
import time

root = Path(sys.argv[1]).resolve()
if root.parent != Path("/tmp") or not (root / "data/postmaster.pid").is_file():
    raise SystemExit("Requires a fresh local test cluster")

psql = ["psql", "-h", str(root), "-U", "postgres", "-d", "postgres", "-XqAt", "-v", "ON_ERROR_STOP=1"]


def sql(statement):
    return subprocess.check_output(psql, input=statement, text=True, timeout=15).strip()


sql("""
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(),
                        phone text, phone_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql as
$$ select current_setting('app.uid', true)::uuid $$;
grant usage on schema auth to authenticated;
""")
for path in sorted(Path("migrations").glob("*.sql")) + [Path("seeds/demo.sql")]:
    sql(path.read_text())

first, second = sql("""
insert into auth.users select gen_random_uuid() from generate_series(1,2) returning id;
insert into profiles(id,full_name) select id,'Fixture' from auth.users;
""").splitlines()
slot = sql("update slots set capacity=1 where id=(select id from slots limit 1) returning id;")


def book(uid):
    return f"set role authenticated; set app.uid='{uid}'; select book_slot('{slot}',100);"


with subprocess.Popen(psql, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as a:
    a.stdin.write("begin; select pg_backend_pid(); " + book(first) + "\n")
    a.stdin.flush()
    pid = int(a.stdout.readline())
    assert a.stdout.readline().strip(), "First booking failed"
    with subprocess.Popen(psql + ["-c", book(second)], stderr=subprocess.PIPE, text=True) as b:
        try:
            deadline = time.monotonic() + 10
            while sql(f"select count(*) from pg_stat_activity where {pid}=any(pg_blocking_pids(pid));") == "0":
                if b.poll() is not None or time.monotonic() > deadline:
                    raise AssertionError("Second farmer did not wait for first transaction")
                time.sleep(0.05)
        finally:
            a.communicate("commit;\n", timeout=10)
        _, error = b.communicate(timeout=10)
        assert a.returncode == 0 and b.returncode != 0 and "Slot full" in error, error

assert sql("select farmer_id from bookings;") == first
assert sql("select count(*) from queue_tokens;") == "1"
assert sql(f"set role authenticated; set app.uid='{second}'; select count(*) from bookings;") == "0"
print("One booking and token. Second farmer blocked, rejected and unable to read the booking.")
