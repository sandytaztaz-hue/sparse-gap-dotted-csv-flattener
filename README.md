# sparse-gap-dotted-csv-flattener

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/sandytaztaz-hue/sparse-gap-dotted-csv-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/sandytaztaz-hue/sparse-gap-dotted-csv-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Flattens an array of nested JSON records into CSV: nested object keys become
dotted column names, arrays stay as compact JSON text, and missing or null
values become empty cells. Columns are sorted, and fields are quoted only
when they contain a comma, a double quote, or a line break.

For example, `[{"id":1,"user":{"name":"Ada"}}]` becomes:

```csv
id,user.name
1,Ada
```

## Run it

Requires Node.js 22 or newer, no dependencies. Put one input file in a
directory, point the environment variables at your input and output
directories, and run the entrypoint:

```sh
MAKEFUN_INPUT_DIR=./input MAKEFUN_OUTPUT_DIR=./output node main.ts
```

The result is written to the output directory with the same file name and a
`.out` extension. Without the environment variables, `/input` and `/output`
are used.

<sub>Entered on [make.fun](https://make.fun/?ref=6sv3wnda&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
