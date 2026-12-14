# Bug notes

Week 7 method: reproduce → find the boundary → check both sides → fix the cause → re-test.

| Symptom (what you saw) | Boundary | Cause | Fix | Commit message |
|---|---|---|---|---|
| A return is refused and "Reason" jumps back to "Choose a reason", while the text stays | Store to screen | React 19 resets a form after its `action`; the controlled `<select>` lost its selection | Submit in `onSubmit` with `preventDefault` and a transition | Keep the chosen reason when a return is refused (React 19 resets forms after an action) |
| Right after that fix, an early click put the form fields in the address bar | Browser to server | Before the page had loaded there was no `onSubmit`, and without `action` the browser did a plain GET | Keep `action` as well as `onSubmit` | Keep the form action so an early click does not put form fields in the URL |
| Messages said "18 Sept 2026" instead of "18 Sep 2026" | Store to screen | The `en-GB` locale abbreviates September as "Sept" | `formatDate` uses its own month names | fixed before the first commit of the rules |

## Test plan

| Bug | Exact action to run | Expected result |
|---|---|---|
| Reason is lost | Order 1901: ask for 3 bowls with a reason chosen | "at most 2"; the reason is still chosen (Playwright "2-3") |
| Fields in the address bar | Open an order and submit the form | The address stays `/orders/1901` |
| Month name | Unit test "says when the order was placed" | "18 Sep 2026" |
