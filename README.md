# Electronics Component Vault

**Electronics Component Vault** is an offline, provenance-aware reference database for electronic components. It supports part-number and alias search, category/package/manufacturer filtering, favorites, comparisons, imports, and JSON/CSV/HTML export.

> **Accuracy boundary:** The bundled starter records are **illustrative examples** that intentionally contain no electrical ratings or design-grade specifications. They demonstrate every required category without inventing facts. Before design, purchasing, safety, or electrical decisions, replace them with records sourced from the relevant manufacturer datasheet and preserve their provenance fields.

| Data field | Why it is stored |
|---|---|
| Part number, aliases, category, manufacturer, and package | Enables offline identity and filter searches. |
| Specifications, description, and applications | Stores only values deliberately supplied with a local record. |
| Datasheet/reference URL | Keeps a direct source reference when one is available. |
| Provenance kind, source name/URL, and note | Distinguishes an example from manufacturer, distributor, or community-contributed data. |
| Schema version | Makes import compatibility explicit; current version is `1`. |

## Local Linux and Windows use

Install **Node.js 22+** and pnpm. This is a portable local application, not a hosted service or native installer, and has no public website URL.

| Task | Linux / macOS shell | Windows PowerShell or Command Prompt |
|---|---|---|
| Generate the marked example database | `./run-local.sh demo --out reports/demo` | `run-local.cmd demo --out reports\demo` |
| Create an empty local vault | `./run-local.sh init --out data/vault.json` | `run-local.cmd init --out data\vault.json` |
| Add an example record | `./run-local.sh add --vault data/vault.json --part-number EXAMPLE-R --category resistor --description "Illustrative only"` | `run-local.cmd add --vault data\vault.json --part-number EXAMPLE-R --category resistor --description "Illustrative only"` |
| Search local records | `./run-local.sh search --vault data/vault.json example` | `run-local.cmd search --vault data\vault.json example` |
| Export dashboard | `./run-local.sh export --vault data/vault.json --format html --out reports/vault.html` | `run-local.cmd export --vault data\vault.json --format html --out reports\vault.html` |
| Serve a finished report on a chosen local port | `./run-local.sh serve reports/demo --port=4057` | `run-local.cmd serve reports\demo --port=4057` |

The report server binds only to `127.0.0.1`. Browser favorites, imports, and comparisons remain in that tab until you download the resulting JSON and intentionally save or import it with the CLI.

## Adding a sourced record

Use the contribution workflow in [CONTRIBUTING.md](CONTRIBUTING.md). In particular, include the manufacturer name, package, source URL, datasheet/reference URL when available, the source date or note, and only specifications that the cited source supports. Do not convert a guess, a retailer headline, or an example record into a fact.

## Validation

```bash
pnpm install
pnpm test
pnpm check
pnpm demo
```

Tests cover part-number and alias search, filtering, favorites, import/export persistence, versioned schema validation, and dashboard controls.

## License

MIT.

## Live Render Demo

A responsive, synthetic/demo report is available at [https://component-vault.onrender.com](https://component-vault.onrender.com). The hosted view is read-only and preserves the repository's documented local-first boundaries.

<!-- render-live-url:https://component-vault.onrender.com -->
