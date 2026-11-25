# Database checks

Three scripts to paste into the Supabase SQL editor (or `psql`). Each one builds its own test data, runs its checks, undoes everything, and ends with a table of PASS or FAIL rows. They are safe to run on a real project, with one note: `03-order-checks.sql` places test orders, which uses up order numbers (the numbering skips them). Run it before launch.

| File | Checks |
|---|---|
| `01-access-checks.sql` | What a visitor, a customer, a manager and the owner can and cannot read or change |
| `02-slug-and-rate-limit-checks.sql` | Redirects after a rename, no chains, no drafts revealed, the rate limiter |
| `03-order-checks.sql` | Prices, free delivery at exactly 2,999 taka, stock reservation and release, refusals, wallet transaction IDs, order status and payment rules |

Apply every migration first, in file order. If a script ends with a row starting `FAIL  script stopped:`, the message after it says where it stopped.
