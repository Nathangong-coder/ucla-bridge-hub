# Project rules

- Apply archive schema changes through the migration tool and create photo buckets through the Storage API; historical SQL must remain unchanged.
- The initial archive schema is applied in Drizzle history; do not reapply the legacy Supabase archive SQL, which includes unsupported bucket writes and overlapping policies.
- Keep archive viewing public and archive, photo, officer-list, and attendance-setting writes restricted by server-enforced officer checks.