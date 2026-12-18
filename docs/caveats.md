# Caveats

What you will see, whose side it comes from, and why when the answer is a deliberate trade. An entry confirmed by execution carries the date it was measured.

## Main caveats

### A view appears all at once, not as it streams

The engine never guesses a zone from its shape. A fence names both ends; a decorator names only its start, and the end is the first line that leaves the payload. While that end is unknown the zone is withheld, then revealed on the final flush, rendered if it can be and raw otherwise. Up to eight characters of an opening token can reach the screen before the engine can tell it is one, and stay there.

> **Boundary:** deliberate. A delta already shown cannot be retracted, and widening what engages would cost more than eight characters.

### In Claude Desktop without the mod, a view appears when the reply ends

While a reply streams, Desktop shows the message as the model writes it: the decorator line is hidden, so the payload reads as plain markdown. The drawn message replaces it once the reply is over, Stop hooks included (measured 2026-11-03).

> **Boundary:** Claude Desktop. The hook draws the message as soon as it is complete; Desktop puts the result on screen only at the end of the turn, and the streamed text never passes through a hook.

### Code can be mistaken for a view

One shape, and it is narrow: a tight `[view:x]: #` alone on its line, while a template of that name resolves *and* spends no substitution at all. A fenced code block shields its contents, so a quoted example is text (["The carriers"](architecture/view-language.md)); an indented four-space block does not.

> **Boundary:** deliberate. The token is a whole line, `[view:` to `]: #` and nothing else, which is what keeps the surface this narrow (catalogue below). Fail-open bounds the rest to a mis-rendered zone, never lost text.

### A long line outside a container is broken by the terminal

Wrapping belongs to a CONTAINER, so a template drawing a bare body line is emitted unmeasured: the terminal folds it where it likes, and whatever the line had open stays open across the break. `quote.view` is the one shipped view in that case, and its second row starts at the margin with no bar.

> **Boundary:** deliberate, and reversible in two lines: `@box bare` buys the body machinery with none of the chrome, which is how `banner.view` wraps at the engine's own width. Which views spend it is a design decision. Keep a quote short, or wrap it in an `@box`.

### Resize the terminal and the print is broken

Width is measured at print time and nothing reflows afterwards. Claude Code's own output behaves the same way.

> **Boundary:** Claude Code, twice over: no resize event reaches a hook, and no channel rewrites lines already printed. Under the mod a view is drawn again at the new width (measured 2026-11-08).

### Leave and come back: you see the data, not the views

Nothing fires when a transcript is displayed again, and nothing restores the dressing. The two carriers do not age the same, and that is your one lever: a fenced payload rereads as a wall of code, a decorator payload as a native markdown table under one extra line.

**Carry anything that must stay readable after the session with the decorator.**

> **Boundary:** Claude Code has no re-display hook, and half of this is the feature: a plain transcript costs zero presentation tokens and any tool can read it. Under the mod a resumed session shows its views again, the transcript unchanged (measured 2026-11-08).

### Without the mod, Claude Code 2.1.352 and later print a view's colour codes

The hook's drawing shows its escape codes as text, `␛[33m` and the like, in place of colours. Claude Code 2.1.341 still drew them. Install the plugin, whose mod draws the views: `/plugin install cc-views@tayomi-cc-views`.

> **Boundary:** Claude Code, which prints the escape character of a hook's answer as a visible glyph (measured 2026-12-18).

### Under the mod, the top of a long reply can stay raw in the terminal

On the terminal's main screen, a reply taller than the window scrolls its first lines out of view before the mod has drawn them. They stay as the model wrote them: the decorator line, then plain markdown. Press `Ctrl+O` twice: Claude Code prints the transcript again and every view is drawn, at the current width.

> **Boundary:** Claude Code. While a reply streams the terminal prints its own preview, and lines that left the window are never repainted (measured 2026-12-18).

### Under the mod, a view's picture can be an empty space

A view with a `.png` beside it is that picture in a terminal that draws pictures. Inside a terminal multiplexer that drops them, the space is kept and nothing fills it. Update the multiplexer: herdr 0.7.3 left the space empty, herdr 0.9.5 shows the picture.

> **Boundary:** Claude Code and the multiplexer. Claude Code reports the picture as drawn, so nothing tells the mod to fall back to rows (measured 2026-12-18).

### Two engines can draw the same message

More than one MessageDisplay hook can be registered, and all take effect. The host runs them in sequence, hands EACH the ORIGINAL delta (never its predecessor's output), and puts on screen the LAST defined `displayContent` it collected: the last to answer wins, and an earlier answer, a suppression included, is overwritten wholesale (read off the 2.1.228 binary, 2026-08-11; an earlier note here had the first consuming, which that reading retires). Nothing crosses over: a tag resolves only inside a view its own engine rendered.

The order is still not yours to choose, but which engine CONSUMES no longer follows from it. Each one announces itself on a machine-wide register (its path, its version and the view NAMES it can resolve, one file apiece), and an engine stands aside on a view a strictly newer peer also has: that zone is left exactly as written, decorator and payload, and reaches the newer engine as the model wrote it. So the newest installed engine draws whichever the dispatcher calls first, and a checkout under development wins over a copy a plugin installed months ago without a publish standing between them.

Per ZONE, and that is the whole of it. A view only one engine has is drawn by that engine, with its own templates and its own host's colours, whoever else is registered: standing down for a whole MESSAGE takes every other zone in it down too, and a view nobody left can draw reaches the screen as raw text. Nothing is borrowed and nothing travels: a `.view` stays a file its own engine reads, and a `{{tag}}` stays a colour its own host registered.

Engines carrying the COMPOSITION go one further: the fleet answers each flush with one voice. Every zone is drawn by the engine that owns it, own templates and own colours, spliced into a single answer, so two engines' zones in one message can no longer interleave (the collage measured 2026-08-14, retired the same day). One engine from before the composition on the register sends the whole fleet back to the paragraphs above, collisions included, and the cure is updating that install: the session says so itself, a warning naming each outdated engine by version and path, once per session: printed at a fresh session start where the bookend is wired, and everywhere else (a resumed session, a fleet that mixed mid-session) handed to the model, which relays it in its reply (measured 2026-08-14: the prompt event prints nothing directly, and a resumed start prints under the replayed transcript). One edge worth knowing: a zone whose owner dies mid-message shows as written after a one-second wait, for the whole message, raw once being better than painted twice.

The register's twin needs no register at all: a name an engine's own search path cannot RESOLVE never opens a zone for it. The run streams as prose, nothing is withheld, and the engine says NOTHING for those flushes, so whoever holds the template draws it whatever the dispatcher's order. Before that rule, an engine sharing the version but not the template withheld the zone and re-emitted it raw at the close, a defined answer that overwrote the holder's render whenever it landed later, one message out of a few (measured 2026-08-12: two hooks on this machine ran the repo's engine, which has no `tldr`, beside the plugin's, which does).

Every failure to read that register means DRAW, never a silence: an unreadable directory, a malformed claim, a version that does not parse, a peer whose path is gone, a claim older than an hour. `CC_VIEWS_NO_YIELD` turns the mechanism off for a contributor who wants their own engine to draw regardless, and off means draw for the same reason.

> **Boundary:** Claude Code's dispatcher owns the order, and the engine never reads its settings or its plugin manifests to learn who else is registered. Each engine answers for itself alone, which is the one claim that cannot go out of date. An engine too old to carry this cannot stand down, so it reaches a consumer by one install like any other change.

### A flush nobody answers is drawn by the host, and stays

A hook that answers no `displayContent` hands the delta to Claude Code's own display, and a delta once shown is never retracted. An EMPTY `displayContent` is not that: the host reads any DEFINED value as the delta's replacement and only an OMITTED one as "display the original" (read off the 2.1.228 binary, 2026-08-11), so `""` is the protocol's own suppression and the engine answers every wholly-withheld flush with it. On an incomplete prefix the delta renders ALONE, the engine's own withholding applied, rather than going back to the host with a zone opening in it.

The corollary is the ECHO rule: an answer IDENTICAL to the delta is withheld, and the engine answers null instead. Alone the two spell the same screen, "show the original"; in a chain the identical copy was a DEFINED answer, and the dispatcher keeping the last of those let it replace the render a peer had answered for the same flush (measured 2026-08-12). So prose of an engaged message, a zone left for a newer peer, and a zone this engine cannot resolve are all answered the same way: silence.

What a suppression cannot survive is a PEER LATER IN THE ORDER (see above: the last defined answer wins). And one asymmetry survives the register: a shape one grammar added later, the fence under a decorator say, is not a ZONE to an older engine at all. Malformed to it, it falls through to the BODY and is answered as written, overwriting the newer engine's suppression with the raw fragment. What leaks is worse than its own lines: the fragment's unclosed fence leaves the host's markdown INSIDE a code block, and everything after it in the message renders unstyled, literal stars included (measured 2026-08-11). The cure is never a rule here: it is the newer engine reaching that install.

> **Release rule that follows:** extending the GRAMMAR, any new shape a zone can take, ships to every install running beside this one before a model writes it, or the oldest engine answers the new shape raw over everyone else. A new view NAME costs nothing: to an engine whose search path lacks it the zone never opens, prose streams as prose, and the holder draws it whatever the order.

## Side effects

| Effect | Scope | Boundary |
| --- | --- | --- |
| Markdown around a view shows as plain text | Only messages that engage; the hook contract is per-message and all-or-nothing | Claude Code's contract |
| An interrupted message never reveals what was withheld | That message alone, no final flush ever arrives | Claude Code's dispatcher |
| Headless (`claude -p`) shows plain data | End-to-end checks are manual; everything below `handleMessageDisplay` stays unit-testable | Claude Code: no display to hook |
| A colour the HOST opened is not resumed after an engine span | A code span, chip or bold span sitting inside a sequence the engine did not write; the reset still happens there | Deliberate: the engine tracks its own marks, never arbitrary sequences on the line |
| A backtick or a star a drawn line shows is a lookalike (U+02CB, U+2217), never the character itself | Only what survives resolution as TEXT: a tick a span holds, an orphan, a star the bold pass did not spend. Resolved delimiters were never text at all, and the BODY a block falls through to keeps its own | Claude Code re-reads the drawn message as markdown: a literal pair is a delimiter there, eaten off the very rows the layout had squared, and stars pair ACROSS LINES, slanting whole stretches of a table (both measured 2026-08-11). The engine draws what markdown cannot eat |

## Reference: the collision catalogue

The decorator token is a whole line: `[view:`, a name and its attributes, then `]: #`. The 2.x spelling, `@{view:` to `}`, is still read under the same rule.

| Syntax | Why it cannot match |
| --- | --- |
| `[view:docs](https://...)`, an inline link | Never ends on `]: #` |
| `[view:docs]: https://...`, a link definition pointing somewhere | Its destination is not `#` |
| `[^1]: a footnote`, `[x]: #` | Never reach the prefix |
| `@app.route`, `@Component({...})`, `@media`, `@use` (Python, TS, CSS at-rules) | Never reach either prefix |
| `@{Name='x'}` (PowerShell), `@{$ref}` (Perl) | The reason the 2.x prefix is not shorter; guarded and tested |
| `@{view}` (LESS interpolation) | Rejected by the mandatory colon |

A space after the colon does not break the token: `@{view: x}`, an Objective-C dictionary alone on its line, reads as the view `x`, and draws only where a template of that name resolves.

Parsing the token is not engaging: the line must be alone, the template must resolve, and the payload must be a shape a parser claims. Any one of those failing leaves the zone exactly as written.
