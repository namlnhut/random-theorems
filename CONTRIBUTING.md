# Contributing

## Theorems

Edit a file in `src/data/theorems/`, or use the tool:

```sh
python3 scripts/theorems.py list
python3 scripts/theorems.py add algebra "Article title" "One-sentence summary." --name "Display name"
python3 scripts/theorems.py remove "Article title"
python3 scripts/theorems.py add-category physics "Mathematical Physics"
```

| Field | Required | Meaning |
|---|---|---|
| `title` | yes | English Wikipedia article title. Also identifies saved progress, so avoid renaming it. |
| `summary` | yes | One sentence, written in your own words. |
| `name` | no | Display name, when it differs from the title. |

## Before opening a pull request

```sh
python3 scripts/theorems.py check
python3 -m unittest discover -s tests
```

If you changed titles, also run `python3 scripts/theorems.py check --links`, which checks Wikipedia
and takes a minute or two. It is not part of CI, so Wikipedia outages cannot block a deployment.
