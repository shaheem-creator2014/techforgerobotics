<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep `/index` as a permanent redirect to `/` using the escaped `[index].tsx` route filename, so older page links resolve without duplicating the homepage.
- Keep homepage visual tokens and shared presentation classes in `src/styles.css`; use lightweight CSS motion and cleaned-up IntersectionObserver effects for entrance animations, with reduced-motion fallbacks, to avoid additional dependencies.
