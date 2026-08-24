# Contributing sourced component records

Add records through the version `1` JSON schema used by `component-vault`. A contribution should retain the original source rather than copy claims from an unsourced summary.

| Field | Contribution requirement |
|---|---|
| `partNumber` and `category` | Use the manufacturer identifier and one supported category. |
| `manufacturer`, `package`, and `description` | State only what the source establishes. |
| `specs` | Store values as strings with units and qualifiers exactly as supported by the source. Omit unknown values. |
| `datasheetUrl` | Prefer the manufacturer datasheet or product page. |
| `provenance` | Set `kind` to `manufacturer`, `distributor`, or `community`; include `sourceName`, `sourceUrl`, and a concise note. |

Example records are welcome only when the `provenance.kind` remains `example` and the record clearly says it is not a specification source. Never add invented ratings, tolerances, maximum values, or applications.
