@AGENTS.md

# Supabase Data-Layer Conventions
- **Service-Role-Only Reads/Writes**: Secure administrative backend operations (e.g. pending checks, scheduler queries, logging) must run through the `supabaseAdmin` client.
- **RLS-With-No-Policies**: Private tables (`logs`, `oxylabs_schedules`, `oxylabs_schedule_runs`) have Row Level Security enabled but define NO select/write policies, meaning they are completely locked down to the bypass-RLS service role.
- **IDs-As-Text**: Because Oxylabs scheduler and job IDs are 64-bit integers exceeding Javascript's `Number.MAX_SAFE_INTEGER` precision limit, they must always be stored in the database as `TEXT` and extracted/processed as string representations.
