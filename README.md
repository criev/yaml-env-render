# yaml-env-render

Small TypeScript CLI for rendering environment variables into YAML templates. I built it while learning how deployment files keep secrets out of source control.

## What it does

- Reads a YAML file and replaces `${NAME}` with the matching environment variable.
- Supports `${NAME:-fallback}` when a default is safe to commit.
- In strict mode, exits non-zero and lists every missing variable.
- Without strict mode, missing values become empty strings and are reported on stderr.
- Can fetch a template over HTTP(S) with `--url` for quick checks.

## Usage

```sh
export DNS_ZONE=staging.internal
export DNS_TTL=300
yamlgen records.yml --strict
```

Example template:

```yaml
zone: ${DNS_ZONE}
ttl: ${DNS_TTL:-600}
records:
  - name: www
    type: A
    value: ${DNS_WWW_IP}
```

Run tests:

```sh
node --experimental-strip-types --test tests/*.test.ts
```

## Notes and limits

- This is text substitution, not a full YAML parser. Comments and quoted values are treated the same way.
- Placeholder names must match `[A-Za-z_][A-Za-z0-9_]*`.
- Nested defaults like `${A:-${B}}` are not supported.
- The fetch option trusts the URL you pass; it does not cache responses.
- MIT licensed.
