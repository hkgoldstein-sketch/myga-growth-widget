# myga-growth-widget

A small embeddable calculator for the growth of a MYGA (multi-year guaranteed annuity): a fixed deposit earning a fixed rate for a set number of years. Plain JavaScript, no dependencies, about 4 KB, style-isolated with Shadow DOM.

**Demo:** https://hkgoldstein-sketch.github.io/myga-growth-widget/
**Full suite:** https://hansgoldstein.com/tools/myga-compass/

## Embed

```html
<script src="https://hkgoldstein-sketch.github.io/myga-growth-widget/myga-widget.js"></script>
```

The widget renders right after the script tag. To place it yourself:

```html
<div data-myga-widget data-principal="100000" data-rate="4.5" data-years="5" data-compounding="annual"></div>
<script src="https://hkgoldstein-sketch.github.io/myga-growth-widget/myga-widget.js"></script>
```

| Attribute | Default | Meaning |
|---|---|---|
| `data-principal` | 100000 | Deposit in dollars |
| `data-rate` | 4.5 | Guaranteed rate, percent per year |
| `data-years` | 5 | Term in whole years |
| `data-compounding` | annual | `annual` or `monthly` |
| `data-credit` | true | Set `false` to hide the small "Full suite" footer link |

## The math

- Annual compounding: `value = P * (1 + r)^n`
- Monthly compounding: `value = P * (1 + r/12)^(12n)`
- Effective annual yield: `(1 + r/m)^m - 1`, with m = 1 or 12
- Monthly payout option (interest taken out, no compounding): `P * r / 12` per month

Example: $100,000 at 5% for 5 years is $127,628.16 compounded annually and $128,335.87 compounded monthly. Run `npm test` (or `node test.js`) to check the figures.

## Use as a module

```js
const { growth } = require("./myga-widget.js");
growth(100000, 5, 5, "annual").value; // 127628.15625
```

## Limits

Educational estimate only, not financial advice. It ignores surrender charges, market value adjustments, free-withdrawal provisions and taxes. Rates are whatever you type in; confirm a real rate with the issuer. For surrender charges, after-tax CD comparisons, ladders and income, see the full suite linked above.

## License

MIT
