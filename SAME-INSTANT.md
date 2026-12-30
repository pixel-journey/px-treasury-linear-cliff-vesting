# When the cliff is the duration, there is no partial second

This grant starts at `1000`. The cliff and the duration are both `100` seconds, so they end at the same instant, `1100`.

| Now | Vested |
| --- | --- |
| `1099` | `0` |
| `1100` | `1000` |

One second before the shared instant, nothing has vested. On that instant the whole total vests. There is no second that pays a fraction. A duration of `0` is refused.

This file does not move a token.
