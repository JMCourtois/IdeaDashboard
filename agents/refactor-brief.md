# Refactor Brief

## Module Map

- **Source ingestion**: `src/lib/sources/*`, `src/app/actions.ts`, and `src/lib/cache/json-cache.ts`.
- **Signal intelligence**: scoring, relevance, thesis scoring, idea clustering, and chart transforms under `src/lib`.
- **Dashboard presentation**: route pages under `src/app/(radar)` and UI panels under `src/components/dashboard`.

## Deepening Opportunities

1. **Dashboard derivation module**
   - Problem: dashboard routes repeat cache reads, scoring, qualification, clustering, thesis scoring, source health, and insights.
   - Solution: centralize this into a server-side radar data helper.
   - Benefit: higher locality for decision data and one testable interface for route view models.

2. **Presentation file size control**
   - Problem: dashboard panel files contain multiple unrelated widgets and have grown from iterative AI changes.
   - Solution: split only when a widget family has a clear owner and public props.
   - Benefit: smaller review surface without creating pass-through files.

3. **Dead dashboard artifacts**
   - Problem: older broad charts and YouTube pulse components remain exported after the app refocused on thesis evidence.
   - Solution: remove superseded exports once no route imports them.
   - Benefit: future agents see the current product direction instead of old dashboard concepts.

4. **Domain vocabulary**
   - Problem: concepts like qualified signal, thesis, and idea cluster are implicit in code.
   - Solution: keep `CONTEXT.md` updated with product language.
   - Benefit: future refactors can use product terms instead of rediscovering intent.

## Engineering Review Notes

- Keep this pass behavior-preserving: no API query changes, no cache schema changes, no route redesign.
- Add tests around the new radar data helper before relying on it in pages.
- Verify route HTML and build output after refactor because the changes affect server route data.
