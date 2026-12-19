import * as mermaid2term from "./cc-views-mermaid.mjs";
//#region \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
//#endregion
//#region src/data/marks.ts
const control = (n) => String.fromCharCode(n);
/** A line the framer fills with dashes up to its own width. */
const RULE_MARK = control(1);
/** The hanging-indent boundary: left of it is the prefix a wrapped row blanks. */
const HANG_MARK = control(2);
/** Breaks the tag shape inside a value the MESSAGE supplied, so data cannot style. */
const INERT_MARK = control(3);
/**
* What a span the ENGINE inserted closes on, where `{{/}}` clears: the style the span interrupted comes back. A code
* and not a tag, because a tag needs a NAME the palette answers for and every such name is one a carrier may fill the
* tone slot with, putting the engine's terminator one `tone:` field from a message.
*/
const RESUME_MARK = control(4);
/**
* Where a span the ENGINE inserted BEGINS, which is how its resume knows how far to unwind. A resume ends a FRAME,
* everything opened since this code. Pop one entry instead and the style that comes back is the body's last tag.
*/
const SPAN_MARK = control(5);
/** Where the folded prefix starts PAINTING: left of it goes to bare spaces, tags and all. */
const VOID_MARK = control(6);
/**
* Where a line's closing furniture begins. Drawn whole while the line fits; the moment it folds the tail is dropped and
* every row is squared to the width instead, which is what turns a wrapped band from a staircase into a rectangle.
*/
const TAIL_MARK = control(7);
/**
* Brackets a cell of measured width, at both ends, so the wrapper knows where the columns beside it resume.
*
* Codes 9 to 13 are skipped here and below: JS counts every one of them as whitespace, and a value passes through
* `.trim()` on its way in, so a mark chosen there is a cell that silently loses its rows.
*/
const CELL_MARK = control(8);
/** Between two rows of such a cell. */
const STACK_MARK = control(14);
/** Brackets a FIGURE: an image a picture lays over blank cells, from the row it opens on. */
const FIGURE_MARK = control(15);
const FIGURE_SEP = " ";
const figureOf$1 = ({ cols, rows, uri }) => `${FIGURE_MARK}${cols}${FIGURE_SEP}${rows}${FIGURE_SEP}${uri}${FIGURE_MARK}`;
const FIGURE_RE = new RegExp(`${FIGURE_MARK}(\\d+)${FIGURE_SEP}(\\d+)${FIGURE_SEP}([^${FIGURE_MARK}]*)${FIGURE_MARK}`, "g");
const figureAt = (m) => ({
	cols: Number(m[1]),
	rows: Number(m[2]),
	uri: m[3]
});
/** Brackets the index of a zone a host lays out with elements of its own, standing in the message for the zone. */
const ZONE_MARK = control(16);
const zoneToken = (index) => `${ZONE_MARK}${index}${ZONE_MARK}`;
/** Splits a message on its zone tokens, each index captured between the text around it. */
const ZONE_SPLIT = new RegExp(`${ZONE_MARK}(\\d+)${ZONE_MARK}`);
/** Brackets the gutter between two columns of a row, for a host that lays the columns out with elements of its own. */
const COLUMN_MARK = control(17);
const CONTROL_MARKS = [
	RULE_MARK,
	HANG_MARK,
	INERT_MARK,
	RESUME_MARK,
	SPAN_MARK,
	VOID_MARK,
	TAIL_MARK,
	CELL_MARK,
	STACK_MARK,
	FIGURE_MARK,
	ZONE_MARK,
	COLUMN_MARK
];
/**
* The marks the WRAPPER alone reads, and none of them may reach a terminal: the render strips this list whole once the
* layout is settled. A mark left off it is an invisible code on screen and a width nobody can account for.
*/
const WRAP_MARKS = [
	HANG_MARK,
	VOID_MARK,
	TAIL_MARK,
	CELL_MARK,
	STACK_MARK
];
/**
* Every reserved code OUT of a string, for text arriving from a message. "No message can type one" is a property of the
* keyboard, not of the channel: a payload is JSON, and JSON spells any code point. Dropped rather than escaped, a
* control having no visible text to preserve.
*/
function dropControl(s) {
	return CONTROL_MARKS.reduce((out, m) => out.includes(m) ? out.split(m).join("") : out, s);
}
//#endregion
//#region src/data/markup.ts
/**
* The word the whole language is named on. Everything that spells it DERIVES from here (the fence, the decorator token,
* the file extension, the directory, the env vars), so renaming the language is one edit and no reader is left on the
* old word.
*/
const VIEW = "view";
const VIEWS = `${VIEW}s`;
const CRLF = `\r
`;
/**
* The INFO STRING marking a fence as this engine's own carrier rather than an ordinary code block. It is what tells the
* fence scanner which fences to shield and which one to hand to the block carrier, so the two readings cannot drift.
*/
const BLOCK_INFO = `${VIEW}:`;
/** What an opening fence starts with, and what ENGAGES the pipeline. */
const BLOCK_HINT = `\`\`\`${BLOCK_INFO}`;
/**
* The info string of the ONE ordinary fence a decorator may claim as its payload: a diagram source. It is the word the
* forges already draw, and that is the point: where the hook does not run, the fallback is a diagram that renders
* itself, which no other carrier of this language can promise.
*/
const DIAGRAM_INFO = "mermaid";
/** The info string of a fence whose body is markdown the ENGINE draws to its column, a split's prose side above all. */
const MARKDOWN_INFO = "markdown";
/**
* The decorator spelled as a markdown link definition, which every markdown pass prints as nothing: a client showing
* the raw text (Desktop while it streams, a transcript read back) shows the payload under it and no token.
*/
const DECORATOR_HINT = `[${BLOCK_INFO}`;
const DECORATOR_CLOSE = "]: #";
/**
* The 2.x spelling, still read and taught nowhere. Nothing shorter than `@{view:`: PowerShell writes `@{Name='x'}` and
* Perl writes `@{$ref}`, so a bare `@{` would capture them.
*/
const LEGACY_DECORATOR_HINT = `@{${BLOCK_INFO}`;
/** A template file, and the directory a host keeps its templates in. */
const VIEW_EXT = `.${VIEW}`;
const VIEWS_DIR = VIEWS;
/** The operator-facing names, one prefix so they read as one family. */
/** The root every engine variable derives from, exported so a harness can neutralise the whole family at once. */
const ENV_PREFIX = `CC_${VIEWS.toUpperCase()}_`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${ENV_PREFIX}`;
`${VIEWS}`;
//#endregion
//#region src/carrier/fences.ts
const TICK$1 = "```"[0];
/** Three, and the shortest run that opens anything. Longer runs are how a fence quotes a fence. */
const MIN_RUN = 3;
const INDENT = " 	";
const NL = "\n";
/** The backtick run opening or closing a fence on this line, or null for an ordinary line. */
function runOf(line) {
	let i = 0;
	while (i < line.length && INDENT.includes(line[i])) i++;
	let run = 0;
	while (i + run < line.length && line[i + run] === TICK$1) run++;
	return run < MIN_RUN ? null : {
		run,
		info: line.slice(i + run).trim()
	};
}
/**
* Every OUTERMOST fenced block of a text, in order.
*
* Opens on three or more backticks at the start of a line, closes on a run at least as long carrying NO info string.
* That bareness is what lets a longer fence quote a shorter one. A fence that never closes runs to the end of the text,
* markdown's own reading and what a still-streaming message needs.
*/
function fenceSpans(text) {
	if (!text.includes("```")) return [];
	const spans = [];
	const lines = text.split(NL);
	let offset = 0;
	let open = null;
	for (const line of lines) {
		const next = offset + line.length + 1;
		const fence = runOf(line);
		if (fence !== null) {
			if (open === null) open = {
				at: offset,
				run: fence.run,
				carrier: fence.info.startsWith(BLOCK_INFO)
			};
			else if (fence.run >= open.run && fence.info === "") {
				spans.push({
					start: open.at,
					end: Math.min(next, text.length),
					carrier: open.carrier
				});
				open = null;
			}
		}
		offset = next;
	}
	if (open !== null) spans.push({
		start: open.at,
		end: text.length,
		carrier: open.carrier
	});
	return spans;
}
/** The fence an offset falls inside, or undefined for an offset in the open. */
function fenceAt(spans, offset) {
	return spans.find((s) => offset >= s.start && offset < s.end);
}
//#endregion
//#region src/carrier/scan.ts
const TICK = "```"[0];
const NAME_EOL = String.raw`(\S+)\r?\n`;
const BLOCK_RE = new RegExp(BLOCK_HINT + NAME_EOL + String.raw`([\s\S]*?)\r?\n?` + "```" + String.raw`[ \t]*(?:\n|$)`, "g");
const VIEW_OPEN = new RegExp(BLOCK_HINT + NAME_EOL, "g");
const SPACE$2 = /\s/;
const CR = "\r";
function openingStart(text) {
	const end = text.endsWith(CR) ? text.length - 1 : text.length;
	let run = end;
	while (run > 0 && !SPACE$2.test(text[run - 1])) run--;
	for (let i = run; i < end; i++) {
		if (text[i] !== TICK) continue;
		if (i + BLOCK_HINT.length <= end) {
			if (text.startsWith(BLOCK_HINT, i)) return i;
		} else if (BLOCK_HINT.startsWith(text.slice(i))) return i;
	}
	return -1;
}
function cutUnclosedBlock(text, resolves) {
	let open = -1;
	let bodyStart = -1;
	for (const m of text.matchAll(VIEW_OPEN)) {
		if (resolves !== void 0 && !resolves(m[1])) continue;
		open = m.index;
		bodyStart = m.index + m[0].length;
	}
	if (open !== -1 && !text.slice(bodyStart).includes("```")) return text.slice(0, open);
	const arriving = openingStart(text);
	return arriving === -1 ? text : text.slice(0, arriving);
}
//#endregion
//#region src/data/language.ts
const AT = "@";
const keyword = (name) => AT + name;
const MAP = keyword("map");
const TEXT$1 = keyword("text");
const FIELDS = keyword("fields");
const TONE$1 = keyword("tone");
const BOX = keyword("box");
const HEAD_WORD = "head";
const HEAD = keyword(HEAD_WORD);
const RIGHT = keyword("right");
const FOOT = keyword("foot");
const FRAME = keyword("frame");
const RULE = keyword("rule");
const EACH = keyword("each");
const ASIDE = keyword("aside");
const USE = keyword("use");
const END = keyword("end");
/**
* The one word that changes what a BLOCK'S BODY IS. Every other view reads its body as the flat data format
* (view-data.ts); a template declaring this one says "my body is a diagram source", and the body reaches it drawn, in
* `content`, having been parsed by nobody here.
*/
const DIAGRAM = keyword("diagram");
/** The same change for markdown: the body reaches the template DRAWN to its width, in `content` (src/markdown.ts). */
const MARKDOWN = keyword("markdown");
/** The token that turns @box into a container with NO outline: the body machinery, none of the chrome. */
const BARE = "bare";
/**
* What points an included view at the FIELD holding its data, `@use banner from alert`. A field rather than the
* caller's whole scope, because `banner` and `quote` both spend `content`.
*/
const FROM = "from";
/**
* Where the SHORTER column of an @aside sits against the taller one. Here rather than beside the matcher because a bare
* token is invisible to `check-vocabulary`, whose matcher only sees `@words`, and that is why these three drifted.
*/
const ALIGN_CENTER = "center";
const ALIGNS = [
	ALIGN_CENTER,
	"top",
	"bottom"
];
/** Whether a token an author wrote is one of them, so a near-miss stays a near-miss. */
const isAlign = (token) => ALIGNS.includes(token);
/**
* The fields a PAYLOAD yields. The catalogue derives which payload a view expects FROM the slots it spends, which is
* the only way `banner` and `quote` can be classified at all since neither declares `@fields`.
*/
const FIELD_ROWS = "rows";
const FIELD_LABEL = "label";
const FIELD_CONTENT = "content";
const FIELD_TYPE = "type";
/** The same quote body with its line breaks spent as spaces: what a view drawing ONE band asks for instead. */
const FIELD_FLOW = "flow";
/**
* The row a table payload HEADS its list with. Absent when the header's cells are all blank, the form markdown forces
* on a table that wants no header (`| | |`), and a template's `@head` line then draws nothing.
*/
const FIELD_HEAD = HEAD_WORD;
/**
* The cells BETWEEN the first and the last, which keep their own names because the two ends are anchored: the first
* cell is always `label` and the last always `content`, so a template written for two columns keeps meaning what it
* meant. Numbered from one, `mid1` then `mid2`.
*/
const MIDDLE_STEM = "mid";
const middleField = (n) => MIDDLE_STEM + String(n);
const MIDDLE_FIELDS = Array.from({ length: 6 }, (_, i) => middleField(i + 1));
/** The field a block names a tone CLASS with, outranking its kind. Read with FIELD_TYPE wherever a tone is resolved. */
const FIELD_TONE = "tone";
const PAYLOAD_TABLE = "table";
const PAYLOAD_QUOTE = "quote";
/**
* The third shape, and the one NEVER derived: a fence is claimed by a template declaring @diagram, nothing else, so it
* stays out of PAYLOAD_FIELDS below and no view can score its way into one.
*/
const PAYLOAD_FENCE = "fence";
/** A ```markdown fence: claimed by a template declaring @markdown, and like the diagram's never derived. */
const PAYLOAD_MARKDOWN = "markdown";
/**
* The view that draws no payload of its own: the two zones written under its decorator, side by side. The CARRIER reads
* it by name, before any template loads, so the word lives here and nowhere else.
*/
const SPLIT_VIEW = "split";
/**
* The view that floats ONE zone and flows what the message writes after it into the column at its right, while it fits
* under the zone's height. Read by name in the carrier, as the split is.
*/
const ASIDE_VIEW = "aside";
/** The view a split side takes when it carries no decorator of its own, by the shape it was written in. */
const BARE_SIDE_VIEWS = {
	[PAYLOAD_FENCE]: "mermaid",
	[PAYLOAD_QUOTE]: "quote",
	[PAYLOAD_MARKDOWN]: "markdown"
};
/** Which shape yields which fields. Spending one of them is what says a view expects that payload. */
const PAYLOAD_FIELDS = {
	[PAYLOAD_TABLE]: [
		FIELD_ROWS,
		FIELD_HEAD,
		FIELD_LABEL,
		...MIDDLE_FIELDS,
		FIELD_CONTENT
	],
	[PAYLOAD_QUOTE]: [
		FIELD_CONTENT,
		FIELD_FLOW,
		FIELD_TYPE
	]
};
/** A directive stripped of its `@`. Its closer derives from it, and so does the name of the region an opener opens. */
const stem = (word) => word.slice(1);
const closes = (open) => END + stem(open);
const ENDBOX = closes(BOX);
const ENDASIDE = closes(ASIDE);
/** Any run of whitespace, so a template may align its declarations in columns and still parse. */
const TOKEN_SEP = /\s+/;
/**
* The declarations an @each may carry. One table, so the matcher that READS a declaration, the scan that measures the
* label column and the strip that decides whether anything is LEFT OVER cannot drift apart.
*/
const LABEL = "label";
const BULLET$1 = "bullet";
const QUOTED = String.raw`"([^"]*)"`;
const FRACTION = String.raw`"(\d+)\/([1-9]\d*)"`;
const DECLS = {
	[LABEL]: QUOTED,
	[BULLET$1]: QUOTED,
	["cap"]: FRACTION
};
const declSource = (name) => String.raw`[ \t]${name}${"="}${DECLS[name]}`;
/**
* One `<key>="<value>"` pair of an @text table. QUOTED where @map's pairs are not: a tag name has no space in it, so
* @map splits its tail on whitespace, while reusing that splitter here would cut `"⚠ WARNING"` at its first space.
*/
const TEXT_PAIR = String.raw`([^\s${"="}]+)${"="}${QUOTED}`;
/**
* The KIND marker a decorated blockquote may open with, `[!WARNING]`. ONE uppercase run, and the narrowness is the
* point: the moment a space is legal, `[!THE BUILD FAILED ON NODE 20]` is the same shape and the marker has become the
* label slot a template's table exists to remove. Anything wider stays the first line of the content.
*/
const MARKER_TOKEN = String.raw`[A-Z][A-Z0-9_-]*`;
const MARKER_SOURCE = String.raw`\[!(${MARKER_TOKEN})\]`;
const LABEL_REF = "#label";
const BULLET_REF = "#bullet";
const HANG_REF = "#hang";
const FOLD_REF = "#fold";
const TAIL_REF = "#tail";
const ENGINE_REF = "#engine";
//#endregion
//#region src/platform/platform.ts
let installed;
function install(platform) {
	installed = platform;
}
function platform() {
	if (installed === void 0) throw new Error("cc-views: no platform installed, an edge must install one first");
	return installed;
}
/** A solidus join, which Node's own path functions and every sandbox read alike. */
const join = (dir, file) => (dir.endsWith(SEP) ? dir : dir + SEP) + file;
const SEP = "/";
const EXT_SPAN = {
	["5"]: 3,
	["2"]: 5
};
const SGR = /^\x1b\[([0-9;]*)m$/;
const CUBE_FIRST = 16;
const CUBE_SIDE = 6;
const CUBE_LEVELS = [
	0,
	95,
	135,
	175,
	215,
	255
];
const RAMP_FIRST = 232;
const RAMP_BASE = 8;
const RAMP_STEP = 10;
const INDEX_LAST = 255;
/** The RGB an index names, or undefined for a theme slot (0..15) and anything off the table. */
function indexRgb(n) {
	if (!Number.isInteger(n) || n < CUBE_FIRST || n > INDEX_LAST) return void 0;
	if (n >= RAMP_FIRST) {
		const v = RAMP_BASE + (n - RAMP_FIRST) * RAMP_STEP;
		return [
			v,
			v,
			v
		];
	}
	const i = n - CUBE_FIRST;
	return [
		2,
		1,
		0
	].map((p) => CUBE_LEVELS[Math.floor(i / CUBE_SIDE ** p) % CUBE_SIDE]);
}
//#endregion
//#region src/data/theme.ts
/** What the host itself falls back to, so an engine that knows nothing draws what the host draws. */
const DEFAULT_THEME = "dark";
const LIGHT_SIDE = "light";
const SIDE_SEP = "-";
const isLight = (theme) => theme.split(SIDE_SEP)[0] === LIGHT_SIDE;
/**
* The same theme on the OTHER side, its variant kept: a colour drawn on a fill that opposes the terminal needs the
* value the host would have used had the terminal been that way round. Tabled rather than spelled from the name, so the
* type proves the pairing is total.
*/
const COUNTERPART = {
	light: "dark",
	"light-ansi": "dark-ansi",
	"light-daltonized": "dark-daltonized",
	dark: "light",
	"dark-ansi": "light-ansi",
	"dark-daltonized": "light-daltonized"
};
const counterpart = (theme) => COUNTERPART[theme];
const DARK_SLOT_LAST = 6;
const DARK_SLOT_GREY = 8;
/**
* Whether a base-sixteen SLOT is on the dark side, read exactly as the host reads it. Exported because the same
* question is asked of an ink written as a slot, whose pixels belong to the theme and can never be measured.
*/
const slotIsDark = (slot) => slot <= DARK_SLOT_LAST || slot === DARK_SLOT_GREY;
//#endregion
//#region node_modules/.pnpm/@tayomi+utils@0.3.0/node_modules/@tayomi/utils/dist/ansi/sgr.js
/** ESC, built unambiguously (no literal control byte in source). */
const E = String.fromCharCode(27);
/** One SGR sequence: `sgr('1;38;5;208')` is bold orange. Consumers name their own accents with it. */
const sgr = (code) => `${E}[${code}m`;
sgr("0");
sgr("1");
sgr("2");
/**
* An SGR sequence already on a line. Zero columns wide, so every measure strips it first. Global:
* a caller that walks with exec() owns the lastIndex it leaves behind.
*/
const ANSI_RE = /\x1b\[[0-9;]*m/g;
//#endregion
//#region src/style.ts
const R = `[0m`;
const LEADING_BLANK_RE = /^[ \t]/;
/**
* A drawing opening on a blank, held there. The host trims the head of every paragraph, so a first row centred in its
* column lost its indent (measured 2026-10-21); a reset is no blank and costs no column.
*/
const holdLeadingBlank = (s) => LEADING_BLANK_RE.test(s) ? R + s : s;
/** The one tag name that is not a word, and the only one that CLOSES. */
const RESET_NAME = "/";
const CODE = "code";
const SPACE$1 = " ";
/** A NaN would spell the word into the sequence, so it takes the floor. */
const BYTE_LAST = 255;
const byte = (n) => Number.isNaN(n) ? 0 : Math.min(BYTE_LAST, Math.max(0, Math.round(n)));
/** A colour named by its 256-palette INDEX. `0..15` is accepted though it names a THEME slot and derives no chip. */
const ansi256 = (n) => `[38;5;${byte(n)}m`;
const rgb = (r, g, b) => `[38;2;${byte(r)};${byte(g)};${byte(b)}m`;
const CUBE_BLACK = 16;
const CUBE_WHITE = 231;
/** Ink and fill in one sequence, so the pair can only ever be swapped together. */
const pill = (ink, fill) => `[1;38;5;${byte(ink)};48;5;${byte(fill)}m`;
const BASE = {
	[RESET_NAME]: R,
	b: `[1m`,
	dim: `[2m`,
	red: `[1;31m`,
	green: `[1;32m`,
	yellow: `[1;33m`,
	blue: `[1;34m`,
	magenta: `[1;35m`,
	cyan: `[1;36m`,
	orange: ansi256(208),
	gold: ansi256(220),
	purple: ansi256(141),
	violet: ansi256(135),
	pink: ansi256(211),
	teal: ansi256(37),
	aqua: ansi256(44),
	lime: ansi256(154),
	brown: ansi256(130),
	navy: ansi256(25),
	salmon: ansi256(209),
	mint: ansi256(121)
};
/** Built on the first sided read (sided, below): nothing here may ask the platform while a module loads. */
let SIDED;
const CHANNEL_MAX = 255;
const SRGB_KNEE = .03928;
const SRGB_SLOPE = 12.92;
const SRGB_OFFSET = .055;
const SRGB_GAMMA = 2.4;
const LUMA = [
	.2126,
	.7152,
	.0722
];
const CONTRAST_FLOOR = .05;
const INK_DARK = "30";
const INK_LIGHT = "97";
function luminance(rgb) {
	const linear = (c) => {
		const s = c / CHANNEL_MAX;
		return s <= SRGB_KNEE ? s / SRGB_SLOPE : ((s + SRGB_OFFSET) / 1.055) ** SRGB_GAMMA;
	};
	return LUMA.reduce((sum, w, i) => sum + w * linear(rgb[i]), 0);
}
/** WCAG, and the one ratio in this module: an ink choice and a legibility test that disagreed would be two thresholds. */
function contrast(a, b) {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + CONTRAST_FLOOR) / (lo + CONTRAST_FLOOR);
}
const BLACK$1 = [
	0,
	0,
	0
];
const WHITE$1 = [
	CHANNEL_MAX,
	CHANNEL_MAX,
	CHANNEL_MAX
];
/** The ink that contrasts MORE against a colour, which is the only choice a chip makes. */
const inkOn = (rgb) => contrast(rgb, BLACK$1) > contrast(rgb, WHITE$1) ? INK_DARK : INK_LIGHT;
/** Asked of inkOn so no second threshold can disagree with it. */
const colourIsLight = (rgb) => inkOn(rgb) === INK_DARK;
const RED_CHIP = `[1;97;41m`;
const GREEN_CHIP = `[1;30;42m`;
const YELLOW_CHIP = `[1;30;43m`;
const CYAN_CHIP = `[1;30;46m`;
const BLUE_FILL = 20;
const MAGENTA_FILL = 127;
/** Through the same door every derived chip goes through, so no ink here is declared where one could be measured. */
const indexChip = (n) => chipOf(ansi256(n)) ?? sided().tags.chip;
const BLUE_CHIP = indexChip(BLUE_FILL);
const MAGENTA_CHIP = indexChip(MAGENTA_FILL);
const GREY_CHIP = `[30;48;5;250m`;
const NEUTRAL = BASE.cyan;
const CODE_INK = {
	light: rgb(87, 105, 247),
	"light-ansi": `[34m`,
	"light-daltonized": rgb(51, 102, 255),
	dark: rgb(177, 185, 249),
	"dark-ansi": `[94m`,
	"dark-daltonized": rgb(153, 204, 255)
};
const BG = "_bg";
const CAP = "_cap";
const TONE = "tone";
const TONE_BG = "tone_bg";
const TONE_CAP = "tone_cap";
const TAGS = {
	...BASE,
	pass: BASE.green,
	warn: BASE.yellow,
	fail: BASE.red,
	high: `[91m`,
	med: BASE.orange,
	low: BASE.dim,
	key: NEUTRAL,
	warning: BASE.yellow,
	error: BASE.red,
	success: BASE.green,
	info: NEUTRAL,
	note: BASE.blue,
	tip: BASE.green,
	important: BASE.purple,
	caution: BASE.red,
	box_rule: `[38;5;238m`,
	pass_bg: GREEN_CHIP,
	warn_bg: YELLOW_CHIP,
	fail_bg: RED_CHIP,
	high_bg: RED_CHIP,
	low_bg: GREY_CHIP,
	warning_bg: YELLOW_CHIP,
	error_bg: RED_CHIP,
	success_bg: GREEN_CHIP,
	info_bg: CYAN_CHIP,
	note_bg: BLUE_CHIP,
	tip_bg: GREEN_CHIP,
	caution_bg: RED_CHIP,
	red_bg: RED_CHIP,
	green_bg: GREEN_CHIP,
	yellow_bg: YELLOW_CHIP,
	blue_bg: BLUE_CHIP,
	magenta_bg: MAGENTA_CHIP,
	cyan_bg: CYAN_CHIP,
	key_bg: CYAN_CHIP,
	dim_bg: GREY_CHIP,
	[TONE]: NEUTRAL
};
function sidedFor(theme) {
	const light = isLight(theme);
	const codeOnLight = CODE_INK[light ? theme : counterpart(theme)];
	const codeOnDark = CODE_INK[light ? counterpart(theme) : theme];
	const chip = light ? pill(CUBE_WHITE, CUBE_BLACK) : pill(CUBE_BLACK, CUBE_WHITE);
	return {
		light,
		codeOnLight,
		codeOnDark,
		tags: {
			chip,
			[CODE]: light ? codeOnLight : codeOnDark,
			title: chip,
			box_title: light ? BASE.b : `[1;97m`,
			chip_bg: chip,
			title_bg: chip,
			[TONE_BG]: chip
		}
	};
}
/** Asked ONCE, on the first sided colour drawn: a hook lives the length of one message and the answer costs disk. */
const sided = () => SIDED ??= sidedFor(platform().theme());
/** The names that wait on the side, read off any one side's table: every other name resolves while a module loads. */
const SIDED_NAMES = new Set(Object.keys(sidedFor(DEFAULT_THEME).tags));
/** The delimiters are regex punctuation, so a pattern quoting one must escape it. */
const BRACE_CHAR = /[{}]/g;
/** `$&` is the character that matched, handed back behind its backslash. */
const ESCAPED = String.raw`\$&`;
const brace = (s) => s.replace(BRACE_CHAR, ESCAPED);
const NAME_SOURCE = String.raw`\w+`;
const ANY_NAME = `${`\\${RESET_NAME}`}|${NAME_SOURCE}`;
/** The tag shape as a group-free pattern SOURCE, for a caller composing a regex of its own (the wrapper splits on it). */
const TAG_SOURCE = brace("{{") + `(?:${ANY_NAME})` + brace("}}");
/** One NAMED tag's literal shape, for the same kind of caller. */
const tagSource = (name) => brace(tagMark(name));
const TAG_PATTERN = brace("{{") + `(${ANY_NAME})` + brace("}}");
const IS_NAME = new RegExp(`^${NAME_SOURCE}$`);
const tagRe = (flags) => new RegExp(TAG_PATTERN, flags);
const TAG_RE = tagRe("g");
function tagMark(name) {
	return "{{" + name + "}}";
}
const RESET_MARK = tagMark(RESET_NAME);
/** The blank a chip puts on each side of its label, derived here because the measurer has to RESERVE it. */
const CHIP_PAD = " ";
/** A filled chip around a label the caller has already padded to its column. */
function chip(tag, label) {
	return `${spanOpen(tag)}${CHIP_PAD}${label}${CHIP_PAD}${spanClose(tag)}`;
}
/**
* How a span the ENGINE inserted BEGINS. The mark is the only thing separating the span's frame from what the line had
* already opened.
*/
function spanOpen(tag) {
	return SPAN_MARK + tagMark(tag);
}
/**
* How a span the ENGINE inserted TERMINATES. A resume closes exactly the tag its span opened, so it is right only where
* that opener is a name the palette answers for: an unknown `@map` word leaves the opener as TEXT, and a resume would
* then close the style the span sits IN. That span clears instead.
*/
function spanClose(tag) {
	return isTag(tag) ? RESUME_MARK : RESET_MARK;
}
const STAR = `\\*`;
const BOLD_SPAN_RE = new RegExp(`${STAR}${STAR}([^*\\n]+)${STAR}${STAR}`, "g");
const BOLD_TAG = "b";
/**
* Message text becoming a SCOPE VALUE, one of the two neutralising seams (docs/architecture/architecture.md).
* Neutralised FIRST, styled second: both end up in one string, so the ORDER is the whole guarantee.
*/
function inertText(raw) {
	return inert(raw.trim()).replace(BOLD_SPAN_RE, `${spanOpen(BOLD_TAG)}$1${spanClose(BOLD_TAG)}`);
}
function inert(s) {
	const b = "{{"[0];
	const text = dropControl(s);
	return text.includes(b) ? text.split(b).join(b + INERT_MARK) : text;
}
function dropInert(s) {
	return s.split(INERT_MARK).join("");
}
const TAG_AT = tagRe("y");
const LOCAL_PART = "A-Za-z0-9._+\\-";
const EMAIL = `[${LOCAL_PART}]*@[A-Za-z0-9_\\-]+(?:\\.[A-Za-z0-9_\\-]*[A-Za-z0-9])+(?![\\-_])`;
const OPEN_AHEAD_RE = new RegExp(`([^${LOCAL_PART}@\\r\\n])((?:${ANSI_RE.source})+)(?=${EMAIL})`, "gu");
const OPEN_AFTER_RE = new RegExp(`((?:${ANSI_RE.source})+)(${EMAIL})`, "g");
/**
* No sequence glued to a run Claude Code links as an email. Its markdown (marked's GFM autolink) would start the
* address inside the escape: the escape is cut, printed as `[38;2;…m`, and pushes the frame out (measured 2026-10-22
* on `@2.8.1`, 2026-10-24 on `name@domain.com`). An URL never cuts one: marked starts it at `http`, `ftp` or
* `www.`, after the sequence. Claude Code draws a link in its own style, so the address never shows the ink anyway.
*
* The sequence opens one character earlier when one stands ahead that no address holds: a blank costs nothing, any
* other character takes the ink. Otherwise, at the start of a line, behind a letter of an address, or for a fill that
* would paint the character ahead, it opens right after the address. Either way the sequence ends behind a character
* no address holds, and costs no column.
*/
function unglueAutolinks(s) {
	return s.replace(OPEN_AHEAD_RE, (glued, ahead, run) => (run.match(ANSI_RE) ?? []).some((seq) => capOf(seq) !== void 0) ? glued : run + ahead).replace(OPEN_AFTER_RE, (_glued, run, email) => email + run);
}
const SPAN_STOP = `
${CELL_MARK}${STACK_MARK}`;
const CODE_RE = new RegExp(String.raw`(?<!${"`"})(${"`"}+)(?!${"`"})([^${SPAN_STOP}]+?)(?<!${"`"})\1(?!${"`"})`, "g");
function padded(text) {
	return text.startsWith(SPACE$1) && text.endsWith(SPACE$1) && text.trim() !== "";
}
/** The spans of `s`, in order and never overlapping: the one reading of the line every reader below shares. */
function codeSpans(s) {
	const out = [];
	for (const m of s.matchAll(CODE_RE)) {
		const at = m.index ?? 0;
		const run = m[1];
		const end = at + m[0].length;
		const pad = padded(m[2]) ? 1 : 0;
		out.push({
			at,
			textAt: at + run.length + pad,
			textEnd: end - run.length - pad,
			end,
			run
		});
	}
	return out;
}
/**
* Every span of `s`, its own TEXT handed to `f` and the delimiters gone. The one place that knows where a span begins
* and ends, so the measurer, the wrapper and the two renderers cannot grow four opinions about it.
*/
function overCode(s, f) {
	let out = "";
	let i = 0;
	for (const sp of codeSpans(s)) {
		out += s.slice(i, sp.at) + f(s.slice(sp.textAt, sp.textEnd));
		i = sp.end;
	}
	return out + s.slice(i);
}
const EXTENDED = {};
/**
* The foreground painting a chip's BACKGROUND colour, derived so a cap cannot drift from its chip. `1;36` and `46` name
* one palette entry and still disagree on screen: bold promotes a base-sixteen foreground, nothing promotes a fill.
*/
function capOf(seq) {
	const m = SGR.exec(seq);
	if (m == null) return void 0;
	const p = m[1].split(";");
	for (let i = 0; i < p.length;) {
		const n = Number(p[i]);
		if (n === 48 || n === 38) {
			const span = EXT_SPAN[p[i + 1]] ?? 0;
			if (span === 0 || i + span > p.length) return void 0;
			if (n === 48) return `[38;${p.slice(i + 1, i + span).join(";")}m`;
			i += span;
			continue;
		}
		if (n >= 40 && n <= 47 || n >= 100 && n <= 107) return `[${n - 10}m`;
		i += 1;
	}
}
const CODE_TARGET = 4.5;
const CODE_STEP = .85;
const CODE_STEPS = 16;
/**
* The host's code colour, pushed until it is legible ON a given fill.
*
* The hue is what makes a span read as code, so it is the one thing kept: every channel moves by the SAME factor
* toward black or toward white. Only inside a fill, and that is the whole justification for touching a value read from
* the host's own theme: on the terminal a view's span sits beside the host's own line and must match it exactly, where
* on a band the host has nothing to match.
*/
function legibleOn(ink, fill) {
	const toward = colourIsLight(fill) ? 0 : CHANNEL_MAX;
	let out = ink;
	for (let n = 0; n < CODE_STEPS && contrast(out, fill) < CODE_TARGET; n++) out = out.map((c) => Math.round(toward + (c - toward) * CODE_STEP));
	return out;
}
/**
* Which side the fill of a chip sits on. Read off the INK, not the fill: half the chips fill with a base-sixteen slot
* whose pixels belong to the theme, and the ink beside it is the verdict already reached about that fill.
*/
function fillIsLight(seq) {
	const m = SGR.exec(seq);
	if (m == null) return void 0;
	const p = m[1].split(";");
	for (let i = 0; i < p.length;) {
		const n = Number(p[i]);
		if (n === 38 || n === 48) {
			const span = EXT_SPAN[p[i + 1]] ?? 0;
			if (span === 0 || i + span > p.length) return void 0;
			if (n === 38) {
				const body = p.slice(i + 1, i + span);
				const ink = body[0] === "5" ? indexRgb(Number(body[1])) : body.slice(1).map(Number);
				if (ink == null || ink.some((c) => !Number.isInteger(c))) return void 0;
				return !colourIsLight(ink);
			}
			i += span;
			continue;
		}
		const base = n >= 30 && n <= 37;
		const bright = n >= 90 && n <= 97;
		if (base || bright) return slotIsDark(bright ? n - 90 + 8 : n - 30);
		i += 1;
	}
}
/**
* The PIXELS an extended colour names, ink or fill, undefined where the sequence names a base-sixteen slot instead:
* those belong to the theme, and a colour nothing can read is a colour nothing can be measured against.
*/
function extRgb(seq, which) {
	const m = SGR.exec(seq);
	if (m == null) return void 0;
	const p = m[1].split(";");
	for (let i = 0; i < p.length;) {
		const n = Number(p[i]);
		if (n !== 38 && n !== 48) {
			i += 1;
			continue;
		}
		const span = EXT_SPAN[p[i + 1]] ?? 0;
		if (span === 0 || i + span > p.length) return void 0;
		if (n === which) {
			const body = p.slice(i + 1, i + span);
			const c = body[0] === "5" ? indexRgb(Number(body[1])) : body.slice(1).map(Number);
			return c != null && c.every((v) => Number.isInteger(v)) ? c : void 0;
		}
		i += span;
	}
}
/**
* The chip filling with a foreground's own colour, undefined where the sequence does not name its pixels (a
* base-sixteen slot is whatever the THEME paints). One that already fills derives nothing: reading `chip`'s foreground
* would hand back a BLACK band.
*/
function chipOf(seq) {
	if (capOf(seq) !== void 0) return void 0;
	const m = SGR.exec(seq);
	if (m == null) return void 0;
	const p = m[1].split(";");
	for (let i = 0; i < p.length;) {
		if (Number(p[i]) !== 38) {
			i += 1;
			continue;
		}
		const span = EXT_SPAN[p[i + 1]] ?? 0;
		if (span === 0 || i + span > p.length) return void 0;
		const body = p.slice(i + 1, i + span);
		const rgb = body[0] === "5" ? indexRgb(Number(body[1])) : body.slice(1).map(Number);
		if (rgb == null || rgb.some((c) => !Number.isInteger(c))) return void 0;
		return `[1;${inkOn(rgb)};48;${body.join(";")}m`;
	}
}
/**
* `<class>_bg` and `<class>_cap`, derived on demand so no pair can drift and a host registering ONE colour gets all
* three names. The table still wins where it declares a chip, which is how the base-sixteen colours keep their ink.
*/
function derivedTag(name) {
	if (name.endsWith(CAP)) {
		const filled = resolveTag(name.slice(0, -4) + BG);
		return filled == null ? void 0 : capOf(filled);
	}
	if (name.endsWith(BG)) {
		const colour = resolveTag(name.slice(0, -3));
		return colour == null ? void 0 : chipOf(colour);
	}
}
function baseOf(name) {
	if (name.endsWith(CAP)) return name.slice(0, -4);
	if (name.endsWith(BG)) return name.slice(0, -3);
}
function resolveTag(name) {
	if (Object.prototype.hasOwnProperty.call(EXTENDED, name)) return EXTENDED[name];
	const base = baseOf(name);
	if (base != null && Object.prototype.hasOwnProperty.call(EXTENDED, base)) {
		const derived = derivedTag(name);
		if (derived !== void 0) return derived;
	}
	if (Object.prototype.hasOwnProperty.call(TAGS, name)) return TAGS[name];
	if (SIDED_NAMES.has(name)) return sided().tags[name];
	return derivedTag(name);
}
/**
* Extend the palette with a host's tags. TOTAL: a throw here once killed a whole host's display, silently, when the
* engine later claimed a name the host already used. The LAST registration wins.
*/
function extendTags(extra) {
	const report = {
		shadowed: [],
		skipped: []
	};
	for (const [name, seq] of Object.entries(extra)) {
		if (!IS_NAME.test(name)) {
			report.skipped.push(name);
			continue;
		}
		const current = resolveTag(name);
		if (current === seq) continue;
		if (current !== void 0) report.shadowed.push(name);
		EXTENDED[name] = seq;
	}
	return report;
}
function isTag(name) {
	return resolveTag(name) !== void 0;
}
/**
* What a walk has stepped over and not yet closed, innermost LAST: tag names, and the span boundaries between them. A
* boundary rides the same stack because the two interleave: what a resume unwinds is a RANGE of it.
*/
function trackTag(open, name) {
	if (name === RESET_NAME) open.length = 0;
	else open.push(name);
}
/**
* What a resume ends: the FRAME its span opened, never one entry. With no boundary on the stack the frame is the whole
* stack, which is a resume reaching a line no span of the engine's had opened.
*/
function popSpan(open) {
	while (open.length) if (open.pop() === SPAN_MARK) return;
}
/**
* The surface a span is drawn ON: the innermost open tag that FILLS, or undefined where the line stands on the terminal
* itself. Innermost first, because a band inside a band is the one the reader actually sees.
*/
function surface(open) {
	for (let i = open.length - 1; i >= 0; i--) {
		const name = open[i];
		if (name === SPAN_MARK) continue;
		const seq = resolveTag(name);
		if (seq === void 0 || capOf(seq) === void 0) continue;
		return seq;
	}
}
/**
* A tag resolved WHERE it is written. `code` is the only name that needs it: it is the host's own value for the surface
* underneath, and the surface is only knowable from the stack. A host that shadowed the name owns it outright.
*
* Two questions of the surface, not one. Its SIDE picks which of the host's two code colours to start from, and that
* alone left every saturated band under 2:1 (violet at 1.24) because neither value was ever measured against the fill
* it landed on. Its PIXELS then push that colour until it is legible, where they are knowable at all.
*/
function resolveOpen(name, open) {
	if (name !== CODE || Object.prototype.hasOwnProperty.call(EXTENDED, CODE)) return resolveTag(name);
	const seq = surface(open);
	const side = seq === void 0 ? void 0 : fillIsLight(seq);
	const { light, codeOnLight, codeOnDark } = sided();
	const base = side ?? light ? codeOnLight : codeOnDark;
	const fill = seq === void 0 ? void 0 : extRgb(seq, 48);
	const ink = fill === void 0 ? void 0 : extRgb(base, 38);
	if (ink === void 0 || fill === void 0) return base;
	const [r, g, b] = legibleOn(ink, fill);
	return rgb(r, g, b);
}
/**
* The reset is not a formality: `dim` is an ATTRIBUTE, so re-emitting it over the foreground a code span set would
* leave the code colour underneath.
*/
function resumeTags(open) {
	popSpan(open);
	return open.reduce((seq, name) => seq + (resolveOpen(name, open) ?? ""), R);
}
/**
* A CUT sealed so the row gets its style back: one resume ends a FRAME, so what is written is the number of frames left
* half-open, never of entries. The cut opens one of its own, or the bare tags a value wrote would find no boundary and
* unwind the ROW's tags with the cell's.
*/
function closeCut(cut, open) {
	if (open.length === 0) return cut;
	const rest = [SPAN_MARK, ...open];
	let frames = 0;
	while (rest.length) {
		popSpan(rest);
		frames += 1;
	}
	return SPAN_MARK + cut + RESUME_MARK.repeat(frames);
}
const MARKUP_RE = new RegExp(`${TAG_PATTERN}|${RESUME_MARK}|${SPAN_MARK}`, "g");
function renderTags(s) {
	const open = [];
	return s.replace(MARKUP_RE, (m, name) => {
		if (m === SPAN_MARK) {
			trackTag(open, m);
			return "";
		}
		if (name === void 0) return resumeTags(open);
		const seq = resolveOpen(name, open);
		if (seq === void 0) return m;
		trackTag(open, name);
		return seq;
	});
}
/**
* The class a render spends: the first name of the chain the palette knows, or undefined for the neutral. An unknown
* name falls THROUGH instead of blanking the slot, so a typo in a carrier costs a colour and not the render.
*/
function toneClass(...names) {
	for (const name of names) if (name != null && name !== "" && isTag(name)) return name;
}
/**
* Fill the tone slot. All three stay TAGS, so a width measured before this ran still holds. Rewritten by split/join
* rather than by a regex built from `cls`, which reaches this from a message.
*
* The SURFACE slots fall back to the neutral pill, and the foreground slot alone keeps the class. A chip is asked for
* where a template needs pixels to draw on, and a class naming none (`b` is a weight, `box_title` a base-sixteen slot)
* cannot supply them: sent to its own foreground, as they were, a band came out as two white half-circles around
* nothing, which is the "edges of nothing" the palette warns about, drawn. The neutral is the palette's own answer for
* a surface with no colour opinion, and it turns over with the terminal, so the band is a band on either screen.
*/
function fillTone(s, cls) {
	if (cls == null) return s;
	const bg = isTag(cls + BG) ? cls + BG : "chip_bg";
	const cap = isTag(cls + CAP) ? cls + CAP : "chip_cap";
	return s.split(tagMark(TONE_CAP)).join(tagMark(cap)).split(tagMark(TONE_BG)).join(tagMark(bg)).split(tagMark(TONE)).join(tagMark(cls));
}
const inertMarkdown = (s) => s.split("`").join("ˋ").split("*").join("∗");
const LIST_OPENER_RE$1 = new RegExp(`^(${SPACE$1}{0,3})(?:(\\d{1,9})\\.|\\-)(?=${SPACE$1}|$)`, "gm");
/** Every drawn line opening with an ordered or bullet list marker, its punctuation swapped for a lookalike. */
function inertListOpeners(s) {
	return s.replace(LIST_OPENER_RE$1, (_, lead, digits) => digits === void 0 ? lead + "‐" : lead + digits + "․");
}
/**
* Code spans as MARKS. It runs BEFORE fillTone and renderTags, so the style a span interrupts is still an unresolved
* mark here and, where it is the tone slot, not yet even a colour: the terminator cannot be a sequence.
*/
function markCode(s) {
	return inertMarkdown(overCode(s, (x) => `${spanOpen(CODE)}${x}${spanClose(CODE)}`));
}
//#endregion
//#region src/host-markdown.ts
/** Each character the parser reads as markup, and the one-column lookalike that says nothing to it. */
const INERT = {
	"*": "∗",
	"`": "ˋ",
	"-": "‐",
	".": "․",
	_: "ˍ",
	"~": "˜",
	"<": "‹",
	">": "›",
	"]": "⁆",
	"\\": "⧵",
	"#": "♯",
	"+": "˖",
	"|": "∣",
	"=": "꞊",
	")": "❩",
	":": "꞉"
};
const PLAIN_BLOCKS = /* @__PURE__ */ new Set(["paragraph", "space"]);
const PLAIN_INLINES = /* @__PURE__ */ new Set(["text", "br"]);
const LIST_OPENER_RE = /^( {0,3})([-+*]|\d{1,9}[.)])(?=[ \t]|$)/gm;
const QUOTE_OPENER_RE = /^( {0,3})(>)/gm;
const HEADING_OPENER_RE = /^( {0,3})(#{1,6})(?=[ \t]|$)/gm;
const UNDERLINE_RE = /^( {0,3})([-=*_][-=*_ \t]*)$/gm;
const FENCE_RE$1 = /^( {0,3})(`{3,}|~{3,})/gm;
const CODE_INDENT_RE = /^(?=[ \t])/gm;
const ANSI_PART_RE = new RegExp(`(${ANSI_RE.source})`);
/** Every character of `chars` in `s` swapped for its lookalike, the escape sequences left whole. */
function swap(s, chars) {
	return s.split(ANSI_PART_RE).map((part, i) => i % 2 === 1 ? part : [...part].map((c) => chars.includes(c) ? INERT[c] ?? c : c).join("")).join("");
}
/** The opener of each line a block construct starts, its markup swapped. */
function swapOpeners(s, re) {
	return s.replace(re, (_whole, lead, marker) => lead + swap(marker, marker));
}
/** A link the parser found where the text already reads as one, an email or a URL: printed whole, it is plain. */
function isBareLink(token) {
	return token.type === "link" && token.text === token.raw;
}
/** The same raw, inert to the parser, for a token it would restyle. */
function inertRaw(token) {
	const raw = token.raw;
	switch (token.type) {
		case "em":
		case "strong": return swap(raw, "*_");
		case "del": return swap(raw, "~");
		case "codespan": return swap(raw, "`");
		case "link":
		case "image": return swap(raw, raw.startsWith("<") ? "<" : "]");
		case "escape": return swap(raw, "\\");
		case "html": return swap(raw, "<");
		case "heading": return swapOpeners(swapOpeners(raw, HEADING_OPENER_RE), UNDERLINE_RE);
		case "hr": return swapOpeners(raw, UNDERLINE_RE);
		case "blockquote": return swapOpeners(raw, QUOTE_OPENER_RE);
		case "list": return swapOpeners(raw, LIST_OPENER_RE);
		case "code": return raw.startsWith(" ") || raw.startsWith("	") ? raw.replace(CODE_INDENT_RE, R) : swapOpeners(raw, FENCE_RE$1);
		case "table": return swap(raw, "|");
		case "def": return swap(raw, "]");
		default: return swap(raw, Object.keys(INERT).join(""));
	}
}
const TRAILING_ANSI_RE = new RegExp(`^([^\\x1b]*)((?:${ANSI_RE.source})+)$`);
const URL_OPENER_RE = /^((?:https?|ftp)(?=:)|www(?=\.))(.)/i;
const ESC = "\x1B";
const BLANK$1 = " ";
/** A URL the parser would not link: the colon of its scheme, or the dot after its www, swapped. */
function inertUrl(raw) {
	return raw.replace(URL_OPENER_RE, (_whole, opener, mark) => opener + swap(mark, mark));
}
/** Where each token the parser would restyle sits in `src`, and what it becomes. */
function editsOf(tokens, src, base, plain) {
	const edits = [];
	let cursor = 0;
	for (const token of tokens) {
		const at = src.indexOf(token.raw, cursor);
		if (at < 0) continue;
		cursor = at + token.raw.length;
		if (token.type === "paragraph" && "tokens" in token && token.tokens) edits.push(...editsOf(token.tokens, src.slice(at, cursor), base + at, PLAIN_INLINES));
		else if (isBareLink(token)) {
			if (!token.raw.includes(ESC)) continue;
			const tail = TRAILING_ANSI_RE.exec(token.raw);
			if (tail && src[cursor] === BLANK$1) edits.push({
				at: base + at,
				raw: token.raw + BLANK$1,
				inert: `${tail[1] ?? ""}${BLANK$1}${tail[2] ?? ""}`
			});
			else edits.push({
				at: base + at,
				raw: token.raw,
				inert: inertUrl(token.raw)
			});
		} else if (!plain.has(token.type)) {
			const inert = inertRaw(token);
			if (inert !== token.raw) edits.push({
				at: base + at,
				raw: token.raw,
				inert
			});
		}
	}
	return edits;
}
/** How many passes it takes at most: each makes every construct found inert, and one only reveals a nested one. */
const MAX_PASSES = 8;
/**
* The drawing as the host's markdown reads it: nothing but plain text, every construct its parser would restyle made
* inert with a lookalike of one column, so the widths the layout measured still hold on screen.
*/
function inertForHost(s) {
	const { Lexer } = platform().markdown();
	let out = s;
	for (let pass = 0; pass < MAX_PASSES; pass++) {
		const edits = editsOf(Lexer.lex(out, { gfm: true }), out, 0, PLAIN_BLOCKS);
		if (edits.length === 0) return out;
		for (const { at, raw, inert } of edits.sort((a, b) => b.at - a.at)) out = out.slice(0, at) + inert + out.slice(at + raw.length);
	}
	return out;
}
//#endregion
//#region node_modules/.pnpm/@tayomi+utils@0.3.0/node_modules/@tayomi/utils/dist/terminal/width.js
const SEGMENTER = new Intl.Segmenter("en", { granularity: "grapheme" });
const WIDE_RANGES = [
	[4352, 4447],
	[9001, 9002],
	[11904, 12350],
	[12353, 13311],
	[13312, 19903],
	[19968, 40959],
	[40960, 42191],
	[43360, 43391],
	[44032, 55203],
	[63744, 64255],
	[65040, 65049],
	[65072, 65135],
	[65280, 65376],
	[65504, 65510],
	[94208, 101119],
	[110592, 110895],
	[131072, 262141]
];
const EMOJI_PRESENTATION = /^\p{Emoji_Presentation}$/u;
const ZERO_WIDTH = /^[\p{Mn}\p{Me}\p{Cf}]$/u;
const VS16 = String.fromCharCode(65039);
function clusterWidth(cluster) {
	if (cluster.includes(VS16)) return 2;
	const cp = cluster.codePointAt(0);
	if (cp === void 0) return 0;
	if (cp >= 32 && cp < 127) return 1;
	if (cp < 32 || cp === 127) return 0;
	const base = String.fromCodePoint(cp);
	if (ZERO_WIDTH.test(base)) return 0;
	if (EMOJI_PRESENTATION.test(base)) return 2;
	for (const [lo, hi] of WIDE_RANGES) if (cp >= lo && cp <= hi) return 2;
	return 1;
}
function displayWidth(s) {
	let w = 0;
	for (const { segment } of SEGMENTER.segment(s)) w += clusterWidth(segment);
	return w;
}
function clusterMap(s) {
	const m = /* @__PURE__ */ new Map();
	for (const { segment, index } of SEGMENTER.segment(s)) m.set(index, segment);
	return m;
}
//#endregion
//#region src/layout/marks.ts
function isRule$1(line) {
	return line.startsWith(RULE_MARK);
}
//#endregion
//#region src/layout/measure.ts
function printedText(s) {
	return overCode(s.split(RULE_MARK).join("").split(HANG_MARK).join("").replace(FIGURE_RE, ""), (text) => text).replace(TAG_RE, (m, name) => isTag(name) ? "" : m).replace(ANSI_RE, "");
}
function printedWidth(s) {
	return displayWidth(printedText(s));
}
function padCell(s, width) {
	const w = printedWidth(s);
	return w >= width ? s : s + " ".repeat(width - w);
}
function longestKey(map) {
	return Object.keys(map).reduce((n, k) => Math.max(n, displayWidth(k)), 0);
}
//#endregion
//#region src/layout/wrap.ts
const RULE_GLYPH = String.raw`[─-▟]`;
const SPACE = " ";
const ANY$1 = String.raw`[\s\S]*`;
const MIN_LIMIT = 8;
const MIN_CONT = 4;
const delimAtom = (run) => ({
	s: run,
	w: 0,
	space: false,
	tick: true
});
const padAtom = (pad) => ({
	s: pad,
	w: 0,
	space: false,
	tick: false
});
const holdsInk = (text, span) => text.slice(span.textAt, span.textEnd).trim() !== "";
function atomize(text) {
	const atoms = [];
	const clusters = clusterMap(text);
	const spans = codeSpans(text);
	let n = 0;
	let i = 0;
	while (i < text.length) {
		const span = spans[n];
		if (span !== void 0 && i === span.at) {
			atoms.push(delimAtom(span.run));
			const from = span.at + span.run.length;
			if (from < span.textAt) atoms.push(padAtom(text.slice(from, span.textAt)));
			else if (holdsInk(text, span)) atoms.push(padAtom(SPACE));
			i = span.textAt;
			continue;
		}
		if (span !== void 0 && i === span.textEnd) {
			const upto = span.end - span.run.length;
			if (span.textEnd < upto) atoms.push(padAtom(text.slice(span.textEnd, upto)));
			else if (holdsInk(text, span)) atoms.push(padAtom(SPACE));
			atoms.push(delimAtom(span.run));
			i = span.end;
			n++;
			continue;
		}
		TAG_AT.lastIndex = i;
		const m = TAG_AT.exec(text);
		if (m && isTag(m[1])) {
			atoms.push({
				s: m[0],
				w: 0,
				space: false,
				tick: false,
				name: m[1]
			});
			i = TAG_AT.lastIndex;
			continue;
		}
		const g = clusters.get(i) ?? text[i];
		atoms.push({
			s: g,
			w: displayWidth(g),
			space: g === SPACE,
			tick: false
		});
		i += g.length;
	}
	return atoms;
}
const PREFIX_RE = new RegExp(`^(${ANY$1}▎(?:${tagSource("/")})?${SPACE}?)(${ANY$1})$`);
const KEEP_RE = new RegExp(`(${TAG_SOURCE}|${SPAN_MARK}|${RESUME_MARK}|${RULE_GLYPH})`);
const IS_KEPT = new RegExp(`^(?:${TAG_SOURCE}|${SPAN_MARK}|${RESUME_MARK}|${RULE_GLYPH})$`);
/** The plain indent a line opens on: the prefix a line with no gutter bar hangs from. */
const INDENT_RE = /^[ \t]*/;
/** What a value carrying a line break becomes where nothing can fold it: the break spent as a space, never printed. */
const flatten = (s) => s.split("\n").join(SPACE);
const FURNITURE_RE = new RegExp(`^(?:${TAG_SOURCE}|${SPAN_MARK}|${RESUME_MARK}|${RULE_GLYPH}|${SPACE})*`);
const cellParts = (s) => s.split(CELL_MARK);
/** Padded alike by the substituter, so any one of them can stand in for the cell. */
const cellRows = (cell) => cell.split(STACK_MARK);
const bareCells = (s) => s.split(CELL_MARK).join("");
/** The tallest stacked cell of a prefix, and one where nothing stacks. */
function stackHeight(prefix) {
	return cellParts(prefix).reduce((n, part, i) => i % 2 === 1 ? Math.max(n, cellRows(part).length) : n, 1);
}
function pickRow(prefix, k) {
	return cellParts(prefix).map((part, i) => {
		if (i % 2 === 0) return part;
		const rows = cellRows(part);
		return CELL_MARK + (rows[k] ?? SPACE.repeat(printedWidth(rows[0]))) + CELL_MARK;
	}).join("");
}
function blankRun(run) {
	return run.split(KEEP_RE).map((part) => IS_KEPT.test(part) ? part : SPACE.repeat(displayWidth(part))).join("");
}
function blankPrefix(prefix) {
	return cellParts(prefix).map((part, i) => i % 2 === 1 ? part : blankRun(part)).join("");
}
function foldPrefix(prefix) {
	const at = prefix.indexOf(VOID_MARK);
	if (at === -1) return blankPrefix(prefix);
	const head = prefix.slice(0, at);
	const rest = prefix.slice(at + VOID_MARK.length);
	return RESET_MARK + SPACE.repeat(printedWidth(head)) + blankPrefix(rest);
}
/**
* A run of text folded to `width`: greedy fill, breaking at the last space of the row and hard-splitting a token wider
* than the whole column (a long path, which must break somewhere rather than push the border out). A code span cut in
* two is closed and reopened, otherwise the orphan backtick reaches the screen and neither half renders as code.
*
* A NEWLINE in the text is a break the author WROTE: it ends the row wherever it falls, and the caller redraws its
* prefix on the next exactly as it does for a row the fill ran out of.
*/
function foldText(text, width) {
	const groups = [];
	let cur = [];
	let w = 0;
	for (const a of atomize(text)) {
		if (a.s === "\n") {
			groups.push(cur);
			cur = [];
			w = 0;
			continue;
		}
		if (w + a.w > width && cur.length) {
			let cut = -1;
			for (let i = cur.length - 1; i >= 0; i--) if (cur[i].space) {
				cut = i;
				break;
			}
			groups.push(cut >= 0 ? cur.slice(0, cut) : cur);
			cur = cut >= 0 ? cur.slice(cut + 1) : [];
			w = cur.reduce((n, x) => n + x.w, 0);
		}
		cur.push(a);
		w += a.w;
	}
	if (cur.length) groups.push(cur);
	const out = [];
	const open = [];
	let run = "";
	const seal = () => run === "" ? "" : SPACE + run;
	const reopen = () => run === "" ? "" : run + SPACE;
	for (const atoms of groups) {
		let s = open.map((e) => e === SPAN_MARK ? SPAN_MARK : tagMark(e)).join("") + reopen();
		for (const a of atoms) {
			s += a.s;
			if (a.tick) run = run === "" ? a.s : "";
			else if (a.name !== void 0) trackTag(open, a.name);
			else if (a.s === SPAN_MARK) trackTag(open, SPAN_MARK);
			else if (a.s === RESUME_MARK) popSpan(open);
		}
		out.push(closeCut(s + seal(), open));
	}
	return out;
}
/**
* A cell of MEASURED width, bracketed so the wrapper can tell it from the prose that flows after it. EVERY one of them
* and not only the ones that fold: an unmarked column is one a continuation row cannot redraw, and it takes the
* separator beside it down with it.
*/
const markCell = (s) => CELL_MARK + s + CELL_MARK;
/**
* A value WIDER than its column, folded rather than cut: its rows travel ON the line and wrapLine deals them out one
* per screen row, so a cell that does not fit costs height and never characters. Every row is padded to the column, or
* the columns beside it lose their offset on the rows it does not draw.
*/
function stackCell(s, width) {
	const rows = foldText(s, width);
	return markCell((rows.length === 0 ? [s] : rows).map((r) => padCell(r, width)).join(STACK_MARK));
}
/**
* Whether the wrapper has to see this line at all: it holds MEASURED columns, whose offsets live in this module alone.
* Stacked rows are bracketed as a cell by stackCell, so this one mark answers for both.
*/
const holdsCells = (line) => line.includes(CELL_MARK);
function wrapLine(line, limit) {
	const cells = line.includes(CELL_MARK);
	const folded = line.includes(STACK_MARK);
	const breaks = line.includes("\n");
	if (limit < MIN_LIMIT) return [flatten(line)];
	if (!folded && !breaks && printedWidth(line) <= limit) return [line];
	const tail = line.indexOf(TAIL_MARK);
	const body = tail === -1 ? line : line.slice(0, tail);
	const hang = body.indexOf(HANG_MARK);
	const lastCell = hang === -1 && cells ? body.lastIndexOf(CELL_MARK) + CELL_MARK.length : -1;
	const cellEnd = lastCell === -1 ? -1 : lastCell + body.slice(lastCell).match(FURNITURE_RE)[0].length;
	const m = hang === -1 && cellEnd === -1 ? body.match(PREFIX_RE) : null;
	const prefix = hang !== -1 ? body.slice(0, hang) : cellEnd !== -1 ? body.slice(0, cellEnd) : m ? m[1] : body.match(INDENT_RE)[0];
	const rest = hang !== -1 ? body.slice(hang + HANG_MARK.length) : cellEnd !== -1 ? body.slice(cellEnd) : m ? m[2] : body.slice(prefix.length);
	const hangs = hang !== -1 || cellEnd !== -1 || m !== null;
	const head = bareCells(pickRow(prefix, 0).split(VOID_MARK).join(""));
	const width = limit - printedWidth(head);
	if (width < MIN_CONT && !folded) return [flatten(line)];
	const filled = width < MIN_CONT ? [flatten(rest)] : foldText(rest, width);
	const out = [];
	for (let k = 0; k < Math.max(stackHeight(prefix), filled.length); k++) {
		const picked = pickRow(prefix, k);
		const row = (k === 0 ? head : hangs ? foldPrefix(picked) : bareCells(picked)) + (filled[k] ?? "");
		out.push(tail === -1 ? row : padCell(row, limit) + RESET_MARK);
	}
	return out;
}
//#endregion
//#region src/data/engine.ts
const ENGINE_NAME = "@tayomi/cc-views";
const ENGINE_VERSION = "3.1.0";
/** The one form a version is shown in, so a badge on screen and a `--version` on the command line compare by eye. */
const engineBadge = () => `${ENGINE_NAME} v${ENGINE_VERSION}`;
//#endregion
//#region src/scope.ts
/** A scope key read as a NAME. Only a string can name a class: a list under that key is data the slot must not read. */
function nameField(scope, key) {
	const val = scope[key];
	return typeof val === "string" ? val.trim() : void 0;
}
/** ONE registry for @map and @text, because the substitution that spends them is one form. */
const STYLE_TABLE = "style";
const TEXT_TABLE = "text";
/** A declared entry renders verbatim, a blank takes the reserved one, anything else ECHOES rather than being swallowed. */
function tableWord(table, key) {
	if (key === "") return table.entries["*"] ?? "";
	return table.entries[key] ?? key.toUpperCase();
}
const SUBST_RE = /\$\{([^}]+)\}/g;
const refBase = (ref) => ref.split(":")[0].split(".")[0];
/** A substitution reaching for the engine's own bookkeeping, so a view spending only these still draws on empty data. */
const readsBookkeeping = (ref) => refBase(ref).startsWith("#");
/** The field a substitution reaches for, or null when it names none: the bookkeeping, or the item under an @each. */
function slotField(ref) {
	const base = refBase(ref);
	return base === "" || readsBookkeeping(ref) ? null : base;
}
const PSEUDO = {
	["."]: (s) => s.__item,
	["#"]: (s) => s.__index,
	[LABEL_REF]: (s) => s.__label ?? " ".repeat(s.__labelWidth ?? 0),
	[BULLET_REF]: (s) => s.__bullet ?? "",
	[HANG_REF]: () => HANG_MARK,
	[FOLD_REF]: () => VOID_MARK,
	[TAIL_REF]: () => TAIL_MARK,
	[ENGINE_REF]: () => engineBadge()
};
/**
* The walk alone, recorded by NOBODY: for a reader that must know whether it can USE a value before claiming to have
* read it. An include reads this way, so one that then falls through leaves the guard free to hand the raw block back.
*/
function peek(scope, key) {
	const pseudo = PSEUDO[key];
	if (pseudo !== void 0) return pseudo(scope);
	return key.split(".").reduce((o, k) => o == null ? void 0 : o[k], scope);
}
function lookup(scope, key) {
	if (PSEUDO[key] === void 0) scope.__read?.add(key.split(".")[0]);
	return peek(scope, key);
}
function stringify(val) {
	if (val && typeof val === "object" && !Array.isArray(val)) return Object.entries(val).map(([k, v]) => v == null ? k : `${k}: ${stringify(v)}`).join(", ");
	return String(val);
}
const IN_BOX = stem(BOX);
const IN_BOX_BARE = `${IN_BOX}-${BARE}`;
const IN_ASIDE = stem(ASIDE);
const IN_EACH = stem(EACH);
/**
* What each container's own loop READS. Anything else on a line falls through to the body, where the author sees it
* printed rather than swallowed. A container's inner lines are rendered as an ordinary body, so everything `TOP` reads
* works inside a box or an aside through that recursion. The four chrome words are read by the BOX's loop itself, which
* is why a bare container, having no border to hang them on, reads none of them.
*/
const READS = {
	["top"]: [
		BOX,
		ASIDE,
		RULE,
		EACH,
		USE
	],
	[IN_BOX]: [
		HEAD,
		RIGHT,
		FOOT,
		FRAME
	],
	[IN_BOX_BARE]: [],
	[IN_ASIDE]: [],
	[IN_EACH]: [RULE, HEAD]
};
/** The engine's own question, asked before every matcher. */
const readsHere = (container, word) => READS[container].includes(word);
const arg = (kind) => `<${kind}>`;
const opt = (form) => `[${form}]`;
const MORE = "...";
const QUOTE = `"${MORE}"`;
/** The one @each declaration whose value is not free text. Told apart by the shape DECLS itself holds for it. */
const FRACTION_FORM = `"n/d"`;
const declForm = (d) => opt(d + "=" + (DECLS[d] === QUOTED ? QUOTE : FRACTION_FORM));
const ARG_FIELD = arg("field");
const ARG_VIEW = arg("view");
const ARG_TEXT = arg("text");
const ARG_TAG = arg("tag");
const ARG_NAME = arg("name");
const ARG_LIST = arg("list");
const ARG_VALUE = arg("value");
arg("kind");
/**
* What each word takes after it, written as an author types it. DECLARED, and that is not a shortcut: `@foot message`
* and `@aside tayo` are the same one-word matcher, so no pattern tells a field of the block from the name of a file.
* What catches a wrong kind is `check`, running the engine over a template built from this table.
*/
const TAKES = {
	[MAP]: `${ARG_NAME} ${ARG_VALUE}=${ARG_TAG} ${MORE}`,
	[TEXT$1]: `${ARG_NAME} ${ARG_VALUE}=${QUOTE} ${MORE}`,
	[FIELDS]: `${ARG_LIST} ${ARG_FIELD} ${MORE}`,
	[TONE$1]: ARG_TAG,
	[DIAGRAM]: "",
	[MARKDOWN]: "",
	[BOX]: opt(BARE),
	[HEAD]: ARG_TEXT,
	[RIGHT]: ARG_TEXT,
	[FOOT]: ARG_FIELD,
	[FRAME]: `${ARG_FIELD} ${ARG_VALUE}=${ARG_TAG} ${MORE}`,
	[RULE]: opt(ARG_TEXT),
	[EACH]: [ARG_FIELD, ...Object.keys(DECLS).map(declForm)].join(" "),
	[ASIDE]: `${ARG_VIEW} ${opt(ALIGNS.join("|"))}`,
	[USE]: `${ARG_VIEW} ${opt(`${FROM} ${ARG_FIELD}`)}`,
	[END]: "",
	[ENDBOX]: "",
	[ENDASIDE]: ""
};
//#endregion
//#region src/layout/aside.ts
const SEPARATOR = `${tagMark("dim")}│${RESET_MARK}`;
const GUTTER_PAD = "  ";
/** DERIVED: the number a composed line is measured against and the string it is built from are one fact. */
const ASIDE_GUTTER = 4 + printedWidth(SEPARATOR);
/** The widest row of a column, in printed columns. */
const widest = (rows) => rows.reduce((n, l) => Math.max(n, printedWidth(l)), 0);
function padColumn(col, height, align, filler) {
	const missing = height - col.length;
	if (missing <= 0) return col;
	const above = align === "top" ? 0 : align === "bottom" ? missing : Math.floor(missing / 2);
	return [
		...new Array(above).fill(filler),
		...col,
		...new Array(missing - above).fill(filler)
	];
}
/**
* The width the MAIN column gets beside this aside, `content` itself when the aside is DROPPED. Exported because the
* render draws the region's body before composing it, and a body drawn at the box's full width loses a nested border
* when cut to size afterwards. One function, so the two can never disagree.
*/
function asideMainWidth(asideRows, content) {
	const main = content - widest(asideRows) - ASIDE_GUTTER;
	return asideRows.length === 0 || main < 40 ? content : main;
}
/**
* The region, line by line. `content` is the width the frame wraps a body line to (the box's limit less its chrome),
* NOT the terminal's width. An unresolvable name reaches here as an empty column and degrades instead of taking the
* box down.
*/
function composeAside(asideRows, mainLines, align, content) {
	const mainWidth = asideMainWidth(asideRows, content);
	if (mainWidth === content) return mainLines.flatMap((l) => wrapLine(l, content));
	return zip(asideRows, mainLines.flatMap((l) => wrapLine(l, mainWidth)), align, SEPARATOR);
}
/**
* Two columns as one run of lines. Padded, so a row of art that ends early (a transparent right edge the encoder
* trimmed) still puts the separator on the same column as every other row. A blank main line survives, and must: the
* composed line carries the art and the separator, so the box's blank collapsing has nothing to take.
*/
function zip(leftRows, rightRows, align, separator, marked = false) {
	const mark = marked ? COLUMN_MARK : "";
	const leftWidth = widest(leftRows);
	const height = Math.max(leftRows.length, rightRows.length);
	const left = padColumn(leftRows.map((r) => padCell(r, leftWidth)), height, align, " ".repeat(leftWidth));
	const right = padColumn(rightRows, height, align, "");
	return left.map((row, i) => `${row}${mark}${GUTTER_PAD}${separator}${GUTTER_PAD}${mark}${right[i]}`);
}
/**
* Two drawn zones side by side, in `content` printed columns. A side that wants no more than its half keeps what it
* wants and the other takes the rest; two sides wanting more share the room in halves. The taller side is then asked again under the other's
* height, which only a diagram answers. Too narrow to hold both, the two STACK, each at the whole width.
*
* The output is FINISHED text: the carrier puts it on screen with no template pass after it, so the separator is
* resolved here and every row is closed before it.
*/
/** A side drawn, or undefined where it cannot be drawn at that width: a diagram only fitting folded THROWS there. */
function attempt(side, width, height) {
	try {
		return side(width, height);
	} catch {
		return;
	}
}
function composeSplit(left, right, content, marked = false) {
	const room = content - ASIDE_GUTTER;
	const half = Math.floor(room / 2);
	const stacked = () => [
		...left(content),
		"",
		...right(content)
	];
	if (half < 20) return stacked();
	const wants = (side) => {
		const rows = attempt(side, room - 20);
		return rows === void 0 ? Infinity : widest(rows);
	};
	const wantsLeft = wants(left);
	const wantsRight = wants(right);
	let leftWidth = half;
	if (wantsLeft + wantsRight <= room || wantsLeft <= half) leftWidth = wantsLeft;
	else if (wantsRight <= room - half) leftWidth = room - wantsRight;
	const rightWidth = room - leftWidth;
	let l = attempt(left, leftWidth);
	let r = attempt(right, rightWidth);
	if (l === void 0 || r === void 0 || widest(l) > leftWidth || widest(r) > rightWidth) return stacked();
	const shorter = (side, width, rows, height) => {
		const again = attempt(side, width, height);
		return again !== void 0 && again.length < rows.length && widest(again) <= width ? again : rows;
	};
	if (l.length > r.length) l = shorter(left, leftWidth, l, r.length);
	else if (r.length > l.length) r = shorter(right, rightWidth, r, l.length);
	return zip(l.map((row) => row + R), r, "top", renderTags(SEPARATOR), marked);
}
/**
* A figure, and the units written after it flowed into the column at its right while they fit under its height, each
* WHOLE or not at all, in order: the first that does not fit ends the flow. Undefined where the figure leaves the column
* under its floor, and the figure then draws alone.
*/
function composeFlow(figure, units, content, marked = false) {
	const room = content - ASIDE_GUTTER;
	const floor = marked ? 20 : 40;
	const fig = attempt(figure, room - floor);
	if (fig === void 0 || widest(fig) > room - floor) return void 0;
	const width = room - widest(fig);
	const column = [];
	let taken = 0;
	for (const unit of units) {
		const rows = attempt(unit, width);
		if (rows === void 0 || widest(rows) > width) break;
		const gap = column.length ? [""] : [];
		if (column.length + gap.length + rows.length > fig.length) break;
		column.push(...gap, ...rows);
		taken++;
	}
	return {
		rows: zip(fig.map((row) => row + R), column, "top", renderTags(SEPARATOR), marked),
		taken
	};
}
//#endregion
//#region src/layout/box.ts
const PAD = " ";
const EDGES = 2 * printedWidth("│");
/**
* What the frame spends on every content line: "│ " on the left, " │" on the right, so that difference IS the box's
* content width. Exported because a caller composing a line the frame must accept whole (the @aside region) measures
* against the same number.
*/
const BOX_CHROME = 2 * printedWidth("│ ");
/** An inner rule keeps no trailing space: it runs from its prefix into the border. */
const RULE_ROW_CHROME = EDGES + printedWidth(PAD);
const BADGE_TAIL = `──╮`;
/** "╭" + fill + " " + badge + " " + "──╮", less the fill and the badge themselves. */
const BADGE_CHROME = printedWidth("╭  " + BADGE_TAIL);
const MIN_FILL = 1;
const MIN_TOTAL = printedWidth("╭") + MIN_FILL + printedWidth("╮");
function collapseBlanks(lines) {
	const out = [];
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (isRule$1(line)) {
			const prev = out[out.length - 1];
			const next = lines[i + 1];
			if (prev == null || printedWidth(prev) === 0) continue;
			if (next == null || printedWidth(next) === 0 || isRule$1(next)) continue;
			out.push(line);
			continue;
		}
		const blank = printedWidth(line) === 0;
		if (blank && (out.length === 0 || printedWidth(out[out.length - 1]) === 0)) continue;
		out.push(blank ? "" : line);
	}
	while (out.length && printedWidth(out[out.length - 1]) === 0) out.pop();
	return out;
}
const border = (edge) => `${tagMark(edge)}│${RESET_MARK}`;
/**
* A rule with a prefix sets it off from its dashes; one without runs from the border. A prefix already ending ON the
* rule's own line runs straight into the fill: a space there would notch a line whose job is to be unbroken.
*/
const RUNS_ON = new RegExp(`─$`);
const ruleGap = (text, w) => w > 0 && !RUNS_ON.test(printedText(text)) ? PAD : "";
/** A measured cell drawn as a length of the rule. Closed, so a hollow column drops it whole and leaves nothing open. */
const ruleFill = (width) => width <= 0 ? "" : `${tagMark("box_rule")}${"─".repeat(width)}${RESET_MARK}`;
const contentTotal = (line) => printedWidth(line) + BOX_CHROME;
/** Shared by the two containers, which agree on where a rule's dashes begin and differ only in what surrounds them. */
function rulePrefix(line) {
	const carried = line.slice(RULE_MARK.length);
	const w = printedWidth(carried);
	const gap = ruleGap(carried, w);
	return {
		text: carried + gap,
		width: w + printedWidth(gap)
	};
}
/** The dashes a rule fills with. Never fewer than one, or a rule squeezed to nothing reads as a line the body lost. */
const dashRun = (n) => `${tagMark("box_rule")}${"─".repeat(Math.max(MIN_FILL, n))}${RESET_MARK}`;
/**
* The same, for a line that may be a RULE, which does not cost what it measures: sized on its prefix alone it
* under-claims by the gap and the minimum dash, and the MIN_FILL clamp then pushes the row one column past the frame.
*/
function lineTotal(line) {
	if (!isRule$1(line)) return contentTotal(line);
	return RULE_ROW_CHROME + rulePrefix(line).width + MIN_FILL;
}
function row(text, total, edge, width = printedWidth(text)) {
	const pad = PAD.repeat(Math.max(0, total - BOX_CHROME - width));
	return `${border(edge)}${PAD}${text}${pad}${PAD}${border(edge)}`;
}
function fullRule(total, edge) {
	const dashes = "─".repeat(total - EDGES);
	return `${border(edge)}${tagMark("box_rule")}${dashes}${RESET_MARK}${border(edge)}`;
}
function frameBox(head, right, rawBody, foot, tone, limit, span = false) {
	const body = collapseBlanks(rawBody).flatMap((l) => isRule$1(l) ? [l] : wrapLine(l, limit - BOX_CHROME));
	const zone = foot.flatMap((l) => wrapLine(l, limit - BOX_CHROME));
	const edge = tone ?? "dim";
	const h = printedWidth(head);
	const r = printedWidth(right);
	const fits = [...body.map(lineTotal), ...zone.map(contentTotal)].reduce((n, x) => Math.max(n, x), 0);
	const total = Math.max(fits, h + BOX_CHROME, r > 0 ? r + BADGE_CHROME + MIN_FILL : MIN_TOTAL, span ? limit : 0);
	const fill = total - BADGE_CHROME - r;
	const out = [];
	out.push(r === 0 ? `${tagMark(edge)}╭${"─".repeat(total - EDGES)}╮${RESET_MARK}` : `${tagMark(edge)}╭${"─".repeat(fill)}${PAD}${RESET_MARK}${right}${tagMark(edge)}${PAD}${BADGE_TAIL}${RESET_MARK}`);
	out.push(row(head, total, edge, h));
	out.push(fullRule(total, edge));
	for (const line of body) {
		if (isRule$1(line)) {
			const p = rulePrefix(line);
			out.push(`${border(edge)}${PAD}${p.text}${dashRun(total - RULE_ROW_CHROME - p.width)}${border(edge)}`);
			continue;
		}
		out.push(row(line, total, edge));
	}
	if (zone.length) {
		out.push(fullRule(total, edge));
		for (const line of zone) {
			const text = tone == null ? line : `${tagMark(tone)}${line}${RESET_MARK}`;
			out.push(row(text, total, edge, printedWidth(line)));
		}
	}
	out.push(`${tagMark(edge)}╰${"─".repeat(total - EDGES)}╯${RESET_MARK}`);
	return out;
}
/** A line with a declared tail, widened just before it so the furniture closes the full width. */
function reachEdge(line, limit) {
	const at = line.indexOf(TAIL_MARK);
	if (at === -1) return line;
	return line.slice(0, at) + PAD.repeat(Math.max(0, limit - printedWidth(line))) + line.slice(at);
}
/**
* The same container with no outline: the body machinery, and none of the chrome. A border, a title, a badge and a zone
* never reach this function, those four directives falling through to the body where an author reads them on screen.
*
* Body lines are handed back unpadded: with no right border to meet, a pad would be trailing blanks and nothing else.
*/
function flowBody(rawBody, limit, span = false) {
	const drawn = rawBody.filter((l) => isRule$1(l) || printedWidth(l) > 0);
	if (drawn.length && drawn.every(isRule$1)) return drawn.map((l) => `${rulePrefix(l).text}${dashRun(limit - rulePrefix(l).width)}`);
	const wrapped = collapseBlanks(rawBody).flatMap((l) => isRule$1(l) ? [l] : wrapLine(l, limit));
	const body = span ? wrapped.map((l) => reachEdge(l, limit)) : wrapped;
	const total = body.reduce((n, l) => Math.max(n, isRule$1(l) ? rulePrefix(l).width + MIN_FILL : printedWidth(l)), span ? limit : 0);
	return body.map((l) => isRule$1(l) ? `${rulePrefix(l).text}${dashRun(total - rulePrefix(l).width)}` : l);
}
//#endregion
//#region src/layout/columns.ts
/**
* The declared fields NOT ONE item carries, whose separator would be furniture around nothing. WHICH of its two
* separators such a column takes is substitute.ts's business.
*
* Measured over the WHOLE list and never per item: a field one row happens to omit keeps its cell on every row, so
* ragged data still lines up. Only a column the data never had at all disappears, which is how one template draws a
* table of two, three or four columns without a conditional in the language.
*/
function hollowFields(items, fields) {
	const hollow = /* @__PURE__ */ new Set();
	if (!fields) return hollow;
	for (const field of fields) if (!items.some((item) => item != null && typeof item === "object" && field in item)) hollow.add(field);
	return hollow;
}
function fieldTable(inner, field, tables) {
	for (const line of inner) for (const m of line.matchAll(SUBST_RE)) {
		const expr = m[1];
		const colon = expr.indexOf(":");
		if (colon === -1) continue;
		if (expr.slice(0, colon).trim() !== field) continue;
		return tables[expr.slice(colon + 1).trim()];
	}
}
function columnWidths(items, fields, inner, tables) {
	const widths = {};
	if (!fields || fields.length < 2) return widths;
	for (const field of fields.slice(0, -1)) {
		const table = fieldTable(inner, field, tables);
		let w = table?.kind === "style" ? longestKey(table.entries) + 2 : 0;
		for (const item of items) {
			if (item == null || typeof item !== "object") continue;
			const raw = item[field];
			if (table?.kind === "text") {
				w = Math.max(w, printedWidth(tableWord(table, raw == null ? "" : stringify(raw).trim())));
				continue;
			}
			if (raw == null) continue;
			const val = stringify(raw).trim();
			if (table !== void 0 && table.entries[val]) continue;
			w = Math.max(w, printedWidth(val));
		}
		widths[field] = w;
	}
	return widths;
}
//#endregion
//#region src/template/parse.ts
const NAME_AND_REST = String.raw`\s+(\S+)\s+(.*)$`;
const re$3 = (source, flags) => new RegExp(source, flags);
const MAP_RE = re$3(`^${MAP}${NAME_AND_REST}`);
const TEXT_RE = re$3(`^${TEXT$1}${NAME_AND_REST}`);
const TEXT_PAIR_RE = re$3(TEXT_PAIR, "g");
const FIELDS_RE = re$3(`^${FIELDS}${NAME_AND_REST}`);
const TONE_RE = re$3(String.raw`^${TONE$1}[ \t]+(\w+)[ \t]*$`);
/** Alone on its line, taking no argument: it declares a KIND of body, and a kind has nothing to parameterise. */
const DIAGRAM_RE = re$3(String.raw`^${DIAGRAM}[ \t]*$`);
const MARKDOWN_RE = re$3(String.raw`^${MARKDOWN}[ \t]*$`);
const LABELS_RE = re$3(String.raw`^${EACH}[ \t]+\S+[ \t]*${declSource(LABEL)}`, "gm");
const USE_FIELD_RE = re$3(String.raw`^${USE}[ \t]+\S+[ \t]+${FROM}[ \t]+\S+[ \t]*$`);
const EACH_LIST_RE = re$3(String.raw`^${EACH}[ \t]+(\S+)`);
const END_ALONE_RE = re$3(String.raw`^${END}\s*$`);
/** A line the template author wrote for themselves: dropped before anything reads it. */
const COMMENT_RE = /^\s*#/;
/** Every CR, so a template saved on Windows parses as the same lines as one saved here. */
const CR_RE = /\r/g;
/** The words whose FIRST argument names a field of the block, read off the shape each one declares. */
const NAMES_A_FIELD = new Set(Object.keys(TAKES).filter((word) => TAKES[word].startsWith(ARG_FIELD) || TAKES[word].startsWith(ARG_LIST)));
/** Every name some payload yields. A list among them splits into that payload's own parts; any other list is the author's. */
const PAYLOAD_NAMES = new Set(Object.values(PAYLOAD_FIELDS).flat());
/**
* The names splitting `<list>` may NOT be read as payload evidence.
*
* Splitting a list a payload yields (`@fields rows label mid1 mid2 content`) names that payload's own columns, and
* columns.view says it is a table by saying exactly that: those names are evidence, and hiding them would leave every
* bundled table view unplaceable. Splitting a list the block carries under a name of its OWN (`@fields concerns
* severity type text`) names nothing but the author's vocabulary, over which no payload has a claim.
*/
const hiddenBy = (list, objectLists) => PAYLOAD_NAMES.has(list) ? [] : objectLists[list] ?? [];
/**
* The two readings, taken in ONE pass because they part on which list a name splits, not on what it is called.
*
* The defect that asked for the split: `@fields concerns severity type text` put `type` into the scoring, where it is
* the quote payload's own word. A sectioned view was scored into the quote shape on that one coincidence, the render
* then refused the table it was handed, and the carrier fell open to raw markdown with nothing said on screen.
*
* Regions are walked shallowly here: scoring needs to know which list a name belongs to, never what the render will do
* with it.
*/
function spentFields(body, objectLists) {
	const all = /* @__PURE__ */ new Set();
	const block = /* @__PURE__ */ new Set();
	let hidden = [];
	for (const line of body) {
		const opens = line.match(EACH_LIST_RE);
		if (opens) hidden = hiddenBy(opens[1], objectLists);
		else if (END_ALONE_RE.test(line)) hidden = [];
		for (const [, ref] of line.matchAll(SUBST_RE)) {
			const field = slotField(ref);
			if (field === null) continue;
			all.add(field);
			if (!hidden.includes(field)) block.add(field);
		}
		const [word, arg] = line.split(TOKEN_SEP);
		if (arg !== void 0 && NAMES_A_FIELD.has(word)) {
			all.add(arg);
			block.add(arg);
		}
	}
	for (const [list, fields] of Object.entries(objectLists)) {
		all.add(list);
		block.add(list);
		const evidence = PAYLOAD_NAMES.has(list);
		for (const field of fields) {
			all.add(field);
			if (evidence) block.add(field);
		}
	}
	return {
		all: [...all].sort(),
		block: [...block].sort()
	};
}
/**
* Which payload a view is asking for, scored on what it spends. Nothing but scoring can answer it, since `content`
* belongs to both shapes and a view spending it ALONE (quote.view) is asking for the one that leaves the least unspent.
* A tie is reported as none rather than guessed.
*/
function payloadOf(spent) {
	const held = new Set(spent);
	const scored = Object.entries(PAYLOAD_FIELDS).map(([shape, fields]) => {
		const hits = fields.filter((field) => held.has(field)).length;
		return {
			shape,
			hits,
			score: hits - fields.filter((field) => !held.has(field) && !MIDDLE_FIELDS.includes(field)).length
		};
	});
	if (scored.every((s) => s.hits === 0)) return null;
	const best = Math.max(...scored.map((s) => s.score));
	const winners = scored.filter((s) => s.score === best);
	return winners.length === 1 ? winners[0].shape : null;
}
/** @map's pairs: whitespace-separated, because a tag name has no space to lose. */
function stylePairs(tail) {
	const entries = {};
	for (const pair of tail.trim().split(TOKEN_SEP)) {
		const [k, v] = pair.split("=");
		if (k && v) entries[k] = v;
	}
	return entries;
}
/** @text's pairs: quote-aware, so a value keeps every space and glyph the author wrote. */
function textPairs(tail) {
	const entries = {};
	for (const m of tail.matchAll(TEXT_PAIR_RE)) entries[m[1]] = m[2];
	return entries;
}
/**
* A name claimed by BOTH directives is a template error rather than a merge: the two answer the very same
* `${field:name}`, so a merge would leave the winner to the order the lines happen to sit in. Thrown, so the carrier
* fails open and the raw block shows.
*/
function declare(tables, name, table) {
	const prior = tables[name];
	if (prior !== void 0 && prior.kind !== table.kind) throw new Error(`template: ${name} is declared by both ${MAP} and ${TEXT$1}`);
	tables[name] = table;
}
function parseTemplate(text) {
	const tmpl = text.replace(CR_RE, "");
	const tables = {};
	const objectLists = {};
	const body = [];
	let tone;
	let diagram = false;
	let markdown = false;
	for (const line of tmpl.split("\n")) {
		if (COMMENT_RE.test(line)) continue;
		const mm = line.match(MAP_RE);
		const tt = line.match(TEXT_RE);
		const ff = line.match(FIELDS_RE);
		const tn = line.match(TONE_RE);
		if (DIAGRAM_RE.test(line)) diagram = true;
		else if (MARKDOWN_RE.test(line)) markdown = true;
		else if (mm) declare(tables, mm[1], {
			kind: STYLE_TABLE,
			entries: stylePairs(mm[2])
		});
		else if (tt) declare(tables, tt[1], {
			kind: TEXT_TABLE,
			entries: textPairs(tt[2])
		});
		else if (ff) objectLists[ff[1]] = ff[2].trim().split(TOKEN_SEP);
		else if (tn) tone = tn[1];
		else body.push(line);
	}
	const labelWidth = [...tmpl.matchAll(LABELS_RE)].reduce((n, m) => Math.max(n, printedWidth(m[1])), 0);
	const spendsSlots = [...body.join("\n").matchAll(SUBST_RE)].some(([, ref]) => !readsBookkeeping(ref)) || body.some((line) => USE_FIELD_RE.test(line));
	const spent = spentFields(body, objectLists);
	const payload = diagram ? PAYLOAD_FENCE : markdown ? PAYLOAD_MARKDOWN : payloadOf(spent.block) ?? (spendsSlots ? "table" : null);
	return {
		tables,
		objectLists,
		body,
		labelWidth,
		tone,
		spendsSlots,
		diagram,
		markdown,
		spends: spent.all,
		payload
	};
}
//#endregion
//#region src/template/load.ts
/** Spelling a `.view` path is this module's job alone. */
const viewFile = (dir, name) => join(dir, name + VIEW_EXT);
/** What a view's image is carried as: the prefix a surface taking bare bytes drops. */
const IMAGE_URI = "data:image/png;base64,";
/** The image beside the view a name resolves to, as a data URI: a shadowing view never wears the shadowed one's. */
function viewImage(name, dirs) {
	const { files } = platform();
	const dir = dirs.find((d) => files.exists(viewFile(d, name)));
	const file = dir && join(dir, name + ".png");
	return file && files.exists(file) ? IMAGE_URI + files.readBase64(file) : void 0;
}
/** The files a (name, type) pair may resolve to, most specific first. */
function candidateFiles(name, type) {
	return type ? [`${name}.${type}${VIEW_EXT}`, name + VIEW_EXT] : [name + VIEW_EXT];
}
/**
* Whether the name resolves to a template on this search path, asked BEFORE a zone opens on it. A view this engine
* cannot draw is not this engine's zone: withholding one only to re-emit it raw is what overwrote, order permitting,
* the render a peer holding the template had answered for the same flush (measured 2026-08-12).
*/
function resolvesView(name, dirs = platform().viewsDir(), type) {
	const list = Array.isArray(dirs) ? dirs : [dirs];
	const { files } = platform();
	return list.some((dir) => candidateFiles(name, type).some((file) => files.exists(join(dir, file))));
}
function loadTemplate(name, dirs = platform().viewsDir(), type) {
	const list = Array.isArray(dirs) ? dirs : [dirs];
	if (list.length === 0) throw new Error(`view ${name}: the views search path is empty`);
	const { files } = platform();
	for (const dir of list.slice(0, -1)) for (const file of candidateFiles(name, type)) {
		const candidate = join(dir, file);
		if (files.exists(candidate)) return parseTemplate(files.read(candidate));
	}
	const last = list[list.length - 1];
	if (type) {
		const typed = join(last, candidateFiles(name, type)[0]);
		if (files.exists(typed)) return parseTemplate(files.read(typed));
	}
	return parseTemplate(files.read(viewFile(last, name)));
}
//#endregion
//#region src/template/substitute.ts
/**
* Kept apart from the scan below so the HOLLOW rule can drop a substitution without this ever running: a field no item
* carries must not be looked up at all, since the lookup is what records a field as READ.
*/
function value(expr, scope, tables, pad) {
	const [rawField, rawTable] = expr.split(":");
	const field = rawField.trim();
	const aligned = pad != null && field !== pad.tail;
	const cell = aligned ? pad.widths[field] : void 0;
	if (pad?.fill === true && cell != null) return markCell(ruleFill(cell));
	if (pad?.fill === true && field === pad.tail) return "";
	const val = lookup(scope, field);
	const table = rawTable ? tables[rawTable.trim()] : void 0;
	if (table?.kind === "text") {
		const word = tableWord(table, val == null ? "" : stringify(val).trim());
		return cell == null ? word : stackCell(word, cell);
	}
	if (val == null) return cell == null ? "" : stackCell("", cell);
	const text0 = stringify(val);
	if (table !== void 0) {
		const key = text0.trim();
		const tag = table.entries[key];
		if (tag) {
			const label = aligned ? Math.max(longestKey(table.entries), cell == null ? 0 : cell - 2) : 0;
			const chipped = chip(tag, padCell(key.toUpperCase(), label));
			return cell == null ? chipped : markCell(chipped);
		}
		if (cell != null) return stackCell(key, cell);
	}
	return cell == null ? text0 : stackCell(text0, cell);
}
/** The name an expression spends, `${label}` and `${label:tone}` alike. */
const fieldOf = (expr) => expr.split(":")[0].trim();
const LEAD_TAG_RE = new RegExp(TAG_SOURCE, "g");
/**
* The furniture between two columns, cut into the three things it carries: closers of the column before, the separator,
* openers of the column after. A template writes all three as one string, so position names none of them and what the
* run closes ITSELF does.
*
* A closer it does not open always survives, or the tone it ends leaks over the rest of the line.
*/
function sift(run, prev, next) {
	if (prev && next) return run;
	const parts = [];
	let at = 0;
	for (const m of run.matchAll(LEAD_TAG_RE)) {
		if (m.index > at) parts.push({
			s: run.slice(at, m.index),
			tag: false
		});
		parts.push({
			s: m[0],
			tag: true
		});
		at = m.index + m[0].length;
	}
	if (at < run.length) parts.push({
		s: run.slice(at),
		tag: false
	});
	const opened = [];
	const role = parts.map(() => "body");
	parts.forEach((p, i) => {
		if (!p.tag) return;
		if (p.s !== RESET_MARK) opened.push(i);
		else if (opened.length) opened.pop();
		else role[i] = "close";
	});
	for (const i of opened) role[i] = "open";
	const pick = (want) => parts.filter((_, i) => role[i] === want).map((p) => p.s).join("");
	return pick("close") + (prev ? pick("body") : "") + (next ? pick("open") : "");
}
/**
* A line with its expressions resolved, and its HOLLOW ones removed along with the text that FOLLOWS them, up to the
* next expression, which is where a template writes a column's separator.
*
* That side and not the other, so the separator written FIRST is the one always left standing: box.view hangs a frange
* off it and thin bars past it, which taking the side before makes impossible. The furniture has to be BALANCED markup
* either way: a template splitting a tag across two columns loses the closer with the column.
*/
function subst(text, scope, tables, pad) {
	const found = [...text.matchAll(SUBST_RE)];
	const shown = found.map((m) => !(pad?.hollow?.has(fieldOf(m[1])) ?? false));
	const rest = shown.map((_, i) => shown.slice(i).includes(true));
	let out = "";
	let from = 0;
	let prev = true;
	found.forEach((m, i) => {
		const at = m.index;
		out += sift(text.slice(from, at), prev && rest[i], shown[i]);
		if (shown[i]) out += value(m[1], scope, tables, pad);
		prev = shown[i];
		from = at + m[0].length;
	});
	return out + sift(text.slice(from), prev, true);
}
//#endregion
//#region src/template/directives.ts
const re$2 = (source) => new RegExp(source);
const ALONE = String.raw`\s*$`;
const REST = String.raw`\s+(.*)$`;
const NAME_THEN_REST = String.raw`[ \t]+(\S+)(.*)$`;
const BOX_RE = re$2(`^${BOX}${ALONE}`);
const BOX_TOKEN_RE = re$2(`^${BOX}${NAME_THEN_REST}`);
const ENDBOX_RE = re$2(`^${ENDBOX}${ALONE}`);
const HEAD_RE = re$2(`^${HEAD}${REST}`);
const RIGHT_RE = re$2(`^${RIGHT}${REST}`);
const FOOT_RE = re$2(String.raw`^${FOOT}[ \t]+(\S+)[ \t]*$`);
const FRAME_RE = re$2(String.raw`^${FRAME}[ \t]+(\S+)[ \t]+(.*)$`);
const ASIDE_RE = re$2(`^${ASIDE}${NAME_THEN_REST}`);
const ENDASIDE_RE = re$2(`^${ENDASIDE}${ALONE}`);
const USE_RE = re$2(`^${USE}${NAME_THEN_REST}`);
const FROM_RE = re$2(String.raw`^[ \t]+${FROM}[ \t]+(\S+)[ \t]*$`);
const EACH_RE = re$2(`^${EACH}${NAME_THEN_REST}`);
const END_RE = re$2(`^${END}${ALONE}`);
const RULE_PREFIX = `${RULE} `;
const isRuleLine = (line) => line === RULE || line.startsWith(RULE_PREFIX);
const ruleLine = (line, scope, tables, pad) => RULE_MARK + subst(line.slice(RULE_PREFIX.length), scope, tables, pad && {
	...pad,
	fill: true
});
const declRe = (name) => re$2(declSource(name));
const LABEL_RE = declRe(LABEL);
const BULLET_RE = declRe(BULLET$1);
const CAP_RE = declRe("cap");
const DECL_RES = Object.keys(DECLS).map(declRe);
/** Whatever the fraction of a cap="1/3" yields, a clamp never erases a column. */
const MIN_CELL = 1;
function asList(val) {
	if (val == null) return [];
	if (Array.isArray(val)) return val;
	return stringify(val).trim() === "" ? [] : [val];
}
/**
* An array is refused deliberately: a block writing `head:` and then a list of items has written something this
* template cannot draw as one line, and spreading it would put `0`, `1`, `2` into the scope as field names.
*/
const isRow = (val) => val != null && typeof val === "object" && !Array.isArray(val);
function zoneLines(scope, field) {
	if (field == null) return [];
	return asList(lookup(scope, field)).map((x) => stringify(x)).filter((l) => l.trim() !== "");
}
function frameTone(scope, field, pairs) {
	const val = lookup(scope, field);
	if (val == null) return void 0;
	const key = stringify(val).trim();
	if (key === "") return void 0;
	for (const pair of pairs.trim().split(TOKEN_SEP)) {
		const eq = pair.indexOf("=");
		if (eq <= 0) continue;
		if (pair.slice(0, eq) === key) return pair.slice(eq + 1) || void 0;
	}
}
function asideRows(name, dirs) {
	let rows;
	try {
		rows = loadTemplate(name, dirs).body;
	} catch {
		return [];
	}
	let first = 0;
	let last = rows.length;
	while (first < last && printedWidth(rows[first]) === 0) first++;
	while (last > first && printedWidth(rows[last - 1]) === 0) last--;
	return rows.slice(first, last);
}
function figureRows(name, dirs, art) {
	const uri = viewImage(name, Array.isArray(dirs) ? dirs : [dirs]);
	if (uri === void 0 || art.length === 0) return art;
	const cols = Math.max(...art.map(printedWidth));
	const blank = " ".repeat(cols);
	return art.map((_, r) => r === 0 ? figureOf$1({
		cols,
		rows: art.length,
		uri
	}) + blank : blank);
}
function useRows(name, field, scope, canvas) {
	if (canvas.drawing.includes(name)) return null;
	let tpl;
	try {
		tpl = loadTemplate(name, canvas.viewsPath);
	} catch {
		return null;
	}
	const data = field == null ? scope : peek(scope, field);
	if (data == null || typeof data !== "object" || Array.isArray(data)) return null;
	if (field != null) lookup(scope, field);
	const sub = {
		...data,
		__labelWidth: tpl.labelWidth
	};
	const rows = renderBody(tpl.body, sub, tpl.tables, tpl.objectLists, {
		...canvas,
		drawing: [...canvas.drawing, name]
	});
	const cls = toneClass(nameField(sub, FIELD_TONE), nameField(sub, FIELD_TYPE), tpl.tone);
	return rows.map((row) => fillTone(row, cls));
}
function renderBody(body, scope, tables, objectLists, canvas) {
	const { limit, viewsPath, inPicture } = canvas;
	const out = [];
	for (let i = 0; i < body.length; i++) {
		const boxToken = body[i].match(BOX_TOKEN_RE);
		const bare = boxToken != null && boxToken[1] === "bare" && boxToken[2].trim() === "";
		if (BOX_RE.test(body[i]) || bare) {
			let head = "";
			let right = "";
			let footField = null;
			let tone;
			const inner = [];
			i++;
			for (; i < body.length && !ENDBOX_RE.test(body[i]); i++) {
				const where = bare ? IN_BOX_BARE : IN_BOX;
				const hm = readsHere(where, HEAD) ? body[i].match(HEAD_RE) : null;
				const rm = readsHere(where, RIGHT) ? body[i].match(RIGHT_RE) : null;
				const fm = readsHere(where, FOOT) ? body[i].match(FOOT_RE) : null;
				const cm = readsHere(where, FRAME) ? body[i].match(FRAME_RE) : null;
				if (hm) head = subst(hm[1], scope, tables);
				else if (rm) right = subst(rm[1], scope, tables);
				else if (fm) footField = fm[1];
				else if (cm) tone = frameTone(scope, cm[1], cm[2]);
				else inner.push(body[i]);
			}
			const drawn = renderBody(inner, scope, tables, objectLists, canvas);
			out.push(...bare ? flowBody(drawn, limit, inPicture) : frameBox(head, right, drawn, zoneLines(scope, footField), tone, limit, inPicture));
			continue;
		}
		const aside = body[i].match(ASIDE_RE);
		const token = aside ? aside[2].trim() : "";
		const align = token === "" ? ALIGN_CENTER : isAlign(token) ? token : null;
		if (aside && align != null) {
			const inner = [];
			i++;
			for (; i < body.length && !ENDASIDE_RE.test(body[i]); i++) inner.push(body[i]);
			const rows = asideRows(aside[1], viewsPath);
			const art = canvas.figures === true ? figureRows(aside[1], viewsPath, rows) : rows;
			const content = limit - BOX_CHROME;
			const main = asideMainWidth(art, content);
			out.push(...composeAside(art, renderBody(inner, scope, tables, objectLists, {
				...canvas,
				limit: main
			}), align, content));
			continue;
		}
		const use = readsHere("top", USE) ? body[i].match(USE_RE) : null;
		const from = use ? use[2].match(FROM_RE) : null;
		if (use && (from != null || use[2].trim() === "")) {
			const rows = useRows(use[1], from ? from[1] : null, scope, canvas);
			if (rows != null) {
				out.push(...rows);
				continue;
			}
		}
		if (isRuleLine(body[i])) {
			out.push(ruleLine(body[i], scope, tables));
			continue;
		}
		const head = body[i].match(EACH_RE);
		const attrs = head ? head[2] : "";
		const labelDecl = attrs.match(LABEL_RE);
		const bulletDecl = attrs.match(BULLET_RE);
		const capDecl = attrs.match(CAP_RE);
		const leftover = DECL_RES.reduce((rest, re) => rest.replace(re, ""), attrs).trim();
		const eachField = head && leftover === "" ? head[1] : null;
		if (eachField != null) {
			const inner = [];
			const heads = [];
			i++;
			while (i < body.length && !END_RE.test(body[i])) {
				const hm = readsHere(IN_EACH, HEAD) ? body[i].match(HEAD_RE) : null;
				if (hm) heads.push(hm[1]);
				else inner.push(body[i]);
				i++;
			}
			const items = asList(lookup(scope, eachField));
			const label = labelDecl?.[1];
			const bullet = bulletDecl?.[1];
			const labelCol = scope.__labelWidth ?? 0;
			const scopeOf = (item, idx) => {
				const itemScope = {
					...scope,
					__item: item,
					__index: idx + 1,
					__label: label == null ? "" : idx === 0 ? label + " ".repeat(Math.max(0, labelCol - printedWidth(label))) : " ".repeat(labelCol)
				};
				if (item && typeof item === "object") Object.assign(itemScope, item);
				if (bullet != null) itemScope.__bullet = subst(bullet, itemScope, tables) + HANG_MARK;
				return itemScope;
			};
			const fields = objectLists[eachField];
			const headRow = peek(scope, FIELD_HEAD);
			const measured = heads.length && isRow(headRow) ? [...items, headRow] : items;
			const pad = {
				widths: columnWidths(measured, fields, [...heads, ...inner], tables),
				hollow: hollowFields(measured, fields),
				tail: fields && fields.length ? fields[fields.length - 1] : void 0
			};
			if (capDecl) {
				const cap = Math.max(MIN_CELL, Math.floor(limit * Number(capDecl[1]) / Number(capDecl[2])));
				const natural = { ...pad.widths };
				for (const f of Object.keys(pad.widths)) pad.widths[f] = Math.min(pad.widths[f], cap);
				const blank = Object.fromEntries(Object.keys(natural).map((f) => [f, ""]));
				const bare = {
					...pad,
					widths: Object.fromEntries(Object.keys(natural).map((f) => [f, 0]))
				};
				const headed = heads.length && isRow(headRow) ? [{
					...scope,
					...headRow
				}] : [];
				const drawn = (lines, at) => lines.filter((l) => !isRuleLine(l)).map((l) => printedWidth(subst(l, {
					...at,
					...blank
				}, tables, bare)));
				let free = limit - Math.max(0, ...headed.flatMap((at) => drawn(heads, at)), ...items.flatMap((item, idx) => drawn(inner, scopeOf(item, idx)))) - Object.values(pad.widths).reduce((a, b) => a + b, 0);
				let short = Object.keys(pad.widths).filter((f) => pad.widths[f] < natural[f]);
				while (free > 0 && short.length) {
					for (const f of short) {
						if (free === 0) break;
						pad.widths[f]++;
						free--;
					}
					short = short.filter((f) => pad.widths[f] < natural[f]);
				}
			}
			if (heads.length && isRow(lookup(scope, "head"))) {
				const headScope = {
					...scope,
					...peek(scope, FIELD_HEAD)
				};
				for (const l of heads) out.push(readsHere(IN_EACH, RULE) && isRuleLine(l) ? ruleLine(l, headScope, tables, pad) : subst(l, headScope, tables, pad));
			}
			const continues = (next) => {
				const first = fields?.[0];
				if (first === void 0 || next === null || typeof next !== "object") return false;
				return stringify(next[first] ?? "").trim() === "";
			};
			items.forEach((item, idx) => {
				const itemScope = scopeOf(item, idx);
				const joined = continues(items[idx + 1]);
				for (const l of inner) {
					const rule = readsHere(IN_EACH, RULE) && isRuleLine(l);
					if (joined && (rule || l.trim() === "")) continue;
					out.push(rule ? ruleLine(l, itemScope, tables, pad) : subst(l, itemScope, tables, pad));
				}
			});
		} else out.push(subst(body[i], scope, tables));
	}
	return out;
}
//#endregion
//#region src/picture/ink.ts
/** The sixteen theme slots, set for the dark page Desktop shows the image on: an image has no theme to ask. */
const THEME_SLOTS = [
	"#000000",
	"#cd3131",
	"#0dbc79",
	"#e5e510",
	"#2472c8",
	"#bc3fbc",
	"#11a8cd",
	"#e5e5e5",
	"#666666",
	"#f14c4c",
	"#23d18b",
	"#f5f543",
	"#3b8eea",
	"#d670d6",
	"#29b8db",
	"#ffffff"
];
const DIM_OPACITY = .55;
/** The ink a run with no colour of its own wears. No ground: the image lies on the page it is shown in. */
const INK = "#e6e6e6";
/** The dark page those inks are set for, laid under a drawing a light page shows in them. */
const GROUND = "#1a1a1a";
const inRange = (n, first, last) => n >= first && n <= last;
const HEX$1 = 16;
const BYTE_DIGITS = 2;
const rgbCss = (rgb) => `#${rgb.map((n) => n.toString(HEX$1).padStart(BYTE_DIGITS, "0")).join("")}`;
/** The ink an index paints with: a theme slot as this page sets it, or the cube's and the ramp's own RGB. */
const slotCss = (n) => {
	if (n < THEME_SLOTS.length) return THEME_SLOTS[n];
	const rgb = indexRgb(n);
	return rgb && rgbCss(rgb);
};
/** A base-sixteen ink's slot, or undefined for any other parameter. */
function baseSlot(n) {
	if (inRange(n, 30, 37)) return n - 30;
	if (inRange(n, 90, 97)) return n - 90 + 8;
}
/** A slot of the theme's sixteen, or undefined for an ink past them. */
const themeSlot = (n) => n !== void 0 && n < THEME_SLOTS.length ? n : void 0;
/** The pen once one sequence is read; an empty or unreadable one is a reset, as a terminal reads it. */
function readSgr(pen, sequence) {
	const p = (SGR.exec(sequence)?.[1] ?? "0").split(";");
	let next = { ...pen };
	for (let i = 0; i < p.length; i++) {
		const n = Number(p[i]);
		if (p[i] === "0" || p[i] === "") next = {};
		else if (p[i] === "1") next.bold = true;
		else if (p[i] === "2") next.dim = true;
		else if (n === 38 || n === 48) {
			const sel = p[i + 1];
			const index = sel === "5" ? Number(p[i + 2]) : void 0;
			const colour = index !== void 0 ? slotCss(index) : sel === "2" ? rgbCss(p.slice(i + 2, i + EXT_SPAN["2"]).map(Number)) : void 0;
			if (n === 38) [next.fg, next.fgSlot] = [colour, themeSlot(index)];
			else [next.bg, next.bgSlot] = [colour, themeSlot(index)];
			i += (EXT_SPAN[sel] ?? 1) - 1;
		} else if (inRange(n, 40, 47) || inRange(n, 100, 107)) {
			next.bgSlot = baseSlot(n - 10);
			next.bg = next.bgSlot === void 0 ? void 0 : slotCss(next.bgSlot);
		} else {
			const slot = baseSlot(n);
			if (slot !== void 0) [next.fg, next.fgSlot] = [slotCss(slot), slot];
		}
	}
	return next;
}
/** The pen as an inline style, empty for a pen that paints nothing. */
const penCss = (pen) => [
	pen.fg && `color:${pen.fg}`,
	pen.bg && `background:${pen.bg}`,
	pen.bold && "font-weight:bold",
	pen.dim && `opacity:${DIM_OPACITY}`
].filter(Boolean).join(";");
/** Every cluster of a line with the column it opens at and the pen it is printed in. */
function* cellsOf(line) {
	let pen = {};
	let col = 0;
	let at = 0;
	const runs = [];
	for (const m of line.matchAll(ANSI_RE)) {
		runs.push({
			text: line.slice(at, m.index),
			pen
		});
		pen = readSgr(pen, m[0]);
		at = m.index + m[0].length;
	}
	runs.push({
		text: line.slice(at),
		pen
	});
	for (const run of runs) for (const c of clusterMap(run.text).values()) {
		const w = clusterWidth(c);
		yield {
			c,
			col,
			w,
			pen: run.pen
		};
		col += w;
	}
}
//#endregion
//#region src/picture/picture.ts
/** The code column of Claude Desktop, which a table cell reaches and a paragraph does not: 735 px wide (2026-11-03). */
const COLUMN = 735;
/** The widths a window narrower than that gives the column, and one past it. */
const BAND_FIRST = 480;
const BAND_STEP = 20;
const BANDS = Array.from({ length: 14 }, (_, i) => BAND_FIRST + i * BAND_STEP);
/** Menlo's advance, the width every column is laid out on. */
const ADVANCE = .602;
const FONT = 14;
const LINE_HEIGHT = 1.45;
/** How far a narrow band may shrink its font, once its lines are as tight as they go. */
const FONT_MIN = 10;
const FONT_STEP = .5;
/** The room a band has to spare goes to blank lines first, then to every line, each capped; the rest centres it. */
const LH_MIN = 1.2;
const LH_MAX = 1.7;
/** How tight a block of fill may go, nothing parting its rows. */
const LH_MIN_FILLED = 1.05;
const BLANK_GROWTH = 2;
/** A blank line spread no further than a text line. */
const UNSPREAD = 1;
/** A row of half blocks, whose pixels join only while its rows touch. */
const PIXEL_LH = 1;
/** Every number the image carries is rounded here: a sixteen-digit float costs bytes and draws nothing more. */
const DECIMALS = 4;
/** The band the code column lights, whose natural height fixes the image's: wider ones spread out, narrower ones tighten. */
const REFERENCE = Math.max(...BANDS.filter((band) => band <= COLUMN));
const SVG_NS = "http://www.w3.org/2000/svg";
const XHTML_NS = "http://www.w3.org/1999/xhtml";
/** What every picture's source opens on, and how a reader of the message knows one was drawn. */
const PICTURE_URI = "data:image/svg+xml;base64,";
const columnsAt = (band, font) => Math.floor(band / (ADVANCE * font));
const fixed = (n) => Number(n.toFixed(DECIMALS));
/** The Block Elements, whose halves draw pixels only while the rows they sit on touch. */
const BLOCKS_FIRST = 9600;
const BLOCKS_LAST = 9631;
/** UTF-8, then base64: no Buffer outside Node. */
const base64 = (text) => btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(""));
const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** What a blank line holds, since an empty row has no line box and would fold to nothing. */
const BLANK_ROW = " ";
/** Every class the markup and the stylesheet must agree on. */
const CLASS = {
	band: "b",
	line: "l",
	rows: "k",
	dashes: "h",
	cell: "c",
	frame: "v",
	gutter: "q",
	figure: "f",
	fill: "g",
	topLeft: "tl",
	topRight: "tr",
	bottomLeft: "bl",
	bottomRight: "br",
	capLeft: "cl",
	capRight: "cr"
};
/** The glyphs drawn as CSS, so a line box taller than the font's never opens a gap in a frame. */
const STROKES$1 = {
	["│"]: CLASS.frame,
	["▎"]: CLASS.gutter
};
const DRAWN = {
	["╭"]: `<span class="${CLASS.topLeft}"><i></i></span>`,
	["╮"]: `<span class="${CLASS.topRight}"><i></i></span>`,
	["╰"]: `<span class="${CLASS.bottomLeft}"><i></i></span>`,
	["╯"]: `<span class="${CLASS.bottomRight}"><i></i></span>`,
	[""]: `<span class="${CLASS.capLeft}"></span>`,
	[""]: `<span class="${CLASS.capRight}"></span>`
};
const ASCII = /^[\x20-\x7e]$/;
const TRAILING_BLANKS = /\s+$/;
/** The grounds a line lays, each cap that closes one folded into it, and the columns of the caps so absorbed. */
function groundsOf(line) {
	const fills = [];
	const caps = [];
	for (const { c, col, w, pen } of cellsOf(line)) {
		if (c === "" || c === "") caps.push({
			col,
			c,
			ink: pen.fg
		});
		if (pen.bg === void 0 || w === 0) continue;
		const last = fills.at(-1);
		if (last && last.ink === pen.bg && last.end === col) last.end = col + w;
		else fills.push({
			start: col,
			end: col + w,
			ink: pen.bg,
			capped: false
		});
	}
	const absorbed = /* @__PURE__ */ new Set();
	for (const cap of caps) {
		const closed = fills.find((f) => f.ink === cap.ink && (cap.c === "" ? f.start === cap.col + 1 : f.end === cap.col));
		if (!closed) continue;
		if (cap.c === "") closed.start = cap.col;
		else closed.end = cap.col + 1;
		closed.capped = true;
		absorbed.add(cap.col);
	}
	return {
		fills,
		absorbed
	};
}
/** The line's figures where they open, and the line without them: the blank cells they lie over stay. */
function liftFigures(line) {
	const figures = [...line.matchAll(FIGURE_RE)].map((m) => ({
		col: displayWidth(line.slice(0, m.index).replace(FIGURE_RE, "").replace(ANSI_RE, "")),
		figure: figureAt(m)
	}));
	return {
		line: figures.length === 0 ? line : line.replace(FIGURE_RE, ""),
		figures
	};
}
/** One drawn line as HTML: every run wears the pen its sequences leave it, laid on the engine's columns, its ground lifted out. */
function rowOf$1(drawn) {
	const { line, figures } = liftFigures(drawn);
	const { fills, absorbed } = groundsOf(line);
	let html = "";
	let inner = "";
	let plain = "";
	let dashes = 0;
	let style = "";
	const strokes = [];
	const flush = () => {
		inner += escapeXml(plain);
		plain = "";
		if (dashes > 0) inner += `<span class="${CLASS.dashes}" style="width:${dashes}ch"></span>`;
		dashes = 0;
	};
	const close = () => {
		flush();
		if (inner !== "") html += style === "" ? inner : `<span style="${style}">${inner}</span>`;
		inner = "";
	};
	for (const { c, col, w, pen } of cellsOf(line)) {
		const here = penCss({
			...pen,
			bg: void 0
		});
		if (here !== style) {
			close();
			style = here;
		}
		if (c === "─") {
			if (plain !== "") flush();
			dashes++;
			continue;
		}
		if (dashes > 0) flush();
		if (absorbed.has(col)) plain += " ";
		else if (c in STROKES$1) {
			strokes.push({
				col,
				cls: STROKES$1[c],
				style: here
			});
			plain += " ";
		} else if (c in DRAWN) {
			flush();
			inner += DRAWN[c];
		} else if (ASCII.test(c) || w === 0) plain += c;
		else {
			flush();
			inner += `<span class="${CLASS.cell}" style="width:${w}ch">${escapeXml(c)}</span>`;
		}
	}
	close();
	return {
		html: html === "" ? BLANK_ROW : html,
		strokes,
		figures,
		fills
	};
}
/** A render's rows, less the blank ones it ends on, which would only sink the image's last line: a figure's are its own. */
function linesOf(drawn) {
	const all = drawn.split("\n");
	const kept = drawn.replace(TRAILING_BLANKS, "").split("\n");
	const reach = Math.max(0, ...all.flatMap((line, r) => [...line.matchAll(FIGURE_RE)].map((m) => r + figureAt(m).rows)));
	return kept.length >= reach ? kept : [...kept, ...all.slice(kept.length, reach)];
}
function rowKind(line) {
	const printed = line.replace(ANSI_RE, "");
	if (groundsOf(line.replace(FIGURE_RE, "")).fills.length && !isPixel(printed)) return "filled";
	if (printed.trim() === "") return "blank";
	return isPixel(printed) ? "pixel" : "text";
}
function isPixel(printed) {
	return [...printed].some((c) => {
		const cp = c.codePointAt(0) ?? 0;
		return c !== "▎" && cp >= BLOCKS_FIRST && cp <= BLOCKS_LAST;
	});
}
const NATURAL = {
	lh: LINE_HEIGHT,
	blank: UNSPREAD
};
/** The spacing that fills `room` em with these rows, or undefined when even the tightest one overflows it. */
function spacing(kinds, room, floored = true) {
	const plain = kinds.filter((k) => k === "text").length;
	const text = plain + kinds.filter((k) => k === "filled").length;
	const blank = kinds.filter((k) => k === "blank").length;
	const free = room - kinds.filter((k) => k === "pixel").length;
	const spread = text + blank;
	if (spread === 0) return free < 0 && floored ? void 0 : {
		lh: LINE_HEIGHT,
		blank: UNSPREAD
	};
	if (free <= spread * LINE_HEIGHT) {
		const lh = Math.max(0, free) / spread;
		return lh < (!floored ? 0 : plain === 0 ? LH_MIN_FILLED : LH_MIN) ? void 0 : {
			lh,
			blank: UNSPREAD
		};
	}
	const blankFactor = blank === 0 ? UNSPREAD : Math.min(BLANK_GROWTH, (free - text * LINE_HEIGHT) / (blank * LINE_HEIGHT));
	if (blankFactor < BLANK_GROWTH && blank > 0) return {
		lh: LINE_HEIGHT,
		blank: blankFactor
	};
	return {
		lh: Math.min(LH_MAX, free / (text + blank * blankFactor)),
		blank: blankFactor
	};
}
/** The largest font whose lines fit the band once spaced, or the smallest font at its tightest when none does. */
function layout(band, room, drawAt) {
	for (let font = FONT;; font -= FONT_STEP) {
		const lines = drawAt(columnsAt(band, font));
		const kinds = lines.map(rowKind);
		const space = spacing(kinds, room / font);
		if (space) return {
			font,
			lines,
			kinds,
			space
		};
		if (font - FONT_STEP < FONT_MIN) return {
			font,
			lines,
			kinds,
			space: spacing(kinds, room / font, false) ?? NATURAL
		};
	}
}
/** What one row stands, in em of its band's font. */
function rowEm(kind, space) {
	if (kind === "pixel") return PIXEL_LH;
	return kind === "blank" ? space.lh * space.blank : space.lh;
}
/** One row's own line height, written only where it differs from the band's. */
const rowStyle = (kind, space) => kind === "text" || kind === "filled" || kind === "blank" && space.blank === UNSPREAD ? "" : ` style="line-height:${fixed(rowEm(kind, space))}"`;
/** Every vertical glyph as one stroke per unbroken run down the same column, in the same kind and the same ink. */
function strokesOf$1(rows, heights) {
	const open = /* @__PURE__ */ new Map();
	let out = "";
	const close = ({ top, height, stroke }) => {
		const ink = stroke.style === "" ? "" : `;${stroke.style}`;
		out += `<i class="${stroke.cls}" style="left:${stroke.col}ch;top:${fixed(top)}em;height:${fixed(height)}em${ink}"></i>`;
	};
	let top = 0;
	rows.forEach((row, r) => {
		const here = /* @__PURE__ */ new Set();
		for (const stroke of row.strokes) {
			const key = `${stroke.col} ${stroke.cls} ${stroke.style}`;
			here.add(key);
			const run = open.get(key);
			if (run) run.height += heights[r];
			else open.set(key, {
				top,
				height: heights[r],
				stroke
			});
		}
		for (const [key, run] of open) {
			if (here.has(key)) continue;
			close(run);
			open.delete(key);
		}
		top += heights[r];
	});
	for (const run of open.values()) close(run);
	return out;
}
/** Every figure laid over the rows it spans, its image named by the class `classOf` gives it. */
function figuresOf(rows, heights, classOf) {
	let out = "";
	let top = 0;
	rows.forEach((row, r) => {
		for (const { col, figure } of row.figures) {
			const height = heights.slice(r, r + figure.rows).reduce((em, h) => em + h, 0);
			out += `<i class="${CLASS.figure} ${classOf(figure.uri)}" style="left:${col}ch;top:${fixed(top)}em;width:${figure.cols}ch;height:${fixed(height)}em"></i>`;
		}
		top += heights[r];
	});
	return out;
}
/** A fill as one shape: a box, rounded by `radius` em when a cap closes it. */
const fillOf = (left, top, width, height, ink, radius) => `<i class="${CLASS.fill}" style="left:${left}ch;top:${top}em;width:${width}ch;height:${height}em;background:${ink}${radius === void 0 ? "" : `;border-radius:${radius}em`}"></i>`;
/**
* Every ground as shapes behind the rows: a capped one and the grounds it touches below as one rounded block, the holes
* under its words filled, the others as one box per unbroken run down the same columns in the same ink.
*/
function fillsOf(rows, heights) {
	const tops = [];
	heights.forEach((_, r) => tops.push(r === 0 ? 0 : tops[r - 1] + heights[r - 1]));
	const taken = /* @__PURE__ */ new Set();
	const touches = (a, b) => a.ink === b.ink && a.start < b.end && b.start < a.end;
	let out = "";
	rows.forEach((row, r) => {
		for (const seed of row.fills) {
			if (!seed.capped || taken.has(seed)) continue;
			taken.add(seed);
			let [first, last, start, end] = [
				r,
				r,
				seed.start,
				seed.end
			];
			for (let below = r + 1; below < rows.length; below++) {
				const joined = rows[below].fills.filter((f) => !taken.has(f) && touches(f, {
					...seed,
					start,
					end
				}));
				if (joined.length === 0) break;
				for (const f of joined) {
					taken.add(f);
					start = Math.min(start, f.start);
					end = Math.max(end, f.end);
				}
				last = below;
			}
			const height = heights.slice(first, last + 1).reduce((em, h) => em + h, 0);
			out += fillOf(start, tops[first], end - start, height, seed.ink, heights[first] / 2);
		}
	});
	const open = /* @__PURE__ */ new Map();
	const close = ({ top, height, f }) => {
		out += fillOf(f.start, top, f.end - f.start, height, f.ink);
	};
	rows.forEach((row, r) => {
		const here = /* @__PURE__ */ new Set();
		for (const f of row.fills) {
			if (taken.has(f)) continue;
			const key = `${f.start} ${f.end} ${f.ink}`;
			here.add(key);
			const run = open.get(key);
			if (run) run.height += heights[r];
			else open.set(key, {
				top: tops[r],
				height: heights[r],
				f
			});
		}
		for (const [key, run] of open) {
			if (here.has(key)) continue;
			close(run);
			open.delete(key);
		}
	});
	for (const run of open.values()) close(run);
	return out;
}
const C = CLASS;
const CORNERS = [
	C.topLeft,
	C.topRight,
	C.bottomLeft,
	C.bottomRight
];
const CAPS = [C.capLeft, C.capRight];
const among = (classes, tail = "") => classes.map((c) => `.${c}${tail}`).join(",");
const CSS = `.${C.band}{display:none}.${C.line}{white-space:pre}.${C.rows}{position:relative;z-index:0}.${C.rows}>.${C.fill}{z-index:-1}.${C.rows}>i{position:absolute;width:1ch;background:linear-gradient(currentColor,currentColor) no-repeat}.${C.rows}>.${C.frame}{background-position:center;background-size:1px 100%}.${C.rows}>.${C.gutter}{background-position:left;background-size:25% 100%}.${C.rows}>.${C.figure}{background:center/contain no-repeat}${among([
	C.dashes,
	C.cell,
	...CORNERS,
	...CAPS
])}{display:inline-block;height:1lh;vertical-align:top}.${C.dashes}{background:linear-gradient(currentColor,currentColor) no-repeat center/100% 1px}.${C.cell}{text-align:center}${among([...CORNERS, ...CAPS])}{width:1ch;position:relative}${among(CORNERS, " i")}{position:absolute;border:0 solid currentColor}.${C.topLeft} i{left:50%;top:50%;right:0;bottom:0;border-width:1px 0 0 1px;border-top-left-radius:.5ch}.${C.topRight} i{left:0;top:50%;right:50%;bottom:0;border-width:1px 1px 0 0;border-top-right-radius:.5ch}.${C.bottomLeft} i{left:50%;top:0;right:0;bottom:50%;border-width:0 0 1px 1px;border-bottom-left-radius:.5ch}.${C.bottomRight} i{left:0;top:0;right:50%;bottom:50%;border-width:0 1px 1px 0;border-bottom-right-radius:.5ch}${among(CAPS)}{background:currentColor}.${C.capLeft}{border-radius:100% 0 0 100%/50% 0 0 50%}.${C.capRight}{border-radius:0 100% 100% 0/0 50% 50% 0}`;
/** What would close an image's alt text, its link, or the table cell it sits in, early. */
const ALT_BREAKERS = /[[\]()|]/g;
/** A table of one empty-headed cell, the image's own row under it. */
const DELIM_CELL$1 = "---";
const cellRow = (text) => `| ${text} |`;
/** Whether the zones leave for a surface other than a terminal: a picture, or a host laying them out as one. */
const leavesTerminal = (options) => options?.picture === true;
/** Whether a host lays the zones out on a surface with no grid of cells, where two columns cannot be rows side by side. */
const laysPicture = (options) => options?.lay !== void 0 && options.picture === true;
/**
* What a zone leaves as: its own render for a terminal, what a host laying it out puts in its place, or one image whose
* every band `draw` lays out again.
*/
function drawnFor(options, alt, draw, written) {
	if (options?.lay !== void 0) {
		const inPicture = options.picture === true;
		return options.lay(draw({
			...options,
			inPicture,
			withFigures: inPicture || options.images === true
		}), written);
	}
	if (options?.picture !== true) return draw(options);
	return picture((columns) => draw({
		...options,
		inPicture: true,
		withFigures: true,
		width: columns
	}), alt);
}
/** One band as its own SVG: its rows, their strokes and their figures, laid at the font and spacing it settled on. */
function bandOf(i, band, h, laid, classOf, ink = INK) {
	const { font, lines, kinds, space } = laid;
	const rows = lines.map(rowOf$1);
	const heights = kinds.map((k) => rowEm(k, space));
	const body = fillsOf(rows, heights.map(fixed)) + rows.map((row, r) => `<div class="${C.line}"${rowStyle(kinds[r], space)}>${row.html}</div>`).join("") + strokesOf$1(rows, heights) + figuresOf(rows, heights, classOf);
	const ground = `font:${font}px/${fixed(space.lh)} Menlo,Consolas,monospace;color:${ink};height:100%;display:flex;flex-direction:column;justify-content:safe center`;
	return `<svg class="${C.band} ${C.band}${i}" width="100%" height="100%" viewBox="0 0 ${band} ${h}" preserveAspectRatio="xMinYMin meet"><foreignObject width="${band}" height="${h}"><div xmlns="${XHTML_NS}" style="${ground}"><div class="${C.rows}">${body}</div></div></foreignObject></svg>`;
}
/** A figure as the one document a surface draws: its image over the pixels its cells hold. */
function figureSvg({ cols, rows, uri }) {
	const [w, h] = [cols, rows * 2];
	return `<svg xmlns="${SVG_NS}" viewBox="0 0 ${w} ${h}"><image href="${uri}" width="${w}" height="${h}"/></svg>`;
}
/** A light page shows the dark ground under a drawing whose inks are set for it. */
const GROUNDED = `@media(prefers-color-scheme:light){:root{background:${GROUND}}}`;
/** A cell laid as text stands twice as tall as it is wide: a figure's rows keep that share of the cells they cover. */
const CELL_SPACE = {
	lh: 2 * ADVANCE,
	blank: UNSPREAD
};
/**
* A drawing as one image over the cells it took: its rectangle blank, the first row carrying the figure. For a surface
* whose lines of text do not touch, where a drawing made of rows would come apart.
*/
function drawingRows(drawn, onLight) {
	if (!drawn.length) return drawn;
	const lines = linesOf(drawn.join("\n"));
	const cols = Math.max(...drawn.map((row) => displayWidth(row.replace(ANSI_RE, ""))));
	const kinds = lines.map(rowKind);
	const width = fixed(cols * ADVANCE * FONT);
	const height = fixed(kinds.reduce((em, kind) => em + rowEm(kind, CELL_SPACE), 0) * FONT);
	const sided = (side, i, ink) => bandOf(i, width, height, {
		font: FONT,
		lines: linesOf(side.join("\n")),
		kinds,
		space: CELL_SPACE
	}, () => "", ink);
	const svgOf = (bands, lit) => `<svg xmlns="${SVG_NS}" viewBox="0 0 ${width} ${height}"><style>${CSS}.${C.band}0{display:inline}${lit}</style>${bands.join("")}</svg>`;
	const figured = (svg) => ({
		cols,
		rows: drawn.length,
		uri: PICTURE_URI + base64(svg)
	});
	const dark = sided(drawn, 0, INK);
	const both = onLight?.length === drawn.length && figured(svgOf([dark, sided(onLight, 1, "#1a1a1a")], `@media(prefers-color-scheme:light){.${C.band}0{display:none}.${C.band}1{display:inline}}`));
	const held = both && figureSvg(both).length <= 131072 ? both : figured(svgOf([dark], GROUNDED));
	const blank = " ".repeat(cols);
	const figure = figureOf$1(held);
	return drawn.map((_, r) => r === 0 ? figure + blank : blank);
}
/** One view, drawn at every band, as a markdown image. */
function picture(draw, alt) {
	const drawn = /* @__PURE__ */ new Map();
	const drawAt = (columns) => {
		const known = drawn.get(columns);
		if (known) return known;
		const lines = linesOf(draw(columns));
		drawn.set(columns, lines);
		return lines;
	};
	const images = /* @__PURE__ */ new Map();
	const classOf = (uri) => {
		const known = images.get(uri);
		if (known) return known;
		const cls = `${C.figure}${images.size}`;
		images.set(uri, cls);
		return cls;
	};
	const naturalEm = (lines) => lines.map(rowKind).reduce((em, k) => em + rowEm(k, NATURAL), 0);
	const svgOf = (width, height, bands, lit) => {
		const sources = [...images].map(([uri, cls]) => `.${C.rows}>.${cls}{background-image:url(${escapeXml(uri)})}`);
		return `<svg xmlns="${SVG_NS}" viewBox="0 0 ${width} ${height}"><style>${CSS}${sources.join("")}${lit.join("")}${GROUNDED}</style>${bands.join("")}</svg>`;
	};
	const atFont = BANDS.map((band) => drawAt(columnsAt(band, FONT)).join("\n"));
	let svg;
	if (atFont.every((lines) => lines === atFont[0])) {
		const lines = drawAt(columnsAt(COLUMN, FONT));
		const h = fixed(naturalEm(lines) * FONT);
		const laid = {
			font: FONT,
			lines,
			kinds: lines.map(rowKind),
			space: NATURAL
		};
		svg = svgOf(COLUMN, h, [bandOf(0, COLUMN, h, laid, classOf)], [`.${C.band}0{display:inline}`]);
	} else {
		const height = fixed(naturalEm(drawAt(columnsAt(REFERENCE, FONT))) * FONT);
		const bands = BANDS.map((band, i) => {
			const h = fixed(height * band / REFERENCE);
			return bandOf(i, band, h, layout(band, h, drawAt), classOf);
		});
		const lit = BANDS.map((band, i) => `@media (min-width:${i === 0 ? 0 : band}px){.${C.band}{display:none}.${C.band}${i}{display:inline}}`);
		svg = svgOf(REFERENCE, height, bands, lit);
	}
	const image = `![${alt.replace(ALT_BREAKERS, "")}](${PICTURE_URI}${base64(svg)})`;
	return "\n" + [
		cellRow(""),
		cellRow(DELIM_CELL$1),
		cellRow(image)
	].join("\n") + "\n";
}
//#endregion
//#region src/diagram/draw.ts
/** The SIDE a drawing is painted for, in the two words the renderer's `background` option takes. */
const DARK_BACKGROUND = "dark";
const LIGHT_BACKGROUND = "light";
/** Mermaid's own default palette: what an unasked drawing takes, so a diagram looks here as it does on a forge. */
const UNASKED_THEME = "default";
/** No padding inside a node's frame: the tighter drawing a terminal column can afford. */
const UNASKED_BORDERS = "padless";
/**
* The header naming a flowchart's direction, and the only directions a caller may force: `BT` and `RL` are deliberate
* rarities and stay the author's word. Anchored to a line's start, so a label spelling `graph TD` is text.
*/
const FLOWCHART_DIRECTION_RE = /^([ \t]*(?:flowchart|graph)[ \t]+)(TD|TB|LR)\b/m;
/** What a renderer ends its output with, and what a DRAWING does not include. */
const TRAILING_NEWLINES = /\n+$/;
/** The same graph, asked to run in `direction`. A source whose header names no arbitrable direction is untouched. */
function orient(source, direction) {
	return source.replace(FLOWCHART_DIRECTION_RE, `$1${direction}`);
}
function sizeOf(drawn) {
	const lines = drawn.split("\n");
	return {
		cols: Math.max(...lines.map(printedWidth)),
		lines: lines.length
	};
}
/**
* One diagram source, drawn to the text a terminal shows.
*
* THROWS where the source declares no type the renderer knows and where the renderer answers a void, and that is the
* contract: the caller's fail-open turns the throw into the block's own markdown on screen, which for a diagram source
* is a graph that draws itself anywhere the hook does not run.
*
* `height` is a ceiling the renderer tightens toward, never a promise: a graph that cannot get that short comes back
* as short as it gets. `whole` THROWS where the drawing only fits folded, for a caller with somewhere better to put it
* than a graph cut into strips.
*/
function drawDiagram(renderer, cache, paint, source, width, direction, height, whole = false) {
	const once = (towards) => {
		const key = {
			source: towards === void 0 ? source : orient(source, towards),
			width,
			paint,
			height
		};
		const hit = cache.get(key);
		if (hit !== void 0) return hit;
		const drawing = draw(renderer, key);
		cache.set(key, drawing);
		return drawing;
	};
	const drawing = once(direction);
	if (whole && drawing.folded) throw new Error(`diagram: wider than the ${width} columns it was given`);
	if (height === void 0 || direction !== void 0) return drawing.drawn;
	const declared = source.match(FLOWCHART_DIRECTION_RE)?.[2];
	const lines = sizeOf(drawing.drawn).lines;
	if (declared === void 0 || lines <= height) return drawing.drawn;
	const turned = once(declared === "LR" ? "TD" : "LR");
	return !turned.folded && sizeOf(turned.drawn).lines < lines ? turned.drawn : drawing.drawn;
}
/** One drawing, laid out: THROWS on a source the renderer does not know, and where it answers a void. */
function draw(renderer, { source, width, paint, height }) {
	if (renderer.declaredType(source) === void 0) throw new Error("diagram: the source declares no type the renderer knows");
	const theme = renderer.THEMES.has(paint.theme) ? paint.theme : UNASKED_THEME;
	const borders = renderer.BORDER_MODES.includes(paint.borders ?? "") ? paint.borders : UNASKED_BORDERS;
	const text = renderer.renderThemedText(source, {
		width,
		height,
		background: paint.background,
		borders
	}, theme);
	const folded = text.plain.split("\n").some((line) => renderer.displayWidth(line) > width);
	const drawn = renderer.printToConsole(text, width, paint.background);
	if (drawn.trim() === "") throw new Error("diagram: the renderer drew nothing");
	return {
		drawn: drawn.replace(TRAILING_NEWLINES, ""),
		folded
	};
}
//#endregion
//#region src/markdown.ts
const BULLET = "• ";
/** The glyph box.view draws its gutter with: a quote here reads as the quote view's band. */
const QUOTE_BAR = `▎ `;
/** One level of list nesting, and the indent a code line sits at. */
const NEST = "  ";
const HEADING_TAG = "b";
/** A tab in a list's indent counts as this many spaces, CommonMark's own stop. */
const TAB_STOP = 4;
/** The fewest columns a fold may be handed, so a deep list in a narrow column still prints rather than throws. */
const MIN_ROOM = 1;
const HEADING_RE = /^ {0,3}#{1,6}[ \t]/;
const HEADING_MARK = "#";
/** Three or more of one of these, spaces between allowed, is a thematic break. */
const RULE_MARKS = "-*_";
const RULE_MIN = 3;
const RULE_INDENT_MAX = 3;
const ITEM_RE$1 = /^([ \t]*)([-*+]|\d{1,9}[.)])[ \t]+(.*)$/;
const ORDERED_RE = /^\d/;
const QUOTE_RE = new RegExp(String.raw`^[ \t]*${">"}[ \t]?(.*)$`);
const FENCE_RE = new RegExp(String.raw`^[ \t]*(${"`"}{3,})`);
function fold(block, width) {
	return foldText(block.styled === true ? block.text : inertText(block.text), Math.max(MIN_ROOM, width - printedWidth(block.lead))).map((row, i) => (i === 0 ? block.lead : block.hang) + row);
}
/** A heading's text: the marks off its head, and the optional closing run off its tail. Parsed by string. */
function headingText(line) {
	const words = line.trim().split(/[ \t]+/).slice(1);
	if (words.length && words[words.length - 1].split(HEADING_MARK).join("") === "") words.pop();
	return words.join(" ");
}
function isRule(line) {
	const indent = line.length - line.trimStart().length;
	const marks = line.trim().split(/[ \t]/).join("");
	return indent <= RULE_INDENT_MAX && marks.length >= RULE_MIN && RULE_MARKS.includes(marks[0]) && marks.split(marks[0]).join("") === "";
}
const indentWidth = (indent) => indent.split("	").join(" ".repeat(TAB_STOP)).length;
/** The source drawn to `width`, one string of rows, every piece of it message text neutralised before it is styled. */
function drawMarkdown(source, width) {
	const out = [];
	let open = null;
	let fence = null;
	const flush = () => {
		if (open !== null) out.push(...fold(open, width));
		open = null;
	};
	for (const line of source.split("\n")) {
		if (fence !== null) {
			if (line.trim().startsWith(fence) && line.trim().split("`").join("") === "") fence = null;
			else out.push(...foldText(inert(line), Math.max(MIN_ROOM, width - 2)).map((r) => NEST + r));
			continue;
		}
		const opener = line.match(FENCE_RE);
		if (opener) {
			flush();
			fence = opener[1];
			continue;
		}
		if (line.trim() === "") {
			flush();
			if (out.length && out[out.length - 1] !== "") out.push("");
			continue;
		}
		if (isRule(line)) {
			flush();
			out.push("─".repeat(width));
			continue;
		}
		if (HEADING_RE.test(line)) {
			flush();
			const text = spanOpen(HEADING_TAG) + inertText(headingText(line)) + spanClose(HEADING_TAG);
			out.push(...fold({
				lead: "",
				hang: "",
				text,
				styled: true
			}, width));
			continue;
		}
		const item = line.match(ITEM_RE$1);
		if (item) {
			flush();
			const depth = NEST.repeat(Math.floor(indentWidth(item[1]) / 2));
			const marker = ORDERED_RE.test(item[2]) ? `${item[2]} ` : BULLET;
			open = {
				lead: depth + marker,
				hang: depth + " ".repeat(printedWidth(marker)),
				text: item[3]
			};
			continue;
		}
		const quote = line.match(QUOTE_RE);
		if (quote) {
			if (open?.lead !== QUOTE_BAR) {
				flush();
				open = {
					lead: QUOTE_BAR,
					hang: QUOTE_BAR,
					text: quote[1]
				};
			} else open.text += ` ${quote[1]}`;
			continue;
		}
		if (open !== null) open.text += ` ${line.trim()}`;
		else open = {
			lead: "",
			hang: "",
			text: line.trim()
		};
	}
	flush();
	while (out.length && out[out.length - 1] === "") out.pop();
	return out.join("\n");
}
//#endregion
//#region src/template/view-data.ts
const re$1 = (source) => new RegExp(source);
/** What a field may be CALLED, whichever way it arrives: a word, never opening on a digit. One shape, both readings. */
const FIELD_NAME = String.raw`[A-Za-z_][\w-]*`;
const FIELD_NAME_RE = re$1(`^${FIELD_NAME}$`);
/** One pair, the key NAMED and the value OPAQUE to end of line. Indented or not is what parts the two matchers below. */
const PAIR_SOURCE = String.raw`(${FIELD_NAME})${":"}[ \t]?(.*)$`;
/** `key: value`. An empty value OPENS a list instead. */
const KV_RE = re$1(`^${PAIR_SOURCE}`);
/** `- item`, an entry appended to the list the key above opened. */
const ITEM_RE = re$1(String.raw`^[ \t]*${"-"}[ \t]+(.*)$`);
/** The same pair, INDENTED: it belongs to the key above rather than to the block. The indent is the whole signal. */
const NESTED_KV_RE = re$1(`^[ \t]+${PAIR_SOURCE}`);
/** A leading @fields field takes ONE token; whatever follows is the next field's. */
const LEADING_FIELD_RE = /^(\S+)[ \t]+([\s\S]*)$/;
/** A line opening on an indent, which is what lets it continue the value above. */
const INDENTED_RE = /^[ \t]/;
/** Trailing blanks, dropped so an invisible tail never lands inside a value. */
const TRAILING_WS_RE = /\s+$/;
function inertData(data) {
	const walk = (v) => {
		if (typeof v === "string") return inert(v);
		if (Array.isArray(v)) return v.map(walk);
		if (v !== null && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
		return v;
	};
	return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, walk(v)]));
}
function splitFields(item, fields) {
	const obj = {};
	let rest = item;
	for (let i = 0; i < fields.length - 1; i++) {
		const m = rest.match(LEADING_FIELD_RE);
		if (m) {
			obj[fields[i]] = m[1];
			rest = m[2];
		} else {
			obj[fields[i]] = rest;
			rest = "";
		}
	}
	obj[fields[fields.length - 1]] = rest;
	return obj;
}
function parseData(text, objectLists = {}) {
	return readData(text, objectLists).data;
}
/** The fields, and the lines no rule claimed, which is what a render refuses a block on. */
function readData(text, objectLists = {}) {
	const data = {};
	const stray = [];
	let list = null;
	let map = null;
	let open = "";
	let listFields = null;
	for (const raw of text.split("\n")) {
		const line = raw.replace(TRAILING_WS_RE, "");
		if (!line.trim()) continue;
		const item = line.match(ITEM_RE);
		if (item && list) {
			list.push(listFields ? splitFields(item[1], listFields) : item[1]);
			continue;
		}
		const nested = line.match(NESTED_KV_RE);
		if (nested && (map !== null || list !== null && list.length === 0)) {
			if (map === null) {
				map = {};
				data[open] = map;
				list = null;
				listFields = null;
			}
			map[nested[1]] = nested[2];
			continue;
		}
		const kv = line.match(KV_RE);
		if (kv) {
			const [, key, val] = kv;
			map = null;
			open = key;
			if (val === "") {
				list = [];
				listFields = objectLists[key] ?? null;
				data[key] = list;
			} else {
				data[key] = val;
				list = null;
				listFields = null;
			}
			continue;
		}
		if (INDENTED_RE.test(line)) {
			const more = line.trimStart();
			if (list === null && map === null && typeof data[open] === "string") {
				data[open] = `${data[open]}\n${more}`;
				continue;
			}
			const last = list?.length ? list.length - 1 : -1;
			if (list !== null && last >= 0 && typeof list[last] === "string") {
				list[last] = `${list[last]}\n${more}`;
				continue;
			}
		}
		stray.push(line);
	}
	return {
		data,
		stray
	};
}
/** The two cells a table of TWO columns lands in. A row carrying these and nothing else is what the arity test IS. */
const PAIR_CELLS = [FIELD_LABEL, FIELD_CONTENT];
function isPair(row) {
	if (row === null || typeof row !== "object" || Array.isArray(row)) return false;
	const cells = row;
	return Object.keys(cells).length === PAIR_CELLS.length && PAIR_CELLS.every((name) => typeof cells[name] === "string");
}
/** The rows of a two-column table, or null for any other arity: their own keys are what say how wide they were. */
function pairRows(rows) {
	if (!Array.isArray(rows) || rows.length === 0) return null;
	const pairs = [];
	for (const row of rows) {
		if (!isPair(row)) return null;
		pairs.push(row);
	}
	return pairs;
}
/**
* The rows a TWO-column table carried (no other arity), read as the named fields a block writes: the first cell names
* the field, lowercased (empty continues the field above), a value opening `- ` appends to that field's list, anything
* else is a scalar. An illegal name is SKIPPED, never a parse failure: this layer is as total as parseData. Nothing
* here neutralises, a cell arrives from the carrier already inert.
*/
function derive(rows, objectLists) {
	const pairs = pairRows(rows);
	if (pairs === null) return {};
	const data = {};
	let open = "";
	for (const row of pairs) {
		const named = row[FIELD_LABEL].trim().toLowerCase();
		if (named !== "") {
			if (!FIELD_NAME_RE.test(named)) continue;
			open = named;
		}
		if (open === "") continue;
		const value = row[FIELD_CONTENT];
		const item = value.match(ITEM_RE);
		if (item === null) {
			data[open] = value;
			continue;
		}
		const standing = data[open];
		if (standing !== void 0 && !Array.isArray(standing)) continue;
		const list = Array.isArray(standing) ? standing : [];
		const fields = objectLists[open];
		list.push(fields ? splitFields(item[1], fields) : item[1]);
		data[open] = list;
	}
	for (const reserved of [
		FIELD_ROWS,
		FIELD_HEAD,
		FIELD_TYPE,
		FIELD_TONE
	]) delete data[reserved];
	return data;
}
/**
* The SECOND way in: a payload's own fields, with the named reading of a two-column table folded UNDER them, so
* `rows` and `head` keep their shape and precedence. The same object comes back when there is nothing to derive.
*/
function namedFields(data, objectLists = {}) {
	const named = derive(data[FIELD_ROWS], objectLists);
	return Object.keys(named).length === 0 ? data : {
		...named,
		...data
	};
}
//#endregion
//#region src/template/render.ts
/** One view drawn inside a column of a split: what renderView does, in a box the caller has already measured. */
function renderColumn(name, data, dir, injected, options, dressing, column) {
	return traceView(name, data, dir, injected, options, dressing, column).out;
}
/** The render, discarding what it recorded. What the runtime spends, and what every host has always called. */
function renderView(name, data, dir = platform().viewsDir(), injected, options, dressing) {
	return traceView(name, data, dir, injected, options, dressing).out;
}
function traceView(name, data, dir = platform().viewsDir(), injected, options, dressing, column) {
	if (name === "split" || name === "aside") throw new Error(`view ${name}: lays out the zones under its decorator, never a payload`);
	const { tables, objectLists, body, labelWidth, tone, spendsSlots, diagram, markdown, payload } = loadTemplate(name, dir, dressing?.type);
	const limit = column?.width ?? platform().width(options);
	if (dressing?.payload !== void 0 && payload !== null && dressing.payload !== payload) throw new Error(`view ${name}: a ${dressing.payload} payload, and this view takes ${payload}`);
	if (diagram && dressing?.payload !== "fence") throw new Error(`view ${name}: a diagram arrives under its own \`\`\`${DIAGRAM_INFO} fence`);
	if (markdown && dressing?.payload !== "markdown") throw new Error(`view ${name}: markdown arrives under its own \`\`\`${MARKDOWN_INFO} fence`);
	let scope;
	if (typeof data === "string") {
		const read = readData(data, objectLists);
		if (read.stray.length) throw new Error(`view ${name}: no field claims the line "${read.stray[0]}"`);
		scope = inertData(read.data);
	} else scope = namedFields(data, objectLists);
	if (!diagram && !markdown && typeof scope["content"] === "string" && scope["flow"] === void 0) {
		const flow = scope[FIELD_CONTENT].split("\n").filter((l) => l !== "");
		scope = {
			...scope,
			[FIELD_FLOW]: flow.join(" ")
		};
	}
	let onLight;
	if (diagram) {
		const renderDiagram = platform().diagram;
		if (renderDiagram === void 0) throw new Error(`view ${name}: no diagram renderer on this platform`);
		const source = String(scope["content"] ?? "");
		const drawnFor = (side) => inert(renderDiagram(source, limit, options?.stateDir, void 0, void 0, column?.height, column !== void 0, side));
		const sides = laysPicture(options);
		scope = {
			...scope,
			[FIELD_CONTENT]: drawnFor(sides ? DARK_BACKGROUND : void 0)
		};
		if (sides) onLight = { [FIELD_CONTENT]: drawnFor(LIGHT_BACKGROUND) };
	}
	if (markdown) scope = {
		...scope,
		[FIELD_CONTENT]: drawMarkdown(String(scope["content"] ?? ""), limit)
	};
	if (Object.keys(scope).length === 0 && dressing?.type == null) {
		if (typeof data === "string" && data.trim() !== "") throw new Error(`view ${name}: no fields parsed`);
		if (spendsSlots) throw new Error(`view ${name}: nothing to fill its slots`);
	}
	const got = Object.keys(injected == null ? scope : {
		...scope,
		...injected
	});
	const full = injected == null ? scope : {
		...scope,
		...injected
	};
	full.__labelWidth = labelWidth;
	if (dressing?.type != null) full[FIELD_TYPE] = dressing.type;
	const read = /* @__PURE__ */ new Set();
	full.__read = read;
	let out;
	try {
		const bodyOf = (fields) => renderBody(body, fields, tables, objectLists, {
			limit,
			viewsPath: dir,
			drawing: [],
			inPicture: options?.inPicture === true,
			figures: options?.withFigures === true
		});
		out = bodyOf(full);
		out = out.flatMap((l) => holdsCells(l) ? wrapLine(l, limit) : [l]);
		if (options?.withFigures === true) out = figureRows(name, dir, out);
		const rowsOf = (rows) => rows.join("\n").split("\n");
		if (onLight !== void 0) out = drawingRows(rowsOf(out), rowsOf(bodyOf({
			...full,
			...onLight
		})));
	} finally {
		delete full.__read;
		delete full.__labelWidth;
	}
	if (spendsSlots && got.length && !got.some((key) => read.has(key))) throw new Error(`view ${name}: reads none of the fields it was given`);
	const cls = toneClass(dressing?.tone, nameField(full, FIELD_TONE), nameField(full, FIELD_TYPE), tone);
	const drawn = renderTags(fillTone(markCode(out.join("\n")), cls));
	return {
		out: inertForHost(inertListOpeners(WRAP_MARKS.reduce((s, m) => s.split(m).join(""), dropInert(drawn)))),
		read
	};
}
//#endregion
//#region src/platform/fleet.ts
/** The two carriers a zone can ride, spelled by the store because the key is the store's own naming. */
const FENCED_ZONE = "fenced";
const DECORATED_ZONE = "decorated";
/**
* The name a zone's piece is filed under: the carrier, the view, and the zone's ordinal among that view's zones on
* that carrier, in the order written. Every part is filename-safe by construction: a view name is `[\w-]+` before any
* carrier engages it, and the parts can never impersonate each other, the ordinal being the one part that is digits.
*/
function zoneKey(kind, view, ordinal) {
	return `${kind}-${view}-${ordinal}`;
}
let DEFERRED = /* @__PURE__ */ new Set();
/** Whether another engine on this machine WON this view's election, so this one leaves the zone for it. */
function defersView(name) {
	return DEFERRED.has(name);
}
let ROLE = "off";
/** This flush's part in the composition, as the election cast it. */
function composeRole() {
	return ROLE;
}
//#endregion
//#region src/host.ts
/** The success, spelled once for both carriers. */
function okOutcome() {
	return {
		ok: true,
		error: null
	};
}
/** The failure, from a throw or from a reason already in words: ONE spelling of how an error becomes the report. */
function failedOutcome(reason) {
	return {
		ok: false,
		error: reason instanceof Error ? reason.message : String(reason)
	};
}
/** The line drawn in the strict view's place. A host is a program, not a message: it may spend the palette. */
function strictLine(strict) {
	return renderTags(strict.failedLine);
}
//#endregion
//#region src/carrier/decorator.ts
/** Every spelling read, the taught one first: a pair of what opens the line and what ends it. */
const FORMS = [[DECORATOR_HINT, DECORATOR_CLOSE], [LEGACY_DECORATOR_HINT, "}"]];
/** Whether a text can hold a decorator at all, in any spelling: the cheap test before any line is read. */
const holdsDecorator = (text) => FORMS.some(([hint]) => text.includes(hint));
const re = (source) => new RegExp(source);
const NAME_RE = /^[\w-]+$/;
/** Spelled from the FIELDS they land in: a rename there must never leave this pattern behind. */
const ATTR_RE = re(String.raw`^(${FIELD_TYPE}|${FIELD_TONE})${":"}([\w-]+)$`);
/** A comma, whitespace, or both: `@{view:table, type:warning}` is `@{view:table type:warning}`. */
const ATTR_SEP = /[,\s]+/;
function parseDecorator(line) {
	const t = line.trim();
	const form = FORMS.find(([hint, close]) => t.startsWith(hint) && t.endsWith(close));
	if (form === void 0) return null;
	const [view, ...attrs] = t.slice(form[0].length, -form[1].length).split(ATTR_SEP).filter((part) => part !== "");
	if (view == null || !NAME_RE.test(view)) return null;
	const deco = { view };
	for (const attr of attrs) {
		const m = attr.match(ATTR_RE);
		if (m === null) return null;
		if (m[1] === "type") deco.type = m[2];
		else deco.tone = m[2];
	}
	return deco;
}
/**
* Does a decorator have a payload at all? Its EXISTENCE and its EXTENT are two questions: asking the pipe scanner where
* the zone ends makes everything it cannot read look like NOTHING, and an empty zone is how a static view is summoned.
*/
function hasPayload(lines, below, stop) {
	return below < stop && lines[below].trim() !== "";
}
/** A pipe is an alternation anywhere else, so the mark is escaped ONCE here and the patterns below compose. */
const TABLE_SOURCE = `\\|`;
const PIPE_LINE_RE = re(String.raw`^[ \t]*${TABLE_SOURCE}`);
const QUOTE_LINE_RE = re(String.raw`^[ \t]*${">"}`);
/** The ONE ordinary fence a decorator may claim: the diagram's info string, exact, and nothing else opens the shape. */
const FENCE_OPEN_RE = re(String.raw`^[ \t]*${"```"}${DIAGRAM_INFO}[ \t]*$`);
/** What closes it: a bare run of at least the fence's own ticks, as fences.ts reads one. An info'd run stays body. */
const FENCE_CLOSE_RE = re(String.raw`^[ \t]*${"```"}` + "```"[0] + String.raw`*[ \t]*$`);
/**
* A markdown fence opens on ANY run of three ticks or more, so a body holding a code fence of its own can be written
* under a longer one, markdown's own rule. Only a bare run at least as long closes it.
*/
const MARKDOWN_OPEN_RE = re(String.raw`^[ \t]*(${"```"}${"```"[0]}*)${MARKDOWN_INFO}[ \t]*$`);
const closesRun = (line, run) => {
	const t = line.trim();
	return t.startsWith(run) && t.split("```"[0]).join("") === "";
};
/** The marker off a body line, and the one optional space markdown allows after `>`. */
const QUOTE_PREFIX_RE = re(String.raw`^[ \t]*${">"}[ \t]?`);
const MARKER_RE = new RegExp(`^${MARKER_SOURCE}$`);
/** Where each line of a text begins, so a line can be placed against a fence's span. */
function lineStarts(lines) {
	const starts = [];
	let at = 0;
	for (const line of lines) {
		starts.push(at);
		at += line.length + 1;
	}
	return starts;
}
const CELL = String.raw`((?:\\${TABLE_SOURCE}|[^${TABLE_SOURCE}\n])*)`;
const DELIM_CELL = String.raw`[ \t]*:?-+:?[ \t]*`;
/** A row of `n` cells, and the delimiter under it. One source, so the two can never disagree on what a column is. */
const rowSource = (n, cell) => `^[ \t]*${TABLE_SOURCE}${Array.from({ length: n }, () => cell).join(TABLE_SOURCE)}${TABLE_SOURCE}[ \t]*$`;
/** The LAST cell of a data row, greedy to the closing delimiter, so the bare pipes of a surplus stay in it as content. */
const TAIL_CELL = String.raw`(.*)`;
/** The same row with that tail in last position. A cell short still matches nothing here: too few pipes to reach it. */
const tailSource = (n) => `^[ \t]*${TABLE_SOURCE}${[...Array.from({ length: n - 1 }, () => CELL), TAIL_CELL].join(TABLE_SOURCE)}${TABLE_SOURCE}[ \t]*$`;
const ARITY_RES = /* @__PURE__ */ new Map();
function arityRes(n) {
	let res = ARITY_RES.get(n);
	if (res === void 0) {
		res = {
			row: re(rowSource(n, CELL)),
			delim: re(rowSource(n, DELIM_CELL)),
			tail: re(tailSource(n))
		};
		ARITY_RES.set(n, res);
	}
	return res;
}
const ESCAPED_PIPE_SOURCE_RE = re(String.raw`\\${TABLE_SOURCE}`);
const BARE_PIPE_RE = re(TABLE_SOURCE);
/** The header's cell count, read off its bare pipes and confirmed by the row pattern, or undefined below two. */
function arityOf(header) {
	const n = header.split(ESCAPED_PIPE_SOURCE_RE).join("").split(BARE_PIPE_RE).length - 1 - 1;
	return n >= 2 && arityRes(n).row.test(header) ? n : void 0;
}
function foldCells(head, cells) {
	const lines = cells.slice(1).map((raw, i) => ({
		name: head[i + 1].trim(),
		value: raw.trim()
	})).filter((c) => c.value !== "").map((c) => c.name === "" ? c.value : c.name + ": " + c.value);
	if (lines.length === 0) return [[cells[0], ""]];
	return lines.map((line, i) => [i === 0 ? cells[0] : "", line]);
}
/** That escape, unwritten: inside a cell the pipe is content, not a column boundary. */
const ESCAPED_PIPE_RE = /\\\|/g;
/**
* The two ENDS are anchored, first cell to `label` and last to `content`, so widening a table never renames the columns
* a two-column template was written against; whatever sits between them takes the numbered middle names.
*/
function rowFields(cells, read) {
	const row = {
		[FIELD_LABEL]: read(cells[0]),
		[FIELD_CONTENT]: read(cells[cells.length - 1])
	};
	cells.slice(1, -1).forEach((raw, i) => {
		row[middleField(i + 1)] = read(raw);
	});
	return row;
}
/** A template file ends on a newline, and that blank is not part of the zone it fills. */
const TRAILING_BLANKS_RE = /\n+$/;
/** One table cell: the shared treatment, plus the escape only a cell has. */
function cell(raw) {
	return inertText(raw.replace(ESCAPED_PIPE_RE, "|"));
}
/**
* The same cell as WRITTEN: unescaped and trimmed, nothing guarded and nothing styled. What leaves the engine for a
* host or a reader, where cell() above is the RENDER's own reading and its marks must never travel.
*/
function bareCell(raw) {
	return raw.replace(ESCAPED_PIPE_RE, "|").trim();
}
function parseRows(lines) {
	if (lines.length < 3) return null;
	const arity = arityOf(lines[0]);
	if (arity === void 0) return null;
	const { row: rowRe, delim: delimRe, tail: tailRe } = arityRes(arity);
	if (!delimRe.test(lines[1])) return null;
	const header = lines[0].match(rowRe).slice(1, arity + 1);
	const cellsOf = [];
	for (const line of lines.slice(2)) {
		const m = line.match(rowRe) ?? line.match(tailRe);
		if (!m) return null;
		cellsOf.push(m.slice(1, arity + 1));
	}
	const both = (rowCells, headCells) => {
		const table = (read) => {
			const rows = rowCells.map((cells) => rowFields(cells, read));
			const head = headCells.some((c) => c.trim() !== "") ? rowFields(headCells, read) : void 0;
			return head === void 0 ? { rows } : {
				rows,
				head
			};
		};
		return {
			styled: table(cell),
			bare: table(bareCell)
		};
	};
	const parsed = {
		...both(cellsOf, header),
		arity
	};
	if (arity > 4) parsed.folded = both(cellsOf.flatMap((cells) => foldCells(header, cells)), [header[0], ""]);
	return parsed;
}
/** The same lines, less the blank ones at either end. */
function trimBlanks(lines) {
	let from = 0;
	let to = lines.length;
	while (from < to && lines[from] === "") from++;
	while (to > from && lines[to - 1] === "") to--;
	return lines.slice(from, to);
}
/**
* The payload parsed as a blockquote, or null when a line of the zone is not one. `content` KEEPS the lines the author
* wrote, so a quote of two lines is two lines on screen; a view drawing ONE band spends `flow` instead, which render.ts
* derives from this for every way in.
*
* The optional marker is `[!TOKEN]` alone on the FIRST body line, reaching the template LOWERCASED in `type` because
* the palette's classes are lowercase. A first line that is not exactly a marker STAYS the first line of the content.
*/
function parseQuote(zone) {
	if (zone.length === 0) return null;
	const body = [];
	for (const line of zone) {
		if (!QUOTE_LINE_RE.test(line)) return null;
		body.push(line.replace(QUOTE_PREFIX_RE, ""));
	}
	const marked = body[0].trim().match(MARKER_RE);
	const type = marked === null ? void 0 : marked[1].toLowerCase();
	const lines = trimBlanks((marked === null ? body : body.slice(1)).map((l) => l.trim()));
	const pack = (content) => type === void 0 ? { [FIELD_CONTENT]: content } : {
		[FIELD_TYPE]: type,
		[FIELD_CONTENT]: content
	};
	const inertLine = (l) => l === "" ? "" : inertText(l);
	return {
		data: pack(lines.map(inertLine).join("\n")),
		bare: pack(lines.join("\n")),
		type
	};
}
const SHAPES = [
	{
		payload: PAYLOAD_TABLE,
		opens: (l) => PIPE_LINE_RE.test(l),
		holds: (l) => PIPE_LINE_RE.test(l),
		parse: (zone) => {
			const table = parseRows(zone);
			if (table === null) return null;
			const pack = (t) => {
				const data = { [FIELD_ROWS]: t.rows };
				if (t.head !== void 0) data[FIELD_HEAD] = t.head;
				return data;
			};
			const payload = {
				data: pack(table.styled),
				bare: pack(table.bare)
			};
			if (table.folded !== void 0) payload.wide = {
				arity: table.arity,
				folded: {
					data: pack(table.folded.styled),
					bare: pack(table.folded.bare)
				}
			};
			return payload;
		}
	},
	{
		payload: PAYLOAD_QUOTE,
		opens: (l) => QUOTE_LINE_RE.test(l),
		holds: (l) => l.trim() !== "",
		parse: parseQuote
	},
	{
		payload: PAYLOAD_FENCE,
		opens: (l) => FENCE_OPEN_RE.test(l),
		holds: () => false,
		run: (lines, from, stop) => {
			for (let i = from + 1; i < stop; i++) if (FENCE_CLOSE_RE.test(lines[i])) return i + 1;
			return stop;
		},
		parse: (zone) => {
			if (zone.length < 3 || !FENCE_CLOSE_RE.test(zone[zone.length - 1])) return null;
			const source = zone.slice(1, -1).join("\n");
			return {
				data: { [FIELD_CONTENT]: source },
				bare: { [FIELD_CONTENT]: source }
			};
		}
	},
	{
		payload: PAYLOAD_MARKDOWN,
		opens: (l) => MARKDOWN_OPEN_RE.test(l),
		holds: () => false,
		run: (lines, from, stop) => {
			const run = lines[from].match(MARKDOWN_OPEN_RE)[1];
			for (let i = from + 1; i < stop; i++) if (closesRun(lines[i], run)) return i + 1;
			return stop;
		},
		parse: (zone) => {
			const run = zone[0].match(MARKDOWN_OPEN_RE)[1];
			if (zone.length < 3 || !closesRun(zone[zone.length - 1], run)) return null;
			const source = zone.slice(1, -1).join("\n");
			return {
				data: { [FIELD_CONTENT]: source },
				bare: { [FIELD_CONTENT]: source }
			};
		}
	}
];
/** Which shape a zone is, decided on its FIRST line and nowhere else. */
function shapeOf(line) {
	return SHAPES.find((s) => s.opens(line));
}
function runEnd(shape, lines, from, stop) {
	if (shape?.run !== void 0) return shape.run(lines, from, stop);
	let end = from;
	if (shape !== void 0) while (end < stop && shape.holds(lines[end])) end++;
	return end;
}
/**
* The first line past what a REFUSED decorator's shape can CLAIM: the lines that still OPEN its own kind. The run's
* `end` is wider, since a quote run swallows prose and zones that must stay on screen to be rescanned.
*/
function claimedEnd(lines, at) {
	const shape = shapeOf(lines[at + 1]);
	if (shape === void 0) return at + 1;
	let end = at + 1;
	while (end < lines.length && shape.opens(lines[end])) end++;
	return end;
}
/**
* How a zone is DRESSED, in one place: see Payload.type, the unset field IS the precedence rule, and the shape rides
* along on a parsed payload alone so a static summon announces none. The reader below hands it back untouched, or a
* second render of the same zone could load another file than the one drawn.
*/
/** Wider than any terminal: a render there wraps no cell, which is what "it fits" is measured against. */
const UNBOUNDED_WIDTH = 1e3;
/**
* The reading of a wide table this view draws: the full one when the template declares its every column AND its render
* at `limit` neither wraps a cell nor runs past it, the folded one otherwise. `draw` renders at a width, or at `limit`.
*/
function readingOf(payload, view, dirs, type, limit, draw) {
	const wide = payload.wide;
	if (wide === void 0) return payload;
	if (!(loadTemplate(view, dirs, type).objectLists["rows"] ?? []).includes(middleField(wide.arity - 2))) return wide.folded;
	const drawn = draw(payload.data).split("\n");
	return drawn.every((line) => printedWidth(line) <= limit) && drawn.length === draw(payload.data, UNBOUNDED_WIDTH).split("\n").length ? payload : wide.folded;
}
function dressingOf(zone) {
	const base = zone.payload?.type === void 0 ? zone.deco : {
		...zone.deco,
		type: void 0
	};
	return zone.payload === null ? base : {
		...base,
		payload: zone.form
	};
}
/** The views that lay out zones of their own, so neither can be one of them. */
const LAYOUTS = [SPLIT_VIEW, ASIDE_VIEW];
/**
* One side of a split, anchored on line `at`: a decorated zone, or a bare payload taking the view its shape names. A
* split is never a side, so one cannot nest in another.
*/
function sideAt(lines, fences, starts, at) {
	const deco = parseDecorator(lines[at]);
	if (deco !== null) return LAYOUTS.includes(deco.view) ? null : zoneAt(lines, fences, starts, at);
	const shape = shapeOf(lines[at]);
	const view = shape === void 0 ? void 0 : BARE_SIDE_VIEWS[shape.payload];
	if (shape === void 0 || view === void 0) return null;
	const end = runEnd(shape, lines, at, lines.length);
	const payload = shape.parse(lines.slice(at, end));
	return {
		deco: { view },
		payload,
		refused: payload === null,
		at,
		end,
		form: shape.payload
	};
}
function splitAt(lines, fences, starts, at, stop) {
	const sides = [];
	let next = at + 1;
	while (sides.length < 2) {
		if (sides.length && next < stop && lines[next].trim() === "") next++;
		if (next >= stop) return {
			sides,
			end: next,
			open: true
		};
		const side = sideAt(lines, fences, starts, next);
		if (side === null || side.refused) return {
			sides,
			end: next,
			open: side !== null && side.end >= stop
		};
		sides.push(side);
		next = side.end;
	}
	return {
		sides,
		end: next,
		open: next >= stop
	};
}
/** The one way a zone is read and drawn: read again at every width, the host asked once per reading. */
function drawerOf(zone, dirs, host, cwd) {
	const view = zone.deco.view;
	const dressing = dressingOf(zone);
	const unread = {
		data: {},
		bare: {}
	};
	const injections = /* @__PURE__ */ new Map();
	return (options, column) => {
		const render = (data, injected, width) => column === void 0 ? renderView(view, data, dirs, injected, width === void 0 ? options : {
			...options,
			width
		}, dressing) : renderColumn(view, data, dirs, injected, options, dressing, {
			...column,
			width: width ?? column.width
		});
		const read = zone.payload === null ? unread : readingOf(zone.payload, view, dirs, dressing.type, column?.width ?? platform().width(options), (d, w) => render(d, void 0, w));
		if (!injections.has(read.bare)) injections.set(read.bare, host?.inject?.(view, namedFields(read.bare), cwd));
		const shown = render(read.data, injections.get(read.bare)).replace(TRAILING_BLANKS_RE, "");
		if (shown.trim() === "") throw new Error(`view ${view}: rendered hollow`);
		return shown.split("\n");
	};
}
/** A drawer's rows as one text, for what leaves as a whole. */
const textOf = (draw) => (options) => draw(options).join("\n");
/** A drawer as a column of a layout, at the options it is drawn under. */
const columnOf$1 = (draw, options) => (width, height) => draw(options, {
	width,
	height
});
/**
* The units after an aside's zone, from line `from`, up to the first that cannot flow: a table, a layout, a view this
* engine does not draw, a block the fenced pass already drew. `open` when the text ran out first, so more may come.
*/
function flowAt(lines, fences, starts, from, stop, dirs) {
	const units = [];
	const ends = (line) => PIPE_LINE_RE.test(line) || line.search(ANSI_RE) !== -1 || parseDecorator(line) !== null;
	let i = from;
	for (;;) {
		while (i < stop && lines[i].trim() === "") i++;
		if (i >= stop) return {
			units,
			open: true
		};
		const deco = fenceAt(fences, starts[i]) === void 0 ? parseDecorator(lines[i]) : null;
		if (deco !== null) {
			if (LAYOUTS.includes(deco.view) || defersView(deco.view) || !resolvesView(deco.view, dirs, deco.type)) break;
			const zone = zoneAt(lines, fences, starts, i);
			if (zone === null || zone.refused) return {
				units,
				open: zone !== null && zone.end >= stop
			};
			units.push({
				zone,
				end: zone.end
			});
			i = zone.end;
			continue;
		}
		if (ends(lines[i])) break;
		let end = i;
		while (end < stop && lines[end].trim() !== "") {
			const fence = fenceAt(fences, starts[end]);
			if (fence !== void 0) {
				while (end < stop && starts[end] < fence.end) end++;
				continue;
			}
			if (ends(lines[end])) break;
			end++;
		}
		units.push({
			prose: lines.slice(i, end).join("\n"),
			end
		});
		i = end;
	}
	return {
		units,
		open: false
	};
}
/** A fence under a view that takes one: a fence its view refuses is refused, as a terminal refuses it. */
function isDiagram(zone, dirs) {
	if (zone.form !== "fence") return false;
	try {
		return loadTemplate(zone.deco.view, dirs, dressingOf(zone).type).payload === PAYLOAD_FENCE;
	} catch {
		return false;
	}
}
/** A diagram zone's fence as written, without the decorator line that named its view. */
const fenceOf = (zone, lines) => lines.slice(parseDecorator(lines[zone.at]) === null ? zone.at : zone.at + 1, zone.end);
function floatAt(lines, fences, starts, zone, stop, dirs, options, host, cwd) {
	const [figure] = zone.sides;
	const flow = flowAt(lines, fences, starts, figure.end, stop, dirs);
	const prose = (source) => {
		const payload = {
			data: { [FIELD_CONTENT]: source },
			bare: { [FIELD_CONTENT]: source }
		};
		return {
			deco: { view: BARE_SIDE_VIEWS[PAYLOAD_MARKDOWN] },
			payload,
			refused: false,
			at: zone.at,
			end: zone.at,
			form: PAYLOAD_MARKDOWN
		};
	};
	const units = flow.units.map((unit) => columnOf$1(drawerOf(unit.zone ?? prose(unit.prose), dirs, host, cwd), options));
	const figureSide = columnOf$1(drawerOf(figure, dirs, host, cwd), options);
	const content = platform().width(options);
	const drawn = composeFlow(figureSide, units, content, laysPicture(options));
	if (drawn === void 0 || drawn.taken === 0) return {
		rows: figureSide(content),
		end: figure.end,
		open: drawn !== void 0 && flow.open && !units.length
	};
	return {
		rows: drawn.rows,
		end: flow.units[drawn.taken - 1].end,
		open: flow.open && drawn.taken === units.length
	};
}
/**
* The zone anchored on line `at`, or null where that line anchors none. ONE reading for the render and the reader, so
* a gate and the screen can never disagree about where a zone starts, what it carries, or where it stops.
*/
function zoneAt(lines, fences, starts, at) {
	const deco = parseDecorator(lines[at]);
	if (deco === null || fenceAt(fences, starts[at]) !== void 0) return null;
	if (deco.view === "split") {
		const split = splitAt(lines, fences, starts, at, lines.length);
		return split.sides.length === 2 ? {
			deco,
			payload: null,
			refused: false,
			at,
			end: split.end,
			sides: split.sides
		} : {
			deco,
			payload: null,
			refused: true,
			at,
			end: at + 1
		};
	}
	if (deco.view === "aside") {
		const figure = sideAt(lines, fences, starts, at + 1);
		return figure === null || figure.refused ? {
			deco,
			payload: null,
			refused: true,
			at,
			end: at + 1
		} : {
			deco,
			payload: null,
			refused: false,
			at,
			end: figure.end,
			sides: [figure]
		};
	}
	const below = at + 1;
	const shape = hasPayload(lines, below, lines.length) ? shapeOf(lines[below]) : void 0;
	const end = runEnd(shape, lines, below, lines.length);
	const payload = shape === void 0 ? null : shape.parse(lines.slice(below, end));
	return {
		deco,
		payload,
		refused: shape !== void 0 && payload === null,
		at,
		end,
		form: shape?.payload
	};
}
/**
* Render every decorated zone of a message, each through its named template (and type), the decorator line consumed.
* Fail-open per zone: an unknown template, an unsupported payload shape, or any render error leaves the zone EXACTLY as
* written. The one exception is the host's STRICT view: refused, hollow or thrown, it shows the host's line instead.
*/
function renderDecorated(text, dirs, options, host, cwd) {
	if (!holdsDecorator(text)) return {
		out: text,
		outcome: null,
		refusals: []
	};
	const lines = text.split("\n");
	const fences = fenceSpans(text);
	const starts = lineStarts(lines);
	const strict = host?.strict;
	const strictView = strict?.view;
	let outcome = null;
	const refusals = [];
	const drawer = (zone) => drawerOf(zone, dirs, host, cwd);
	const refused = (view, reason) => {
		refusals.push({
			view,
			reason: reason instanceof Error ? reason.message : String(reason)
		});
	};
	const ordinals = /* @__PURE__ */ new Map();
	const nth = (name) => {
		const ordinal = ordinals.get(name) ?? 0;
		ordinals.set(name, ordinal + 1);
		return ordinal;
	};
	const out = [];
	for (let i = 0; i < lines.length; i++) {
		const zone = zoneAt(lines, fences, starts, i);
		if (zone === null) {
			out.push(lines[i]);
			continue;
		}
		zoneKey(DECORATED_ZONE, zone.deco.view, nth(zone.deco.view));
		if (defersView(zone.deco.view)) {
			out.push(lines[i]);
			continue;
		}
		if (zone.deco.view !== strictView && !resolvesView(zone.deco.view, dirs, zone.deco.type)) {
			refused(zone.deco.view, `view ${zone.deco.view}: no template on this search path`);
			out.push(lines[i]);
			continue;
		}
		if (zone.refused) {
			const reason = `view ${zone.deco.view}: payload refused`;
			refused(zone.deco.view, reason);
			if (zone.deco.view === strictView && strict !== void 0) {
				outcome = failedOutcome(reason);
				const shown = drawnFor(options, strict.view, () => strictLine(strict));
				const claimed = claimedEnd(lines, i);
				claimed - i;
				out.push(shown);
				i = claimed - 1;
				continue;
			}
			out.push(lines[i]);
			continue;
		}
		const diagram = (z) => isDiagram(z, dirs);
		const laid = options?.lay !== void 0;
		if (leavesTerminal(options) && !laid && (diagram(zone) || zone.deco.view === "aside" || zone.sides?.some(diagram))) {
			try {
				const shown = (diagram(zone) ? [fenceOf(zone, lines)] : zone.sides.map((side) => {
					if (diagram(side)) return fenceOf(side, lines);
					return [drawnFor(options, side.deco.view, textOf(drawer(side)))];
				})).map((part) => part.join("\n")).join("\n\n");
				zone.end - i;
				out.push(...shown.split("\n"));
			} catch (e) {
				refused(zone.deco.view, e);
				out.push(...lines.slice(i, zone.end));
			}
			i = zone.end - 1;
			continue;
		}
		if (zone.deco.view === "aside") {
			try {
				const float = floatAt(lines, fences, starts, zone, lines.length, dirs, options, host, cwd);
				for (let at = zone.end; at < float.end; at++) {
					const flowed = zoneAt(lines, fences, starts, at);
					if (flowed === null) continue;
					zoneKey(DECORATED_ZONE, flowed.deco.view, nth(flowed.deco.view));
					at = flowed.end - 1;
				}
				const shown = holdLeadingBlank(drawnFor(options, zone.deco.view, () => float.rows.join("\n")));
				float.end - i;
				out.push(...shown.split("\n"));
				i = float.end - 1;
			} catch (e) {
				refused(zone.deco.view, e);
				out.push(lines[i]);
			}
			continue;
		}
		if (zone.sides !== void 0) {
			const sides = zone.sides;
			try {
				const drawers = sides.map(drawer);
				const drawSplit = (o) => composeSplit(columnOf$1(drawers[0], o), columnOf$1(drawers[1], o), platform().width(o), laysPicture(o)).join("\n");
				const shown = holdLeadingBlank(drawnFor(options, zone.deco.view, drawSplit));
				zone.end - i;
				out.push(...shown.split("\n"));
			} catch (e) {
				refused(zone.deco.view, e);
				out.push(...lines.slice(i, zone.end));
			}
			i = zone.end - 1;
			continue;
		}
		const { deco, end } = zone;
		try {
			const written = leavesTerminal(options) && diagram(zone) ? fenceOf(zone, lines).join("\n") : void 0;
			const shown = holdLeadingBlank(drawnFor(options, deco.view, textOf(drawer(zone)), written));
			if (deco.view === strictView) outcome = okOutcome();
			end - i;
			out.push(...shown.split("\n"));
			i = end - 1;
		} catch (e) {
			refused(deco.view, e);
			if (deco.view === strictView && strict !== void 0) {
				outcome = failedOutcome(e);
				const shown = drawnFor(options, strict.view, () => strictLine(strict));
				end - i;
				out.push(shown);
				i = end - 1;
				continue;
			}
			out.push(lines[i]);
		}
	}
	return {
		out: out.join("\n"),
		outcome,
		refusals
	};
}
/**
* Every decorated zone of a message, in order, with what the CARRIER read: nothing rendered and no template loaded.
* Every anchored zone is reported, so an unreadable payload is visible as its view carrying NOTHING, not an absence.
*/
function decoratedZones(text) {
	if (!holdsDecorator(text)) return [];
	const lines = text.split("\n");
	const fences = fenceSpans(text);
	const starts = lineStarts(lines);
	const zones = [];
	for (let i = 0; i < lines.length; i++) {
		const zone = zoneAt(lines, fences, starts, i);
		if (zone === null) continue;
		for (const side of zone.sides ?? []) zones.push({
			view: side.deco.view,
			data: side.payload?.bare ?? {},
			dressing: dressingOf(side),
			at: starts[side.at]
		});
		if (zone.sides !== void 0) {
			i = zone.end - 1;
			continue;
		}
		zones.push({
			view: zone.deco.view,
			data: zone.payload?.bare ?? {},
			dressing: dressingOf(zone),
			at: starts[i]
		});
		if (!zone.refused) i = zone.end - 1;
	}
	return zones;
}
/**
* Withhold a decorated zone that is still STREAMING: several raw lines collapse into fewer rendered ones, and a delta
* already shown cannot be taken back. The zone has ended when a line after the SHAPE'S OWN RUN exists, read through the
* same table the render uses so the two cannot disagree about where a zone stops.
*
* Accepted residual: anchoring needs the COMPLETE decorator line, so a token cut mid-stream ("@{view:ta") is prose here
* and can reach the screen raw. Only the token's first characters can leak; the zone below never does.
*
* `resolves` says whether a name is a view THIS engine can draw. A name it cannot is not its zone: the run streams as
* prose, nothing withheld, so nothing is ever re-emitted over what a peer holding the template answered.
*/
function cutStreamingDecorated(text, resolves, dirs, options) {
	if (!holdsDecorator(text)) return text;
	const lines = text.split("\n");
	const fences = fenceSpans(text);
	const starts = lineStarts(lines);
	let end = lines.length;
	if (end > 0 && lines[end - 1] === "") end--;
	let last = -1;
	let deco = null;
	for (let i = 0; i < end; i++) {
		const at = parseDecorator(lines[i]);
		if (at !== null && fenceAt(fences, starts[i]) === void 0) {
			last = i;
			deco = at;
		}
	}
	let cut = -1;
	for (let i = 0; i < end && cut === -1; i++) {
		if (parseDecorator(lines[i])?.view !== "split" || fenceAt(fences, starts[i]) !== void 0) continue;
		if (resolves !== void 0 && !resolves("split")) continue;
		if (splitAt(lines, fences, starts, i, end).open) cut = i;
	}
	for (let i = 0; i < end && dirs !== void 0; i++) {
		if (parseDecorator(lines[i])?.view !== "aside" || fenceAt(fences, starts[i]) !== void 0) continue;
		if (resolves !== void 0 && !resolves("aside")) continue;
		const zone = zoneAt(lines, fences, starts, i);
		if (zone === null) continue;
		const shape = i + 1 < end ? shapeOf(lines[i + 1]) : void 0;
		let open = zone.refused && (i + 1 >= end || shape !== void 0 && runEnd(shape, lines, i + 1, end) >= end);
		if (!zone.refused) try {
			open = floatAt(lines, fences, starts, zone, end, dirs, options).open;
		} catch {
			open = false;
		}
		if (open) {
			cut = cut === -1 ? i : Math.min(cut, i);
			break;
		}
		i = zone.end - 1;
	}
	if (last !== -1 && (resolves === void 0 || deco === null || resolves(deco.view, deco.type))) {
		const first = last + 1;
		if (runEnd(first < end ? shapeOf(lines[first]) : void 0, lines, first, end) >= end) cut = cut === -1 ? last : Math.min(cut, last);
	}
	if (cut === -1) return text;
	return cut === 0 ? "" : lines.slice(0, cut).join("\n") + "\n";
}
//#endregion
//#region src/pipeline.ts
/** Render the view blocks of a message. With no `host`, every block renders from its own text and nothing else. */
function transform(full, host, final, cwd, options) {
	const text = full.split(CRLF).join("\n");
	const dirs = options?.viewsPath ?? platform().viewsPath();
	const strictView = host?.strict?.view;
	let outcome = null;
	const fences = fenceSpans(text);
	const ordinals = /* @__PURE__ */ new Map();
	const nth = (name) => {
		const ordinal = ordinals.get(name) ?? 0;
		ordinals.set(name, ordinal + 1);
		return ordinal;
	};
	let out = text.replace(BLOCK_RE, (m, name, bodyText, at) => {
		const fence = fenceAt(fences, at);
		if (fence !== void 0 && !fence.carrier) return m;
		zoneKey(FENCED_ZONE, name, nth(name));
		if (defersView(name)) return m;
		m.split("\n").length;
		try {
			const injected = host?.inject?.(name, parseData(bodyText), cwd);
			const drawAt = (o) => renderView(name, bodyText, dirs, injected, o);
			const rendered = holdLeadingBlank(drawnFor(options, name, drawAt) + "\n");
			if (name === strictView) outcome = okOutcome();
			return rendered;
		} catch (e) {
			if (name === strictView && host?.strict !== void 0) {
				outcome = failedOutcome(e);
				const line = strictLine(host.strict);
				return drawnFor(options, name, () => line) + "\n";
			}
			return m;
		}
	});
	if (final !== true) {
		const resolves = (name, type) => resolvesView(name, dirs, type) || composeRole() !== "off" && defersView(name);
		out = cutUnclosedBlock(out, resolves);
		out = cutStreamingDecorated(out, resolves, dirs, options);
	}
	const decorated = renderDecorated(out, dirs, options, host, cwd);
	const fenced = outcome;
	const verdict = fenced !== null && decorated.outcome !== null && strictView !== void 0 ? lastStrictIsDecorated(text, strictView) ? decorated.outcome : fenced : decorated.outcome ?? fenced;
	if (verdict !== null && final === true) host?.onRendered?.(verdict.ok, verdict.error);
	return decorated.out === text ? text : unglueAutolinks(decorated.out);
}
/**
* Which carrier wrote the LAST zone naming the strict view, both measured over the message as WRITTEN: the render
* passes each measure their own rewritten text, so their offsets never share a ruler.
*/
function lastStrictIsDecorated(text, strictView) {
	const fences = fenceSpans(text);
	let fencedAt = -1;
	for (const m of text.matchAll(BLOCK_RE)) {
		if (m[1] !== strictView) continue;
		const fence = fenceAt(fences, m.index);
		if (fence !== void 0 && !fence.carrier) continue;
		fencedAt = m.index;
	}
	let decoratedAt = -1;
	for (const zone of decoratedZones(text)) if (zone.view === strictView) decoratedAt = zone.at;
	return decoratedAt > fencedAt;
}
/**
* The two carriers, and only them. `{{` is deliberately NOT a marker: engaging on one would take the delta from the
* host to hand back the same text, flattening the markdown the host would have drawn.
*/
function engaged(full) {
	return full.includes(BLOCK_HINT) || holdsDecorator(full);
}
//#endregion
//#region node_modules/.pnpm/marked@15.0.12/node_modules/marked/lib/marked.esm.js
var marked_esm_exports = /* @__PURE__ */ __exportAll({
	Hooks: () => _Hooks,
	Lexer: () => _Lexer,
	Marked: () => Marked,
	Parser: () => _Parser,
	Renderer: () => _Renderer,
	TextRenderer: () => _TextRenderer,
	Tokenizer: () => _Tokenizer,
	defaults: () => _defaults,
	getDefaults: () => _getDefaults,
	lexer: () => lexer,
	marked: () => marked,
	options: () => options,
	parse: () => parse,
	parseInline: () => parseInline,
	parser: () => parser,
	setOptions: () => setOptions,
	use: () => use,
	walkTokens: () => walkTokens
});
/**
* marked v15.0.12 - a markdown parser
* Copyright (c) 2011-2025, Christopher Jeffrey. (MIT Licensed)
* https://github.com/markedjs/marked
*/
/**
* DO NOT EDIT THIS FILE
* The code in this file is generated from files in ./src/
*/
function _getDefaults() {
	return {
		async: false,
		breaks: false,
		extensions: null,
		gfm: true,
		hooks: null,
		pedantic: false,
		renderer: null,
		silent: false,
		tokenizer: null,
		walkTokens: null
	};
}
var _defaults = _getDefaults();
function changeDefaults(newDefaults) {
	_defaults = newDefaults;
}
var noopTest = { exec: () => null };
function edit(regex, opt = "") {
	let source = typeof regex === "string" ? regex : regex.source;
	const obj = {
		replace: (name, val) => {
			let valSource = typeof val === "string" ? val : val.source;
			valSource = valSource.replace(other.caret, "$1");
			source = source.replace(name, valSource);
			return obj;
		},
		getRegex: () => {
			return new RegExp(source, opt);
		}
	};
	return obj;
}
var other = {
	codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
	outputLinkReplace: /\\([\[\]])/g,
	indentCodeCompensation: /^(\s+)(?:```)/,
	beginningSpace: /^\s+/,
	endingHash: /#$/,
	startingSpaceChar: /^ /,
	endingSpaceChar: / $/,
	nonSpaceChar: /[^ ]/,
	newLineCharGlobal: /\n/g,
	tabCharGlobal: /\t/g,
	multipleSpaceGlobal: /\s+/g,
	blankLine: /^[ \t]*$/,
	doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
	blockquoteStart: /^ {0,3}>/,
	blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
	blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
	listReplaceTabs: /^\t+/,
	listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
	listIsTask: /^\[[ xX]\] /,
	listReplaceTask: /^\[[ xX]\] +/,
	anyLine: /\n.*\n/,
	hrefBrackets: /^<(.*)>$/,
	tableDelimiter: /[:|]/,
	tableAlignChars: /^\||\| *$/g,
	tableRowBlankLine: /\n[ \t]*$/,
	tableAlignRight: /^ *-+: *$/,
	tableAlignCenter: /^ *:-+: *$/,
	tableAlignLeft: /^ *:-+ *$/,
	startATag: /^<a /i,
	endATag: /^<\/a>/i,
	startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
	endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
	startAngleBracket: /^</,
	endAngleBracket: />$/,
	pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
	unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
	escapeTest: /[&<>"']/,
	escapeReplace: /[&<>"']/g,
	escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
	escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
	unescapeTest: /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/gi,
	caret: /(^|[^\[])\^/g,
	percentDecode: /%25/g,
	findPipe: /\|/g,
	splitPipe: / \|/,
	slashPipe: /\\\|/g,
	carriageReturn: /\r\n|\r/g,
	spaceLine: /^ +$/gm,
	notSpaceStart: /^\S*/,
	endingNewline: /\n$/,
	listItemRegex: (bull) => new RegExp(`^( {0,3}${bull})((?:[	 ][^\\n]*)?(?:\\n|$))`),
	nextBulletRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
	hrRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
	fencesBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:\`\`\`|~~~)`),
	headingBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}#`),
	htmlBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}<(?:[a-z].*>|!--)`, "i")
};
var newline = /^(?:[ \t]*(?:\n|$))+/;
var blockCode = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
var fences = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
var hr = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
var heading = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
var bullet = /(?:[*+-]|\d{1,9}[.)])/;
var lheadingCore = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
var lheading = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
var lheadingGfm = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
var _paragraph = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/;
var blockText = /^[^\n]+/;
var _blockLabel = /(?!\s*\])(?:\\.|[^\[\]\\])+/;
var def = edit(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", _blockLabel).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
var list = edit(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, bullet).getRegex();
var _tag = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
var _comment = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
var html = edit("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", _comment).replace("tag", _tag).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
var paragraph = edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockNormal = {
	blockquote: edit(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", paragraph).getRegex(),
	code: blockCode,
	def,
	fences,
	heading,
	hr,
	html,
	lheading,
	list,
	newline,
	paragraph,
	table: noopTest,
	text: blockText
};
var gfmTable = edit("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockGfm = {
	...blockNormal,
	lheading: lheadingGfm,
	table: gfmTable,
	paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", gfmTable).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex()
};
var blockPedantic = {
	...blockNormal,
	html: edit(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment", _comment).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
	def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
	heading: /^(#{1,6})(.*)(?:\n+|$)/,
	fences: noopTest,
	lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
	paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " *#{1,6} *[^\n]").replace("lheading", lheading).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
};
var escape = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
var inlineCode = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
var br = /^( {2,}|\\)\n(?!\s*$)/;
var inlineText = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
var _punctuation = /[\p{P}\p{S}]/u;
var _punctuationOrSpace = /[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpace = /[^\s\p{P}\p{S}]/u;
var punctuation = edit(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, _punctuationOrSpace).getRegex();
var _punctuationGfmStrongEm = /(?!~)[\p{P}\p{S}]/u;
var _punctuationOrSpaceGfmStrongEm = /(?!~)[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpaceGfmStrongEm = /(?:[^\s\p{P}\p{S}]|~)/u;
var blockSkip = /\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g;
var emStrongLDelimCore = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/;
var emStrongLDelim = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuation).getRegex();
var emStrongLDelimGfm = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimAstCore = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
var emStrongRDelimAst = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var emStrongRDelimAstGfm = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpaceGfmStrongEm).replace(/punctSpace/g, _punctuationOrSpaceGfmStrongEm).replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimUnd = edit("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var anyPunctuation = edit(/\\(punct)/, "gu").replace(/punct/g, _punctuation).getRegex();
var autolink = edit(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
var _inlineComment = edit(_comment).replace("(?:-->|$)", "-->").getRegex();
var tag = edit("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", _inlineComment).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
var _inlineLabel = /(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/;
var link = edit(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", _inlineLabel).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
var reflink = edit(/^!?\[(label)\]\[(ref)\]/).replace("label", _inlineLabel).replace("ref", _blockLabel).getRegex();
var nolink = edit(/^!?\[(ref)\](?:\[\])?/).replace("ref", _blockLabel).getRegex();
var inlineNormal = {
	_backpedal: noopTest,
	anyPunctuation,
	autolink,
	blockSkip,
	br,
	code: inlineCode,
	del: noopTest,
	emStrongLDelim,
	emStrongRDelimAst,
	emStrongRDelimUnd,
	escape,
	link,
	nolink,
	punctuation,
	reflink,
	reflinkSearch: edit("reflink|nolink(?!\\()", "g").replace("reflink", reflink).replace("nolink", nolink).getRegex(),
	tag,
	text: inlineText,
	url: noopTest
};
var inlinePedantic = {
	...inlineNormal,
	link: edit(/^!?\[(label)\]\((.*?)\)/).replace("label", _inlineLabel).getRegex(),
	reflink: edit(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", _inlineLabel).getRegex()
};
var inlineGfm = {
	...inlineNormal,
	emStrongRDelimAst: emStrongRDelimAstGfm,
	emStrongLDelim: emStrongLDelimGfm,
	url: edit(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/, "i").replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
	_backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
	del: /^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,
	text: /^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/
};
var inlineBreaks = {
	...inlineGfm,
	br: edit(br).replace("{2,}", "*").getRegex(),
	text: edit(inlineGfm.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
};
var block = {
	normal: blockNormal,
	gfm: blockGfm,
	pedantic: blockPedantic
};
var inline = {
	normal: inlineNormal,
	gfm: inlineGfm,
	breaks: inlineBreaks,
	pedantic: inlinePedantic
};
var escapeReplacements = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
};
var getEscapeReplacement = (ch) => escapeReplacements[ch];
function escape2(html2, encode) {
	if (encode) {
		if (other.escapeTest.test(html2)) return html2.replace(other.escapeReplace, getEscapeReplacement);
	} else if (other.escapeTestNoEncode.test(html2)) return html2.replace(other.escapeReplaceNoEncode, getEscapeReplacement);
	return html2;
}
function cleanUrl(href) {
	try {
		href = encodeURI(href).replace(other.percentDecode, "%");
	} catch {
		return null;
	}
	return href;
}
function splitCells(tableRow, count) {
	const cells = tableRow.replace(other.findPipe, (match, offset, str) => {
		let escaped = false;
		let curr = offset;
		while (--curr >= 0 && str[curr] === "\\") escaped = !escaped;
		if (escaped) return "|";
		else return " |";
	}).split(other.splitPipe);
	let i = 0;
	if (!cells[0].trim()) cells.shift();
	if (cells.length > 0 && !cells.at(-1)?.trim()) cells.pop();
	if (count) if (cells.length > count) cells.splice(count);
	else while (cells.length < count) cells.push("");
	for (; i < cells.length; i++) cells[i] = cells[i].trim().replace(other.slashPipe, "|");
	return cells;
}
function rtrim(str, c, invert) {
	const l = str.length;
	if (l === 0) return "";
	let suffLen = 0;
	while (suffLen < l) {
		const currChar = str.charAt(l - suffLen - 1);
		if (currChar === c && !invert) suffLen++;
		else if (currChar !== c && invert) suffLen++;
		else break;
	}
	return str.slice(0, l - suffLen);
}
function findClosingBracket(str, b) {
	if (str.indexOf(b[1]) === -1) return -1;
	let level = 0;
	for (let i = 0; i < str.length; i++) if (str[i] === "\\") i++;
	else if (str[i] === b[0]) level++;
	else if (str[i] === b[1]) {
		level--;
		if (level < 0) return i;
	}
	if (level > 0) return -2;
	return -1;
}
function outputLink(cap, link2, raw, lexer2, rules) {
	const href = link2.href;
	const title = link2.title || null;
	const text = cap[1].replace(rules.other.outputLinkReplace, "$1");
	lexer2.state.inLink = true;
	const token = {
		type: cap[0].charAt(0) === "!" ? "image" : "link",
		raw,
		href,
		title,
		text,
		tokens: lexer2.inlineTokens(text)
	};
	lexer2.state.inLink = false;
	return token;
}
function indentCodeCompensation(raw, text, rules) {
	const matchIndentToCode = raw.match(rules.other.indentCodeCompensation);
	if (matchIndentToCode === null) return text;
	const indentToCode = matchIndentToCode[1];
	return text.split("\n").map((node) => {
		const matchIndentInNode = node.match(rules.other.beginningSpace);
		if (matchIndentInNode === null) return node;
		const [indentInNode] = matchIndentInNode;
		if (indentInNode.length >= indentToCode.length) return node.slice(indentToCode.length);
		return node;
	}).join("\n");
}
var _Tokenizer = class {
	options;
	rules;
	lexer;
	constructor(options2) {
		this.options = options2 || _defaults;
	}
	space(src) {
		const cap = this.rules.block.newline.exec(src);
		if (cap && cap[0].length > 0) return {
			type: "space",
			raw: cap[0]
		};
	}
	code(src) {
		const cap = this.rules.block.code.exec(src);
		if (cap) {
			const text = cap[0].replace(this.rules.other.codeRemoveIndent, "");
			return {
				type: "code",
				raw: cap[0],
				codeBlockStyle: "indented",
				text: !this.options.pedantic ? rtrim(text, "\n") : text
			};
		}
	}
	fences(src) {
		const cap = this.rules.block.fences.exec(src);
		if (cap) {
			const raw = cap[0];
			const text = indentCodeCompensation(raw, cap[3] || "", this.rules);
			return {
				type: "code",
				raw,
				lang: cap[2] ? cap[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : cap[2],
				text
			};
		}
	}
	heading(src) {
		const cap = this.rules.block.heading.exec(src);
		if (cap) {
			let text = cap[2].trim();
			if (this.rules.other.endingHash.test(text)) {
				const trimmed = rtrim(text, "#");
				if (this.options.pedantic) text = trimmed.trim();
				else if (!trimmed || this.rules.other.endingSpaceChar.test(trimmed)) text = trimmed.trim();
			}
			return {
				type: "heading",
				raw: cap[0],
				depth: cap[1].length,
				text,
				tokens: this.lexer.inline(text)
			};
		}
	}
	hr(src) {
		const cap = this.rules.block.hr.exec(src);
		if (cap) return {
			type: "hr",
			raw: rtrim(cap[0], "\n")
		};
	}
	blockquote(src) {
		const cap = this.rules.block.blockquote.exec(src);
		if (cap) {
			let lines = rtrim(cap[0], "\n").split("\n");
			let raw = "";
			let text = "";
			const tokens = [];
			while (lines.length > 0) {
				let inBlockquote = false;
				const currentLines = [];
				let i;
				for (i = 0; i < lines.length; i++) if (this.rules.other.blockquoteStart.test(lines[i])) {
					currentLines.push(lines[i]);
					inBlockquote = true;
				} else if (!inBlockquote) currentLines.push(lines[i]);
				else break;
				lines = lines.slice(i);
				const currentRaw = currentLines.join("\n");
				const currentText = currentRaw.replace(this.rules.other.blockquoteSetextReplace, "\n    $1").replace(this.rules.other.blockquoteSetextReplace2, "");
				raw = raw ? `${raw}
${currentRaw}` : currentRaw;
				text = text ? `${text}
${currentText}` : currentText;
				const top = this.lexer.state.top;
				this.lexer.state.top = true;
				this.lexer.blockTokens(currentText, tokens, true);
				this.lexer.state.top = top;
				if (lines.length === 0) break;
				const lastToken = tokens.at(-1);
				if (lastToken?.type === "code") break;
				else if (lastToken?.type === "blockquote") {
					const oldToken = lastToken;
					const newText = oldToken.raw + "\n" + lines.join("\n");
					const newToken = this.blockquote(newText);
					tokens[tokens.length - 1] = newToken;
					raw = raw.substring(0, raw.length - oldToken.raw.length) + newToken.raw;
					text = text.substring(0, text.length - oldToken.text.length) + newToken.text;
					break;
				} else if (lastToken?.type === "list") {
					const oldToken = lastToken;
					const newText = oldToken.raw + "\n" + lines.join("\n");
					const newToken = this.list(newText);
					tokens[tokens.length - 1] = newToken;
					raw = raw.substring(0, raw.length - lastToken.raw.length) + newToken.raw;
					text = text.substring(0, text.length - oldToken.raw.length) + newToken.raw;
					lines = newText.substring(tokens.at(-1).raw.length).split("\n");
					continue;
				}
			}
			return {
				type: "blockquote",
				raw,
				tokens,
				text
			};
		}
	}
	list(src) {
		let cap = this.rules.block.list.exec(src);
		if (cap) {
			let bull = cap[1].trim();
			const isordered = bull.length > 1;
			const list2 = {
				type: "list",
				raw: "",
				ordered: isordered,
				start: isordered ? +bull.slice(0, -1) : "",
				loose: false,
				items: []
			};
			bull = isordered ? `\\d{1,9}\\${bull.slice(-1)}` : `\\${bull}`;
			if (this.options.pedantic) bull = isordered ? bull : "[*+-]";
			const itemRegex = this.rules.other.listItemRegex(bull);
			let endsWithBlankLine = false;
			while (src) {
				let endEarly = false;
				let raw = "";
				let itemContents = "";
				if (!(cap = itemRegex.exec(src))) break;
				if (this.rules.block.hr.test(src)) break;
				raw = cap[0];
				src = src.substring(raw.length);
				let line = cap[2].split("\n", 1)[0].replace(this.rules.other.listReplaceTabs, (t) => " ".repeat(3 * t.length));
				let nextLine = src.split("\n", 1)[0];
				let blankLine = !line.trim();
				let indent = 0;
				if (this.options.pedantic) {
					indent = 2;
					itemContents = line.trimStart();
				} else if (blankLine) indent = cap[1].length + 1;
				else {
					indent = cap[2].search(this.rules.other.nonSpaceChar);
					indent = indent > 4 ? 1 : indent;
					itemContents = line.slice(indent);
					indent += cap[1].length;
				}
				if (blankLine && this.rules.other.blankLine.test(nextLine)) {
					raw += nextLine + "\n";
					src = src.substring(nextLine.length + 1);
					endEarly = true;
				}
				if (!endEarly) {
					const nextBulletRegex = this.rules.other.nextBulletRegex(indent);
					const hrRegex = this.rules.other.hrRegex(indent);
					const fencesBeginRegex = this.rules.other.fencesBeginRegex(indent);
					const headingBeginRegex = this.rules.other.headingBeginRegex(indent);
					const htmlBeginRegex = this.rules.other.htmlBeginRegex(indent);
					while (src) {
						const rawLine = src.split("\n", 1)[0];
						let nextLineWithoutTabs;
						nextLine = rawLine;
						if (this.options.pedantic) {
							nextLine = nextLine.replace(this.rules.other.listReplaceNesting, "  ");
							nextLineWithoutTabs = nextLine;
						} else nextLineWithoutTabs = nextLine.replace(this.rules.other.tabCharGlobal, "    ");
						if (fencesBeginRegex.test(nextLine)) break;
						if (headingBeginRegex.test(nextLine)) break;
						if (htmlBeginRegex.test(nextLine)) break;
						if (nextBulletRegex.test(nextLine)) break;
						if (hrRegex.test(nextLine)) break;
						if (nextLineWithoutTabs.search(this.rules.other.nonSpaceChar) >= indent || !nextLine.trim()) itemContents += "\n" + nextLineWithoutTabs.slice(indent);
						else {
							if (blankLine) break;
							if (line.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4) break;
							if (fencesBeginRegex.test(line)) break;
							if (headingBeginRegex.test(line)) break;
							if (hrRegex.test(line)) break;
							itemContents += "\n" + nextLine;
						}
						if (!blankLine && !nextLine.trim()) blankLine = true;
						raw += rawLine + "\n";
						src = src.substring(rawLine.length + 1);
						line = nextLineWithoutTabs.slice(indent);
					}
				}
				if (!list2.loose) {
					if (endsWithBlankLine) list2.loose = true;
					else if (this.rules.other.doubleBlankLine.test(raw)) endsWithBlankLine = true;
				}
				let istask = null;
				let ischecked;
				if (this.options.gfm) {
					istask = this.rules.other.listIsTask.exec(itemContents);
					if (istask) {
						ischecked = istask[0] !== "[ ] ";
						itemContents = itemContents.replace(this.rules.other.listReplaceTask, "");
					}
				}
				list2.items.push({
					type: "list_item",
					raw,
					task: !!istask,
					checked: ischecked,
					loose: false,
					text: itemContents,
					tokens: []
				});
				list2.raw += raw;
			}
			const lastItem = list2.items.at(-1);
			if (lastItem) {
				lastItem.raw = lastItem.raw.trimEnd();
				lastItem.text = lastItem.text.trimEnd();
			} else return;
			list2.raw = list2.raw.trimEnd();
			for (let i = 0; i < list2.items.length; i++) {
				this.lexer.state.top = false;
				list2.items[i].tokens = this.lexer.blockTokens(list2.items[i].text, []);
				if (!list2.loose) {
					const spacers = list2.items[i].tokens.filter((t) => t.type === "space");
					list2.loose = spacers.length > 0 && spacers.some((t) => this.rules.other.anyLine.test(t.raw));
				}
			}
			if (list2.loose) for (let i = 0; i < list2.items.length; i++) list2.items[i].loose = true;
			return list2;
		}
	}
	html(src) {
		const cap = this.rules.block.html.exec(src);
		if (cap) return {
			type: "html",
			block: true,
			raw: cap[0],
			pre: cap[1] === "pre" || cap[1] === "script" || cap[1] === "style",
			text: cap[0]
		};
	}
	def(src) {
		const cap = this.rules.block.def.exec(src);
		if (cap) {
			const tag2 = cap[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " ");
			const href = cap[2] ? cap[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "";
			const title = cap[3] ? cap[3].substring(1, cap[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : cap[3];
			return {
				type: "def",
				tag: tag2,
				raw: cap[0],
				href,
				title
			};
		}
	}
	table(src) {
		const cap = this.rules.block.table.exec(src);
		if (!cap) return;
		if (!this.rules.other.tableDelimiter.test(cap[2])) return;
		const headers = splitCells(cap[1]);
		const aligns = cap[2].replace(this.rules.other.tableAlignChars, "").split("|");
		const rows = cap[3]?.trim() ? cap[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [];
		const item = {
			type: "table",
			raw: cap[0],
			header: [],
			align: [],
			rows: []
		};
		if (headers.length !== aligns.length) return;
		for (const align of aligns) if (this.rules.other.tableAlignRight.test(align)) item.align.push("right");
		else if (this.rules.other.tableAlignCenter.test(align)) item.align.push("center");
		else if (this.rules.other.tableAlignLeft.test(align)) item.align.push("left");
		else item.align.push(null);
		for (let i = 0; i < headers.length; i++) item.header.push({
			text: headers[i],
			tokens: this.lexer.inline(headers[i]),
			header: true,
			align: item.align[i]
		});
		for (const row of rows) item.rows.push(splitCells(row, item.header.length).map((cell, i) => {
			return {
				text: cell,
				tokens: this.lexer.inline(cell),
				header: false,
				align: item.align[i]
			};
		}));
		return item;
	}
	lheading(src) {
		const cap = this.rules.block.lheading.exec(src);
		if (cap) return {
			type: "heading",
			raw: cap[0],
			depth: cap[2].charAt(0) === "=" ? 1 : 2,
			text: cap[1],
			tokens: this.lexer.inline(cap[1])
		};
	}
	paragraph(src) {
		const cap = this.rules.block.paragraph.exec(src);
		if (cap) {
			const text = cap[1].charAt(cap[1].length - 1) === "\n" ? cap[1].slice(0, -1) : cap[1];
			return {
				type: "paragraph",
				raw: cap[0],
				text,
				tokens: this.lexer.inline(text)
			};
		}
	}
	text(src) {
		const cap = this.rules.block.text.exec(src);
		if (cap) return {
			type: "text",
			raw: cap[0],
			text: cap[0],
			tokens: this.lexer.inline(cap[0])
		};
	}
	escape(src) {
		const cap = this.rules.inline.escape.exec(src);
		if (cap) return {
			type: "escape",
			raw: cap[0],
			text: cap[1]
		};
	}
	tag(src) {
		const cap = this.rules.inline.tag.exec(src);
		if (cap) {
			if (!this.lexer.state.inLink && this.rules.other.startATag.test(cap[0])) this.lexer.state.inLink = true;
			else if (this.lexer.state.inLink && this.rules.other.endATag.test(cap[0])) this.lexer.state.inLink = false;
			if (!this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(cap[0])) this.lexer.state.inRawBlock = true;
			else if (this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(cap[0])) this.lexer.state.inRawBlock = false;
			return {
				type: "html",
				raw: cap[0],
				inLink: this.lexer.state.inLink,
				inRawBlock: this.lexer.state.inRawBlock,
				block: false,
				text: cap[0]
			};
		}
	}
	link(src) {
		const cap = this.rules.inline.link.exec(src);
		if (cap) {
			const trimmedUrl = cap[2].trim();
			if (!this.options.pedantic && this.rules.other.startAngleBracket.test(trimmedUrl)) {
				if (!this.rules.other.endAngleBracket.test(trimmedUrl)) return;
				const rtrimSlash = rtrim(trimmedUrl.slice(0, -1), "\\");
				if ((trimmedUrl.length - rtrimSlash.length) % 2 === 0) return;
			} else {
				const lastParenIndex = findClosingBracket(cap[2], "()");
				if (lastParenIndex === -2) return;
				if (lastParenIndex > -1) {
					const linkLen = (cap[0].indexOf("!") === 0 ? 5 : 4) + cap[1].length + lastParenIndex;
					cap[2] = cap[2].substring(0, lastParenIndex);
					cap[0] = cap[0].substring(0, linkLen).trim();
					cap[3] = "";
				}
			}
			let href = cap[2];
			let title = "";
			if (this.options.pedantic) {
				const link2 = this.rules.other.pedanticHrefTitle.exec(href);
				if (link2) {
					href = link2[1];
					title = link2[3];
				}
			} else title = cap[3] ? cap[3].slice(1, -1) : "";
			href = href.trim();
			if (this.rules.other.startAngleBracket.test(href)) if (this.options.pedantic && !this.rules.other.endAngleBracket.test(trimmedUrl)) href = href.slice(1);
			else href = href.slice(1, -1);
			return outputLink(cap, {
				href: href ? href.replace(this.rules.inline.anyPunctuation, "$1") : href,
				title: title ? title.replace(this.rules.inline.anyPunctuation, "$1") : title
			}, cap[0], this.lexer, this.rules);
		}
	}
	reflink(src, links) {
		let cap;
		if ((cap = this.rules.inline.reflink.exec(src)) || (cap = this.rules.inline.nolink.exec(src))) {
			const link2 = links[(cap[2] || cap[1]).replace(this.rules.other.multipleSpaceGlobal, " ").toLowerCase()];
			if (!link2) {
				const text = cap[0].charAt(0);
				return {
					type: "text",
					raw: text,
					text
				};
			}
			return outputLink(cap, link2, cap[0], this.lexer, this.rules);
		}
	}
	emStrong(src, maskedSrc, prevChar = "") {
		let match = this.rules.inline.emStrongLDelim.exec(src);
		if (!match) return;
		if (match[3] && prevChar.match(this.rules.other.unicodeAlphaNumeric)) return;
		if (!(match[1] || match[2] || "") || !prevChar || this.rules.inline.punctuation.exec(prevChar)) {
			const lLength = [...match[0]].length - 1;
			let rDelim, rLength, delimTotal = lLength, midDelimTotal = 0;
			const endReg = match[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
			endReg.lastIndex = 0;
			maskedSrc = maskedSrc.slice(-1 * src.length + lLength);
			while ((match = endReg.exec(maskedSrc)) != null) {
				rDelim = match[1] || match[2] || match[3] || match[4] || match[5] || match[6];
				if (!rDelim) continue;
				rLength = [...rDelim].length;
				if (match[3] || match[4]) {
					delimTotal += rLength;
					continue;
				} else if (match[5] || match[6]) {
					if (lLength % 3 && !((lLength + rLength) % 3)) {
						midDelimTotal += rLength;
						continue;
					}
				}
				delimTotal -= rLength;
				if (delimTotal > 0) continue;
				rLength = Math.min(rLength, rLength + delimTotal + midDelimTotal);
				const lastCharLength = [...match[0]][0].length;
				const raw = src.slice(0, lLength + match.index + lastCharLength + rLength);
				if (Math.min(lLength, rLength) % 2) {
					const text2 = raw.slice(1, -1);
					return {
						type: "em",
						raw,
						text: text2,
						tokens: this.lexer.inlineTokens(text2)
					};
				}
				const text = raw.slice(2, -2);
				return {
					type: "strong",
					raw,
					text,
					tokens: this.lexer.inlineTokens(text)
				};
			}
		}
	}
	codespan(src) {
		const cap = this.rules.inline.code.exec(src);
		if (cap) {
			let text = cap[2].replace(this.rules.other.newLineCharGlobal, " ");
			const hasNonSpaceChars = this.rules.other.nonSpaceChar.test(text);
			const hasSpaceCharsOnBothEnds = this.rules.other.startingSpaceChar.test(text) && this.rules.other.endingSpaceChar.test(text);
			if (hasNonSpaceChars && hasSpaceCharsOnBothEnds) text = text.substring(1, text.length - 1);
			return {
				type: "codespan",
				raw: cap[0],
				text
			};
		}
	}
	br(src) {
		const cap = this.rules.inline.br.exec(src);
		if (cap) return {
			type: "br",
			raw: cap[0]
		};
	}
	del(src) {
		const cap = this.rules.inline.del.exec(src);
		if (cap) return {
			type: "del",
			raw: cap[0],
			text: cap[2],
			tokens: this.lexer.inlineTokens(cap[2])
		};
	}
	autolink(src) {
		const cap = this.rules.inline.autolink.exec(src);
		if (cap) {
			let text, href;
			if (cap[2] === "@") {
				text = cap[1];
				href = "mailto:" + text;
			} else {
				text = cap[1];
				href = text;
			}
			return {
				type: "link",
				raw: cap[0],
				text,
				href,
				tokens: [{
					type: "text",
					raw: text,
					text
				}]
			};
		}
	}
	url(src) {
		let cap;
		if (cap = this.rules.inline.url.exec(src)) {
			let text, href;
			if (cap[2] === "@") {
				text = cap[0];
				href = "mailto:" + text;
			} else {
				let prevCapZero;
				do {
					prevCapZero = cap[0];
					cap[0] = this.rules.inline._backpedal.exec(cap[0])?.[0] ?? "";
				} while (prevCapZero !== cap[0]);
				text = cap[0];
				if (cap[1] === "www.") href = "http://" + cap[0];
				else href = cap[0];
			}
			return {
				type: "link",
				raw: cap[0],
				text,
				href,
				tokens: [{
					type: "text",
					raw: text,
					text
				}]
			};
		}
	}
	inlineText(src) {
		const cap = this.rules.inline.text.exec(src);
		if (cap) {
			const escaped = this.lexer.state.inRawBlock;
			return {
				type: "text",
				raw: cap[0],
				text: cap[0],
				escaped
			};
		}
	}
};
var _Lexer = class __Lexer {
	tokens;
	options;
	state;
	tokenizer;
	inlineQueue;
	constructor(options2) {
		this.tokens = [];
		this.tokens.links = /* @__PURE__ */ Object.create(null);
		this.options = options2 || _defaults;
		this.options.tokenizer = this.options.tokenizer || new _Tokenizer();
		this.tokenizer = this.options.tokenizer;
		this.tokenizer.options = this.options;
		this.tokenizer.lexer = this;
		this.inlineQueue = [];
		this.state = {
			inLink: false,
			inRawBlock: false,
			top: true
		};
		const rules = {
			other,
			block: block.normal,
			inline: inline.normal
		};
		if (this.options.pedantic) {
			rules.block = block.pedantic;
			rules.inline = inline.pedantic;
		} else if (this.options.gfm) {
			rules.block = block.gfm;
			if (this.options.breaks) rules.inline = inline.breaks;
			else rules.inline = inline.gfm;
		}
		this.tokenizer.rules = rules;
	}
	/**
	* Expose Rules
	*/
	static get rules() {
		return {
			block,
			inline
		};
	}
	/**
	* Static Lex Method
	*/
	static lex(src, options2) {
		return new __Lexer(options2).lex(src);
	}
	/**
	* Static Lex Inline Method
	*/
	static lexInline(src, options2) {
		return new __Lexer(options2).inlineTokens(src);
	}
	/**
	* Preprocessing
	*/
	lex(src) {
		src = src.replace(other.carriageReturn, "\n");
		this.blockTokens(src, this.tokens);
		for (let i = 0; i < this.inlineQueue.length; i++) {
			const next = this.inlineQueue[i];
			this.inlineTokens(next.src, next.tokens);
		}
		this.inlineQueue = [];
		return this.tokens;
	}
	blockTokens(src, tokens = [], lastParagraphClipped = false) {
		if (this.options.pedantic) src = src.replace(other.tabCharGlobal, "    ").replace(other.spaceLine, "");
		while (src) {
			let token;
			if (this.options.extensions?.block?.some((extTokenizer) => {
				if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
					src = src.substring(token.raw.length);
					tokens.push(token);
					return true;
				}
				return false;
			})) continue;
			if (token = this.tokenizer.space(src)) {
				src = src.substring(token.raw.length);
				const lastToken = tokens.at(-1);
				if (token.raw.length === 1 && lastToken !== void 0) lastToken.raw += "\n";
				else tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.code(src)) {
				src = src.substring(token.raw.length);
				const lastToken = tokens.at(-1);
				if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
					lastToken.raw += "\n" + token.raw;
					lastToken.text += "\n" + token.text;
					this.inlineQueue.at(-1).src = lastToken.text;
				} else tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.fences(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.heading(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.hr(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.blockquote(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.list(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.html(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.def(src)) {
				src = src.substring(token.raw.length);
				const lastToken = tokens.at(-1);
				if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
					lastToken.raw += "\n" + token.raw;
					lastToken.text += "\n" + token.raw;
					this.inlineQueue.at(-1).src = lastToken.text;
				} else if (!this.tokens.links[token.tag]) this.tokens.links[token.tag] = {
					href: token.href,
					title: token.title
				};
				continue;
			}
			if (token = this.tokenizer.table(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.lheading(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			let cutSrc = src;
			if (this.options.extensions?.startBlock) {
				let startIndex = Infinity;
				const tempSrc = src.slice(1);
				let tempStart;
				this.options.extensions.startBlock.forEach((getStartIndex) => {
					tempStart = getStartIndex.call({ lexer: this }, tempSrc);
					if (typeof tempStart === "number" && tempStart >= 0) startIndex = Math.min(startIndex, tempStart);
				});
				if (startIndex < Infinity && startIndex >= 0) cutSrc = src.substring(0, startIndex + 1);
			}
			if (this.state.top && (token = this.tokenizer.paragraph(cutSrc))) {
				const lastToken = tokens.at(-1);
				if (lastParagraphClipped && lastToken?.type === "paragraph") {
					lastToken.raw += "\n" + token.raw;
					lastToken.text += "\n" + token.text;
					this.inlineQueue.pop();
					this.inlineQueue.at(-1).src = lastToken.text;
				} else tokens.push(token);
				lastParagraphClipped = cutSrc.length !== src.length;
				src = src.substring(token.raw.length);
				continue;
			}
			if (token = this.tokenizer.text(src)) {
				src = src.substring(token.raw.length);
				const lastToken = tokens.at(-1);
				if (lastToken?.type === "text") {
					lastToken.raw += "\n" + token.raw;
					lastToken.text += "\n" + token.text;
					this.inlineQueue.pop();
					this.inlineQueue.at(-1).src = lastToken.text;
				} else tokens.push(token);
				continue;
			}
			if (src) {
				const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
				if (this.options.silent) {
					console.error(errMsg);
					break;
				} else throw new Error(errMsg);
			}
		}
		this.state.top = true;
		return tokens;
	}
	inline(src, tokens = []) {
		this.inlineQueue.push({
			src,
			tokens
		});
		return tokens;
	}
	/**
	* Lexing/Compiling
	*/
	inlineTokens(src, tokens = []) {
		let maskedSrc = src;
		let match = null;
		if (this.tokens.links) {
			const links = Object.keys(this.tokens.links);
			if (links.length > 0) {
				while ((match = this.tokenizer.rules.inline.reflinkSearch.exec(maskedSrc)) != null) if (links.includes(match[0].slice(match[0].lastIndexOf("[") + 1, -1))) maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex);
			}
		}
		while ((match = this.tokenizer.rules.inline.anyPunctuation.exec(maskedSrc)) != null) maskedSrc = maskedSrc.slice(0, match.index) + "++" + maskedSrc.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
		while ((match = this.tokenizer.rules.inline.blockSkip.exec(maskedSrc)) != null) maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
		let keepPrevChar = false;
		let prevChar = "";
		while (src) {
			if (!keepPrevChar) prevChar = "";
			keepPrevChar = false;
			let token;
			if (this.options.extensions?.inline?.some((extTokenizer) => {
				if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
					src = src.substring(token.raw.length);
					tokens.push(token);
					return true;
				}
				return false;
			})) continue;
			if (token = this.tokenizer.escape(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.tag(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.link(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.reflink(src, this.tokens.links)) {
				src = src.substring(token.raw.length);
				const lastToken = tokens.at(-1);
				if (token.type === "text" && lastToken?.type === "text") {
					lastToken.raw += token.raw;
					lastToken.text += token.text;
				} else tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.emStrong(src, maskedSrc, prevChar)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.codespan(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.br(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.del(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (token = this.tokenizer.autolink(src)) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			if (!this.state.inLink && (token = this.tokenizer.url(src))) {
				src = src.substring(token.raw.length);
				tokens.push(token);
				continue;
			}
			let cutSrc = src;
			if (this.options.extensions?.startInline) {
				let startIndex = Infinity;
				const tempSrc = src.slice(1);
				let tempStart;
				this.options.extensions.startInline.forEach((getStartIndex) => {
					tempStart = getStartIndex.call({ lexer: this }, tempSrc);
					if (typeof tempStart === "number" && tempStart >= 0) startIndex = Math.min(startIndex, tempStart);
				});
				if (startIndex < Infinity && startIndex >= 0) cutSrc = src.substring(0, startIndex + 1);
			}
			if (token = this.tokenizer.inlineText(cutSrc)) {
				src = src.substring(token.raw.length);
				if (token.raw.slice(-1) !== "_") prevChar = token.raw.slice(-1);
				keepPrevChar = true;
				const lastToken = tokens.at(-1);
				if (lastToken?.type === "text") {
					lastToken.raw += token.raw;
					lastToken.text += token.text;
				} else tokens.push(token);
				continue;
			}
			if (src) {
				const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
				if (this.options.silent) {
					console.error(errMsg);
					break;
				} else throw new Error(errMsg);
			}
		}
		return tokens;
	}
};
var _Renderer = class {
	options;
	parser;
	constructor(options2) {
		this.options = options2 || _defaults;
	}
	space(token) {
		return "";
	}
	code({ text, lang, escaped }) {
		const langString = (lang || "").match(other.notSpaceStart)?.[0];
		const code = text.replace(other.endingNewline, "") + "\n";
		if (!langString) return "<pre><code>" + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
		return "<pre><code class=\"language-" + escape2(langString) + "\">" + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
	}
	blockquote({ tokens }) {
		return `<blockquote>
${this.parser.parse(tokens)}</blockquote>
`;
	}
	html({ text }) {
		return text;
	}
	heading({ tokens, depth }) {
		return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>
`;
	}
	hr(token) {
		return "<hr>\n";
	}
	list(token) {
		const ordered = token.ordered;
		const start = token.start;
		let body = "";
		for (let j = 0; j < token.items.length; j++) {
			const item = token.items[j];
			body += this.listitem(item);
		}
		const type = ordered ? "ol" : "ul";
		const startAttr = ordered && start !== 1 ? " start=\"" + start + "\"" : "";
		return "<" + type + startAttr + ">\n" + body + "</" + type + ">\n";
	}
	listitem(item) {
		let itemBody = "";
		if (item.task) {
			const checkbox = this.checkbox({ checked: !!item.checked });
			if (item.loose) if (item.tokens[0]?.type === "paragraph") {
				item.tokens[0].text = checkbox + " " + item.tokens[0].text;
				if (item.tokens[0].tokens && item.tokens[0].tokens.length > 0 && item.tokens[0].tokens[0].type === "text") {
					item.tokens[0].tokens[0].text = checkbox + " " + escape2(item.tokens[0].tokens[0].text);
					item.tokens[0].tokens[0].escaped = true;
				}
			} else item.tokens.unshift({
				type: "text",
				raw: checkbox + " ",
				text: checkbox + " ",
				escaped: true
			});
			else itemBody += checkbox + " ";
		}
		itemBody += this.parser.parse(item.tokens, !!item.loose);
		return `<li>${itemBody}</li>
`;
	}
	checkbox({ checked }) {
		return "<input " + (checked ? "checked=\"\" " : "") + "disabled=\"\" type=\"checkbox\">";
	}
	paragraph({ tokens }) {
		return `<p>${this.parser.parseInline(tokens)}</p>
`;
	}
	table(token) {
		let header = "";
		let cell = "";
		for (let j = 0; j < token.header.length; j++) cell += this.tablecell(token.header[j]);
		header += this.tablerow({ text: cell });
		let body = "";
		for (let j = 0; j < token.rows.length; j++) {
			const row = token.rows[j];
			cell = "";
			for (let k = 0; k < row.length; k++) cell += this.tablecell(row[k]);
			body += this.tablerow({ text: cell });
		}
		if (body) body = `<tbody>${body}</tbody>`;
		return "<table>\n<thead>\n" + header + "</thead>\n" + body + "</table>\n";
	}
	tablerow({ text }) {
		return `<tr>
${text}</tr>
`;
	}
	tablecell(token) {
		const content = this.parser.parseInline(token.tokens);
		const type = token.header ? "th" : "td";
		return (token.align ? `<${type} align="${token.align}">` : `<${type}>`) + content + `</${type}>
`;
	}
	/**
	* span level renderer
	*/
	strong({ tokens }) {
		return `<strong>${this.parser.parseInline(tokens)}</strong>`;
	}
	em({ tokens }) {
		return `<em>${this.parser.parseInline(tokens)}</em>`;
	}
	codespan({ text }) {
		return `<code>${escape2(text, true)}</code>`;
	}
	br(token) {
		return "<br>";
	}
	del({ tokens }) {
		return `<del>${this.parser.parseInline(tokens)}</del>`;
	}
	link({ href, title, tokens }) {
		const text = this.parser.parseInline(tokens);
		const cleanHref = cleanUrl(href);
		if (cleanHref === null) return text;
		href = cleanHref;
		let out = "<a href=\"" + href + "\"";
		if (title) out += " title=\"" + escape2(title) + "\"";
		out += ">" + text + "</a>";
		return out;
	}
	image({ href, title, text, tokens }) {
		if (tokens) text = this.parser.parseInline(tokens, this.parser.textRenderer);
		const cleanHref = cleanUrl(href);
		if (cleanHref === null) return escape2(text);
		href = cleanHref;
		let out = `<img src="${href}" alt="${text}"`;
		if (title) out += ` title="${escape2(title)}"`;
		out += ">";
		return out;
	}
	text(token) {
		return "tokens" in token && token.tokens ? this.parser.parseInline(token.tokens) : "escaped" in token && token.escaped ? token.text : escape2(token.text);
	}
};
var _TextRenderer = class {
	strong({ text }) {
		return text;
	}
	em({ text }) {
		return text;
	}
	codespan({ text }) {
		return text;
	}
	del({ text }) {
		return text;
	}
	html({ text }) {
		return text;
	}
	text({ text }) {
		return text;
	}
	link({ text }) {
		return "" + text;
	}
	image({ text }) {
		return "" + text;
	}
	br() {
		return "";
	}
};
var _Parser = class __Parser {
	options;
	renderer;
	textRenderer;
	constructor(options2) {
		this.options = options2 || _defaults;
		this.options.renderer = this.options.renderer || new _Renderer();
		this.renderer = this.options.renderer;
		this.renderer.options = this.options;
		this.renderer.parser = this;
		this.textRenderer = new _TextRenderer();
	}
	/**
	* Static Parse Method
	*/
	static parse(tokens, options2) {
		return new __Parser(options2).parse(tokens);
	}
	/**
	* Static Parse Inline Method
	*/
	static parseInline(tokens, options2) {
		return new __Parser(options2).parseInline(tokens);
	}
	/**
	* Parse Loop
	*/
	parse(tokens, top = true) {
		let out = "";
		for (let i = 0; i < tokens.length; i++) {
			const anyToken = tokens[i];
			if (this.options.extensions?.renderers?.[anyToken.type]) {
				const genericToken = anyToken;
				const ret = this.options.extensions.renderers[genericToken.type].call({ parser: this }, genericToken);
				if (ret !== false || ![
					"space",
					"hr",
					"heading",
					"code",
					"table",
					"blockquote",
					"list",
					"html",
					"paragraph",
					"text"
				].includes(genericToken.type)) {
					out += ret || "";
					continue;
				}
			}
			const token = anyToken;
			switch (token.type) {
				case "space":
					out += this.renderer.space(token);
					continue;
				case "hr":
					out += this.renderer.hr(token);
					continue;
				case "heading":
					out += this.renderer.heading(token);
					continue;
				case "code":
					out += this.renderer.code(token);
					continue;
				case "table":
					out += this.renderer.table(token);
					continue;
				case "blockquote":
					out += this.renderer.blockquote(token);
					continue;
				case "list":
					out += this.renderer.list(token);
					continue;
				case "html":
					out += this.renderer.html(token);
					continue;
				case "paragraph":
					out += this.renderer.paragraph(token);
					continue;
				case "text": {
					let textToken = token;
					let body = this.renderer.text(textToken);
					while (i + 1 < tokens.length && tokens[i + 1].type === "text") {
						textToken = tokens[++i];
						body += "\n" + this.renderer.text(textToken);
					}
					if (top) out += this.renderer.paragraph({
						type: "paragraph",
						raw: body,
						text: body,
						tokens: [{
							type: "text",
							raw: body,
							text: body,
							escaped: true
						}]
					});
					else out += body;
					continue;
				}
				default: {
					const errMsg = "Token with \"" + token.type + "\" type was not found.";
					if (this.options.silent) {
						console.error(errMsg);
						return "";
					} else throw new Error(errMsg);
				}
			}
		}
		return out;
	}
	/**
	* Parse Inline Tokens
	*/
	parseInline(tokens, renderer = this.renderer) {
		let out = "";
		for (let i = 0; i < tokens.length; i++) {
			const anyToken = tokens[i];
			if (this.options.extensions?.renderers?.[anyToken.type]) {
				const ret = this.options.extensions.renderers[anyToken.type].call({ parser: this }, anyToken);
				if (ret !== false || ![
					"escape",
					"html",
					"link",
					"image",
					"strong",
					"em",
					"codespan",
					"br",
					"del",
					"text"
				].includes(anyToken.type)) {
					out += ret || "";
					continue;
				}
			}
			const token = anyToken;
			switch (token.type) {
				case "escape":
					out += renderer.text(token);
					break;
				case "html":
					out += renderer.html(token);
					break;
				case "link":
					out += renderer.link(token);
					break;
				case "image":
					out += renderer.image(token);
					break;
				case "strong":
					out += renderer.strong(token);
					break;
				case "em":
					out += renderer.em(token);
					break;
				case "codespan":
					out += renderer.codespan(token);
					break;
				case "br":
					out += renderer.br(token);
					break;
				case "del":
					out += renderer.del(token);
					break;
				case "text":
					out += renderer.text(token);
					break;
				default: {
					const errMsg = "Token with \"" + token.type + "\" type was not found.";
					if (this.options.silent) {
						console.error(errMsg);
						return "";
					} else throw new Error(errMsg);
				}
			}
		}
		return out;
	}
};
var _Hooks = class {
	options;
	block;
	constructor(options2) {
		this.options = options2 || _defaults;
	}
	static passThroughHooks = /* @__PURE__ */ new Set([
		"preprocess",
		"postprocess",
		"processAllTokens"
	]);
	/**
	* Process markdown before marked
	*/
	preprocess(markdown) {
		return markdown;
	}
	/**
	* Process HTML after marked is finished
	*/
	postprocess(html2) {
		return html2;
	}
	/**
	* Process all tokens before walk tokens
	*/
	processAllTokens(tokens) {
		return tokens;
	}
	/**
	* Provide function to tokenize markdown
	*/
	provideLexer() {
		return this.block ? _Lexer.lex : _Lexer.lexInline;
	}
	/**
	* Provide function to parse tokens
	*/
	provideParser() {
		return this.block ? _Parser.parse : _Parser.parseInline;
	}
};
var Marked = class {
	defaults = _getDefaults();
	options = this.setOptions;
	parse = this.parseMarkdown(true);
	parseInline = this.parseMarkdown(false);
	Parser = _Parser;
	Renderer = _Renderer;
	TextRenderer = _TextRenderer;
	Lexer = _Lexer;
	Tokenizer = _Tokenizer;
	Hooks = _Hooks;
	constructor(...args) {
		this.use(...args);
	}
	/**
	* Run callback for every token
	*/
	walkTokens(tokens, callback) {
		let values = [];
		for (const token of tokens) {
			values = values.concat(callback.call(this, token));
			switch (token.type) {
				case "table": {
					const tableToken = token;
					for (const cell of tableToken.header) values = values.concat(this.walkTokens(cell.tokens, callback));
					for (const row of tableToken.rows) for (const cell of row) values = values.concat(this.walkTokens(cell.tokens, callback));
					break;
				}
				case "list": {
					const listToken = token;
					values = values.concat(this.walkTokens(listToken.items, callback));
					break;
				}
				default: {
					const genericToken = token;
					if (this.defaults.extensions?.childTokens?.[genericToken.type]) this.defaults.extensions.childTokens[genericToken.type].forEach((childTokens) => {
						const tokens2 = genericToken[childTokens].flat(Infinity);
						values = values.concat(this.walkTokens(tokens2, callback));
					});
					else if (genericToken.tokens) values = values.concat(this.walkTokens(genericToken.tokens, callback));
				}
			}
		}
		return values;
	}
	use(...args) {
		const extensions = this.defaults.extensions || {
			renderers: {},
			childTokens: {}
		};
		args.forEach((pack) => {
			const opts = { ...pack };
			opts.async = this.defaults.async || opts.async || false;
			if (pack.extensions) {
				pack.extensions.forEach((ext) => {
					if (!ext.name) throw new Error("extension name required");
					if ("renderer" in ext) {
						const prevRenderer = extensions.renderers[ext.name];
						if (prevRenderer) extensions.renderers[ext.name] = function(...args2) {
							let ret = ext.renderer.apply(this, args2);
							if (ret === false) ret = prevRenderer.apply(this, args2);
							return ret;
						};
						else extensions.renderers[ext.name] = ext.renderer;
					}
					if ("tokenizer" in ext) {
						if (!ext.level || ext.level !== "block" && ext.level !== "inline") throw new Error("extension level must be 'block' or 'inline'");
						const extLevel = extensions[ext.level];
						if (extLevel) extLevel.unshift(ext.tokenizer);
						else extensions[ext.level] = [ext.tokenizer];
						if (ext.start) {
							if (ext.level === "block") if (extensions.startBlock) extensions.startBlock.push(ext.start);
							else extensions.startBlock = [ext.start];
							else if (ext.level === "inline") if (extensions.startInline) extensions.startInline.push(ext.start);
							else extensions.startInline = [ext.start];
						}
					}
					if ("childTokens" in ext && ext.childTokens) extensions.childTokens[ext.name] = ext.childTokens;
				});
				opts.extensions = extensions;
			}
			if (pack.renderer) {
				const renderer = this.defaults.renderer || new _Renderer(this.defaults);
				for (const prop in pack.renderer) {
					if (!(prop in renderer)) throw new Error(`renderer '${prop}' does not exist`);
					if (["options", "parser"].includes(prop)) continue;
					const rendererProp = prop;
					const rendererFunc = pack.renderer[rendererProp];
					const prevRenderer = renderer[rendererProp];
					renderer[rendererProp] = (...args2) => {
						let ret = rendererFunc.apply(renderer, args2);
						if (ret === false) ret = prevRenderer.apply(renderer, args2);
						return ret || "";
					};
				}
				opts.renderer = renderer;
			}
			if (pack.tokenizer) {
				const tokenizer = this.defaults.tokenizer || new _Tokenizer(this.defaults);
				for (const prop in pack.tokenizer) {
					if (!(prop in tokenizer)) throw new Error(`tokenizer '${prop}' does not exist`);
					if ([
						"options",
						"rules",
						"lexer"
					].includes(prop)) continue;
					const tokenizerProp = prop;
					const tokenizerFunc = pack.tokenizer[tokenizerProp];
					const prevTokenizer = tokenizer[tokenizerProp];
					tokenizer[tokenizerProp] = (...args2) => {
						let ret = tokenizerFunc.apply(tokenizer, args2);
						if (ret === false) ret = prevTokenizer.apply(tokenizer, args2);
						return ret;
					};
				}
				opts.tokenizer = tokenizer;
			}
			if (pack.hooks) {
				const hooks = this.defaults.hooks || new _Hooks();
				for (const prop in pack.hooks) {
					if (!(prop in hooks)) throw new Error(`hook '${prop}' does not exist`);
					if (["options", "block"].includes(prop)) continue;
					const hooksProp = prop;
					const hooksFunc = pack.hooks[hooksProp];
					const prevHook = hooks[hooksProp];
					if (_Hooks.passThroughHooks.has(prop)) hooks[hooksProp] = (arg) => {
						if (this.defaults.async) return Promise.resolve(hooksFunc.call(hooks, arg)).then((ret2) => {
							return prevHook.call(hooks, ret2);
						});
						const ret = hooksFunc.call(hooks, arg);
						return prevHook.call(hooks, ret);
					};
					else hooks[hooksProp] = (...args2) => {
						let ret = hooksFunc.apply(hooks, args2);
						if (ret === false) ret = prevHook.apply(hooks, args2);
						return ret;
					};
				}
				opts.hooks = hooks;
			}
			if (pack.walkTokens) {
				const walkTokens2 = this.defaults.walkTokens;
				const packWalktokens = pack.walkTokens;
				opts.walkTokens = function(token) {
					let values = [];
					values.push(packWalktokens.call(this, token));
					if (walkTokens2) values = values.concat(walkTokens2.call(this, token));
					return values;
				};
			}
			this.defaults = {
				...this.defaults,
				...opts
			};
		});
		return this;
	}
	setOptions(opt) {
		this.defaults = {
			...this.defaults,
			...opt
		};
		return this;
	}
	lexer(src, options2) {
		return _Lexer.lex(src, options2 ?? this.defaults);
	}
	parser(tokens, options2) {
		return _Parser.parse(tokens, options2 ?? this.defaults);
	}
	parseMarkdown(blockType) {
		const parse2 = (src, options2) => {
			const origOpt = { ...options2 };
			const opt = {
				...this.defaults,
				...origOpt
			};
			const throwError = this.onError(!!opt.silent, !!opt.async);
			if (this.defaults.async === true && origOpt.async === false) return throwError(/* @__PURE__ */ new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
			if (typeof src === "undefined" || src === null) return throwError(/* @__PURE__ */ new Error("marked(): input parameter is undefined or null"));
			if (typeof src !== "string") return throwError(/* @__PURE__ */ new Error("marked(): input parameter is of type " + Object.prototype.toString.call(src) + ", string expected"));
			if (opt.hooks) {
				opt.hooks.options = opt;
				opt.hooks.block = blockType;
			}
			const lexer2 = opt.hooks ? opt.hooks.provideLexer() : blockType ? _Lexer.lex : _Lexer.lexInline;
			const parser2 = opt.hooks ? opt.hooks.provideParser() : blockType ? _Parser.parse : _Parser.parseInline;
			if (opt.async) return Promise.resolve(opt.hooks ? opt.hooks.preprocess(src) : src).then((src2) => lexer2(src2, opt)).then((tokens) => opt.hooks ? opt.hooks.processAllTokens(tokens) : tokens).then((tokens) => opt.walkTokens ? Promise.all(this.walkTokens(tokens, opt.walkTokens)).then(() => tokens) : tokens).then((tokens) => parser2(tokens, opt)).then((html2) => opt.hooks ? opt.hooks.postprocess(html2) : html2).catch(throwError);
			try {
				if (opt.hooks) src = opt.hooks.preprocess(src);
				let tokens = lexer2(src, opt);
				if (opt.hooks) tokens = opt.hooks.processAllTokens(tokens);
				if (opt.walkTokens) this.walkTokens(tokens, opt.walkTokens);
				let html2 = parser2(tokens, opt);
				if (opt.hooks) html2 = opt.hooks.postprocess(html2);
				return html2;
			} catch (e) {
				return throwError(e);
			}
		};
		return parse2;
	}
	onError(silent, async) {
		return (e) => {
			e.message += "\nPlease report this to https://github.com/markedjs/marked.";
			if (silent) {
				const msg = "<p>An error occurred:</p><pre>" + escape2(e.message + "", true) + "</pre>";
				if (async) return Promise.resolve(msg);
				return msg;
			}
			if (async) return Promise.reject(e);
			throw e;
		};
	}
};
var markedInstance = new Marked();
function marked(src, opt) {
	return markedInstance.parse(src, opt);
}
marked.options = marked.setOptions = function(options2) {
	markedInstance.setOptions(options2);
	marked.defaults = markedInstance.defaults;
	changeDefaults(marked.defaults);
	return marked;
};
marked.getDefaults = _getDefaults;
marked.defaults = _defaults;
marked.use = function(...args) {
	markedInstance.use(...args);
	marked.defaults = markedInstance.defaults;
	changeDefaults(marked.defaults);
	return marked;
};
marked.walkTokens = function(tokens, callback) {
	return markedInstance.walkTokens(tokens, callback);
};
marked.parseInline = markedInstance.parseInline;
marked.Parser = _Parser;
marked.parser = _Parser.parse;
marked.Renderer = _Renderer;
marked.TextRenderer = _TextRenderer;
marked.Lexer = _Lexer;
marked.lexer = _Lexer.lex;
marked.Tokenizer = _Tokenizer;
marked.Hooks = _Hooks;
marked.parse = marked;
var options = marked.options;
var setOptions = marked.setOptions;
var use = marked.use;
var walkTokens = marked.walkTokens;
var parseInline = marked.parseInline;
var parse = marked;
var parser = _Parser.parse;
var lexer = _Lexer.lex;
//#endregion
//#region src/platform/sandbox.ts
const FILE_KIND = "file";
/** A render handed no width, which a hook that knows its viewport never does. */
const NO_VIEWPORT = 80;
/** Mermaid's own look on the default theme's side: a sandbox reads no operator setting. */
const PAINT = {
	theme: UNASKED_THEME,
	background: isLight("dark") ? LIGHT_BACKGROUND : DARK_BACKGROUND,
	borders: UNASKED_BORDERS
};
/** Held for the session the mod lives in, which redraws a reply on every flush. */
function memoryCache() {
	const held = /* @__PURE__ */ new Map();
	const keyOf = (key) => JSON.stringify(key);
	return {
		get: (key) => held.get(keyOf(key)),
		set: (key, drawing) => void held.set(keyOf(key), drawing)
	};
}
/** Every view on `views` and its image read once, then a platform answering from them: the core asks synchronously. */
async function sandboxPlatform(fs, views) {
	const files = /* @__PURE__ */ new Map();
	const images = /* @__PURE__ */ new Map();
	const listed = /* @__PURE__ */ new Map();
	for (const dir of views) {
		const names = [];
		const entries = await fs.list(dir).catch(() => []);
		for (const { name, kind } of entries) {
			if (kind !== FILE_KIND) continue;
			const file = join(dir, name);
			if (name.endsWith(".png")) images.set(file, await fs.bytes(file));
			if (!name.endsWith(VIEW_EXT)) continue;
			files.set(file, await fs.read(file));
			names.push(name);
		}
		listed.set(dir, names);
	}
	const held = (from, file) => {
		const text = from.get(file);
		if (text === void 0) throw new Error(`cc-views: ${file} was not read into the sandbox`);
		return text;
	};
	const cache = memoryCache();
	return {
		files: {
			exists: (file) => files.has(file) || images.has(file),
			read: (file) => held(files, file),
			readBase64: (file) => held(images, file),
			list: (dir) => listed.get(dir) ?? []
		},
		viewsDir: () => views[views.length - 1],
		viewsPath: () => [...views],
		width: (options) => typeof options?.width === "number" ? options.width : NO_VIEWPORT,
		theme: () => DEFAULT_THEME,
		markdown: () => marked_esm_exports,
		diagram: (source, width, _stateDir, direction, _env, height, whole, side) => drawDiagram(mermaid2term, cache, {
			...PAINT,
			background: side ?? PAINT.background
		}, source, width, direction, height, whole)
	};
}
//#endregion
//#region src/native/zone.ts
const TERMINAL_INKS = [
	"#1d1f21",
	"#cc6666",
	"#b5bd68",
	"#f0c674",
	"#81a2be",
	"#b294bb",
	"#8abeb7",
	"#c5c8c6",
	"#666666",
	"#d54e53",
	"#b9ca4a",
	"#e7c547",
	"#7aa6da",
	"#c397d8",
	"#70c0b1",
	"#eaeaea"
];
/** A terminal's ink: a theme slot in that palette, any other as the render wrote it. */
const termInk = (slot, ink) => slot === void 0 ? ink : TERMINAL_INKS[slot];
/** A surface collapses a run of spaces, which would close up every column the render aligned. */
const NBSP = "\xA0";
const BLANK = " ";
const STROKES = ["│", "▎"];
const STROKE_WIDTH = {
	["▎"]: "35%",
	["│"]: "12%"
};
/** The surface's own text colour, a theme key that follows the person's theme. */
const TEXT = "text";
const BOLD = "bold";
const ROUND = "round";
const TRUNCATE = "truncate-end";
const TRAILING_LINES = /\n+$/;
/** A Desktop line stands 2.5 times as tall as its cell is wide (measured 2026-12-18), where a figure's row stands 2. */
const LINE_ASPECT = 2.5;
const FIGURE_ALT = "illustration";
const NO_PEN = {};
const STRONG_INKS = new Set([
	0,
	7,
	15
].map(slotCss));
const FAINT = "#8080802e";
const DIMMED = "#808080a6";
const GREY = /^#([0-9a-f]{2})\1\1$/;
const HEX = 16;
const MID_GREY = 128;
const isFaint = (ink) => {
	const grey = GREY.exec(ink);
	return grey !== null && Number.parseInt(grey[1], HEX) < MID_GREY;
};
const at = (row, col) => row.find((cell) => cell.col === col);
const slice = (row, from, to) => row.filter((cell) => cell.col >= from && cell.col < to);
const shown = (cell) => cell.c.trim() !== "";
/** The row up to its last shown cell. */
const trimEnd = (row) => {
	let end = row.length;
	while (end > 0 && !shown(row[end - 1])) end--;
	return row.slice(0, end);
};
/** The pen's ink as either side of the theme shows it; on a ground of its own, as the render chose it. */
function fgOf(pen) {
	if (pen.fg === void 0 || pen.bg !== void 0) return pen.fg;
	if (STRONG_INKS.has(pen.fg)) return TEXT;
	return isFaint(pen.fg) ? FAINT : pen.fg;
}
const inkOf = (pen) => fgOf(pen) ?? (pen.dim ? DIMMED : TEXT);
const strokesOf = (row) => row.filter((cell) => STROKES.includes(cell.c)).map((cell) => cell.col);
/** The row's cells merged into runs, one per pen. */
function runsOf(row) {
	const runs = [];
	for (const { c, pen } of row) {
		const last = runs.at(-1);
		if (last !== void 0 && last.pen === pen) last.text += c;
		else runs.push({
			text: c,
			pen
		});
	}
	return runs;
}
/** One row as one line of monospaced runs: cut at the edge rather than wrapped, which would break every column. */
function lineOf(row, ui) {
	const runs = runsOf(row);
	if (runs.length === 0) return ui.h(ui.Text, { mono: true }, NBSP);
	return ui.h(ui.Text, {
		mono: true,
		wrap: TRUNCATE
	}, ...runs.map(({ text, pen }) => ui.h(ui.Text, {
		color: ui.glyphs === true ? termInk(pen.fgSlot, pen.fg) : fgOf(pen),
		backgroundColor: ui.glyphs === true ? termInk(pen.bgSlot, pen.bg) : pen.bg,
		weight: pen.bold ? BOLD : void 0,
		dimColor: pen.dim
	}, text.replaceAll(BLANK, NBSP))));
}
const columnOf = (rows, ui) => ui.h(ui.Box, { flexDirection: "column" }, ...rows.map((row) => lineOf(row, ui)));
function barOf(rows, col, ui) {
	const glyph = rows.map((row) => at(row, col)).find((cell) => cell !== void 0 && STROKES.includes(cell.c));
	const ink = glyph === void 0 ? DIMMED : inkOf(glyph.pen);
	const under = rows.map((row) => {
		const left = at(row, col - 1);
		return [left?.c === "─" ? {
			...left,
			col
		} : {
			c: BLANK,
			col,
			w: 1,
			pen: {}
		}];
	});
	return ui.h(ui.Box, {
		flexDirection: "row",
		justifyContent: "center",
		position: "relative"
	}, columnOf(under, ui), ui.h(ui.Box, {
		position: "absolute",
		top: 0,
		bottom: 0,
		width: STROKE_WIDTH[glyph?.c ?? "│"],
		backgroundColor: ink
	}));
}
function figureOf(figure, ui) {
	const { cols, rows } = figure;
	const source = figureSvg(figure);
	const shows = ui.Svg !== void 0 && source.length <= 131072;
	const lines = Math.ceil(rows * 2 / LINE_ASPECT);
	const blank = Array.from({ length: lines }, () => ui.h(ui.Text, { mono: true }, NBSP.repeat(cols)));
	const over = ui.h(ui.Box, {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0
	}, ui.h(ui.Svg, {
		source,
		alt: FIGURE_ALT
	}));
	return ui.h(ui.Box, {
		flexDirection: "column",
		position: "relative",
		alignSelf: "flex-start"
	}, ...blank, ...shows ? [over] : []);
}
function imageOf({ cols, rows, uri }, ui) {
	const png = uri.slice(22);
	return ui.h(ui.Image, {
		key: ui.imageKey?.(png),
		source: { png },
		columns: cols,
		rows,
		alt: FIGURE_ALT
	});
}
const unmarked = (row) => row.filter((spot) => spot.figure === void 0);
function sectionsOf(rows, ui) {
	const terminal = ui.glyphs === true;
	const at = !terminal || ui.Image !== void 0 ? rows.findIndex((row) => row.some((spot) => spot.figure !== void 0)) : -1;
	if (at < 0) return terminal ? rows.map((row) => lineOf(unmarked(row), ui)) : strokedOf(rows, ui);
	const { col, figure } = rows[at].find((spot) => spot.figure !== void 0);
	const span = rows.slice(at, at + figure.rows);
	const left = span.map((row) => slice(row, 0, col));
	const right = span.map((row) => slice(row, col + figure.cols, Infinity));
	return [
		...sectionsOf(rows.slice(0, at), ui),
		ui.h(ui.Box, { flexDirection: "row" }, ...left.some((row) => row.length) ? [columnOf(left, ui)] : [], terminal ? imageOf(figure, ui) : figureOf(figure, ui), ...terminal || right.some((row) => row.some(shown)) ? [ui.h(ui.Box, { flexDirection: "column" }, ...sectionsOf(right, ui))] : []),
		...sectionsOf(rows.slice(at + figure.rows), ui)
	];
}
function bandAt(rows, i, ui) {
	const left = rows[i].find((cell) => cell.c === "");
	if (left === void 0 || strokesOf(rows[i]).some((col) => col < left.col)) return null;
	const ink = left.pen.fg;
	const onFill = (cell) => ink !== void 0 && cell?.pen.bg === ink;
	const caps = (cell, cap) => cell.c === cap;
	const runs = (row) => row.some(onFill) && !row.some((cell) => caps(cell, "")) && row.filter(shown).every((cell) => onFill(cell) || caps(cell, ""));
	let k = i;
	while (k < rows.length - 1 && !rows[k].some((cell) => caps(cell, "")) && runs(rows[k + 1])) k++;
	const group = rows.slice(i, k + 1).map((row, n) => {
		const bare = row.filter((cell) => !caps(cell, "") && !caps(cell, ""));
		return n === 0 || onFill(bare[0]) ? bare : bare.slice(1);
	});
	return {
		element: ui.h(ui.Box, {
			flexDirection: "column",
			borderStyle: ROUND,
			borderColor: ink,
			backgroundColor: ink,
			paddingX: 1
		}, ...group.map((row) => lineOf(row, ui))),
		next: k + 1
	};
}
function bandedOf(rows, ui) {
	const out = [];
	for (let i = 0; i < rows.length;) {
		const block = bandAt(rows, i, ui);
		if (block === null) out.push(lineOf(rows[i++], ui));
		else {
			out.push(block.element);
			i = block.next;
		}
	}
	return ui.h(ui.Box, {
		flexDirection: "column",
		alignItems: "flex-start"
	}, ...out);
}
function strokedOf(rows, ui) {
	const out = [];
	for (let i = 0; i < rows.length;) {
		const key = strokesOf(rows[i]).join();
		let j = i + 1;
		while (j < rows.length && strokesOf(rows[j]).join() === key) j++;
		const band = rows.slice(i, j);
		if (key === "") out.push(...band.map((row) => lineOf(row, ui)));
		else {
			const end = Math.max(...band.map((row) => row.reduce((w, cell) => Math.max(w, cell.col + cell.w), 0)));
			const parts = [];
			let from = 0;
			for (const col of strokesOf(rows[i])) {
				parts.push(columnOf(band.map((row) => slice(row, from, col)), ui), barOf(band, col, ui));
				from = col + 1;
			}
			parts.push(bandedOf(band.map((row) => slice(row, from, end)), ui));
			out.push(ui.h(ui.Box, {
				flexDirection: "row",
				alignItems: "stretch"
			}, ...parts));
		}
		i = j;
	}
	return out;
}
/** The shown cells of a row, a blank either side in their own pen, as a badge sits on its rule. */
function badgeOf(row) {
	const kept = trimEnd(row);
	const first = kept.findIndex(shown);
	if (first < 0) return [];
	const pad = (cell) => ({
		...cell,
		c: BLANK
	});
	return [
		pad(kept[first]),
		...kept.slice(first),
		pad(kept[kept.length - 1])
	];
}
function frameAt(rows, i, ui) {
	const ends = rows[i].filter(shown);
	const [first, last] = [ends[0], ends.at(-1)];
	if (first?.c !== "╭" || last?.c !== "╮") return null;
	const [l, r] = [first.col, last.col];
	let k = i + 1;
	while (k < rows.length && at(rows[k], l)?.c === "│" && at(rows[k], r)?.c === "│") k++;
	if (k >= rows.length || at(rows[k], l)?.c !== "╰" || at(rows[k], r)?.c !== "╯") return null;
	const inner = rows.slice(i + 1, k).map((row) => slice(row, l + 1, r));
	const body = sectionsOf(inner, ui);
	const badge = badgeOf(slice(rows[i], l + 1, r).filter((cell) => cell.c !== "─"));
	if (badge.length && body.length) {
		const head = trimEnd(inner[0]);
		body[0] = ui.h(ui.Box, {
			flexDirection: "row",
			justifyContent: "space-between"
		}, lineOf(head, ui), lineOf(badge, ui));
	}
	return {
		element: ui.h(ui.Box, {
			flexDirection: "column",
			borderStyle: ROUND,
			borderColor: inkOf(first.pen)
		}, ...body),
		next: k + 1
	};
}
const rowOf = (drawnLine) => {
	const { line, figures } = liftFigures(drawnLine);
	return [...cellsOf(line), ...figures.map(({ col, figure }) => ({
		c: "",
		col,
		w: 0,
		pen: NO_PEN,
		figure
	}))];
};
function looseOf(rows, ui) {
	const out = [];
	let loose = [];
	for (let i = 0; i < rows.length;) {
		const block = bandAt(rows, i, ui) ?? frameAt(rows, i, ui);
		if (block === null) {
			loose.push(rows[i++]);
			continue;
		}
		out.push(...sectionsOf(loose, ui), block.element);
		loose = [];
		i = block.next;
	}
	return [...out, ...sectionsOf(loose, ui)];
}
/** What a marked row holds: its left column, the gutter between, its right column. */
const COLUMN_PARTS = 3;
function columnsOf(lines, ui) {
	const parts = lines.map((line) => line.split(COLUMN_MARK));
	if (parts.some((row) => row.length !== COLUMN_PARTS)) return looseOf(lines.map((line) => rowOf(line.replaceAll(COLUMN_MARK, ""))), ui);
	const right = parts.map((row) => row[2]);
	while (right.length && !rowOf(right[right.length - 1]).some(shown)) right.pop();
	const gutter = [rowOf(parts[0][1])];
	const [at] = strokesOf(gutter[0]);
	const end = gutter[0].reduce((w, cell) => Math.max(w, cell.col + cell.w), 0);
	const column = (side) => ui.h(ui.Box, {
		flexDirection: "column",
		alignItems: "flex-start"
	}, ...blocksOf(side, ui));
	const between = ui.h(ui.Box, {
		flexDirection: "row",
		alignItems: "stretch"
	}, columnOf([slice(gutter[0], 0, at)], ui), barOf(gutter, at, ui), columnOf([slice(gutter[0], at + 1, end)], ui));
	return [ui.h(ui.Box, {
		flexDirection: "row",
		alignItems: "stretch"
	}, column(parts.map((row) => row[0])), between, column(right))];
}
function blocksOf(lines, ui) {
	const out = [];
	for (let i = 0; i < lines.length;) {
		const parted = lines[i].includes(COLUMN_MARK);
		let j = i + 1;
		while (j < lines.length && lines[j].includes(COLUMN_MARK) === parted) j++;
		const run = lines.slice(i, j);
		out.push(...parted ? columnsOf(run, ui) : looseOf(run.map(rowOf), ui));
		i = j;
	}
	return out;
}
/** One zone's render as one element, closed by a blank line as a paragraph break would close it. */
function zoneOf(drawn, ui) {
	const lines = drawn.replace(TRAILING_LINES, "").split("\n");
	const close = lineOf([], ui);
	if (ui.glyphs === true) return ui.h(ui.Box, { flexDirection: "column" }, ...sectionsOf(lines.map(rowOf), ui), close);
	return ui.h(ui.Box, {
		flexDirection: "column",
		alignItems: "flex-start"
	}, ...blocksOf(lines, ui), close);
}
//#endregion
//#region src/native/hook.ts
const TERMINAL = "terminal";
/** Every hook, whatever it was raised for. */
const ANY = {};
const BYTES = "bytes";
/** The file a host ships beside its hooks module, built from `./native/measure.ts`. */
const MEASURE_MODULE = "./cc-views-measure.js";
const MEASURE_KEY = "cc-views-width";
/** A viewport no surface measured. */
const COLUMNS = 80;
/** Until a reply is measured: a row of 98 Desktop cells holds 81 of the reply's text at its medium size (2026-11-04). */
const MONO_PER_CELL = .82;
/** Until a reply is measured, what lies around its zones: the message's indent, a native frame's borders. */
const CHROME = 4;
const IMAGE_KEY = "cc-views-image";
/** Long enough for the Image to be mounted, which a swap of it needs. */
const PROBE_DELAY_MS = 500;
/** A swap refused because the terminal draws the Image's alt, in the engine's words: it gives no code for it. */
const DRAWS_ALT = /\balt\b/i;
/** A split with one capture alternates the message's text and a zone's index. */
const ALTERNATION = 2;
const projectThenPlugin = ({ project, plugin }) => [project, plugin].map((root) => join(root, VIEWS_DIR));
function nativeViews(on, { views, tags, host }) {
	if (tags !== void 0) extendTags(tags);
	const part = host && {
		inject: (...zone) => host.inject?.(...zone),
		strict: host.strict
	};
	const seen = /* @__PURE__ */ new Set();
	const streaming = /* @__PURE__ */ new Set();
	let turning = false;
	let ready;
	const measured = /* @__PURE__ */ new Map();
	let pictures;
	let probing = false;
	on("turn.start", ANY, async ($, e, next) => {
		if (e.agentId === void 0) {
			turning = true;
			await $.env.set("CC_VIEWS_MOD", await $.session.id());
		}
		return next(e);
	});
	on("turn.complete", ANY, ($, e, next) => {
		if (e.agentId === void 0) {
			turning = false;
			streaming.clear();
			$.ui.invalidate("ui.render");
		}
		return next(e);
	});
	on("turn.step", ANY, async function* ($, e, next) {
		try {
			return yield* next(e);
		} finally {
			if (e.agentId === void 0 && streaming.size > 0) {
				streaming.clear();
				$.ui.invalidate("ui.render");
			}
		}
	});
	on("ui.message", { element: MEASURE_KEY }, ($, e, next) => {
		const cells = e.data;
		if (typeof cells === "number" && Number.isInteger(cells) && cells > 0 && measured.get(e.surface) !== cells) {
			measured.set(e.surface, cells);
			$.ui.invalidate("ui.render");
		}
		return next(e);
	});
	on("ui.render", { component: "AssistantMessage" }, async ($, e, next) => {
		const terminal = e.surface === TERMINAL;
		const source = e.props.text.replaceAll(ZONE_MARK, "");
		if (!seen.has(e.requestId)) {
			seen.add(e.requestId);
			if (turning) streaming.add(e.requestId);
		}
		const final = !streaming.has(e.requestId);
		if (!engaged(source)) return next(e);
		try {
			const fs = {
				list: (dir) => $.fs.list(dir),
				read: (file) => $.fs.read(file),
				bytes: async (file) => (await $.fs.read(file, { as: BYTES })).base64
			};
			ready ??= (async () => {
				const path = Array.isArray(views) ? views : (views ?? projectThenPlugin)({
					project: await $.session.root(),
					plugin: $.plugin.root
				});
				install(await sandboxPlatform(fs, path));
				return path;
			})();
			const viewsPath = await ready;
			const zones = [];
			const columns = e.viewport?.columns ?? COLUMNS;
			const width = measured.get(e.surface) ?? Math.floor(terminal ? columns : columns * MONO_PER_CELL) - CHROME;
			const lay = (drawn, written) => zoneToken(zones.push({
				drawn,
				written
			}) - 1);
			const elements = $.ui.resolve(e);
			const images = terminal && elements.Image !== void 0 && pictures !== false;
			const out = transform(source, part, final, void 0, {
				viewsPath,
				width,
				lay,
				picture: !terminal,
				images
			});
			const mounted = [];
			const imageKey = (png) => {
				const key = `${IMAGE_KEY}-${mounted.length}`;
				mounted.push({
					key,
					png
				});
				return key;
			};
			const ui = {
				h,
				...elements,
				glyphs: terminal,
				imageKey
			};
			const once = !terminal && elements.Markdown !== void 0;
			const pieces = [];
			let prose = "";
			let native = false;
			let parted = false;
			const flush = () => {
				if (prose.trim() !== "") pieces.push({
					prose,
					native
				});
				parted ||= native;
				prose = "";
				native = false;
			};
			out.split(ZONE_SPLIT).forEach((part, i) => {
				if (i % ALTERNATION === 0) return void (prose += part);
				const { drawn, written } = zones[Number(part)];
				if (written !== void 0 && !(once && parted)) {
					prose += written;
					native = true;
					return;
				}
				flush();
				pieces.push({ zone: drawn });
			});
			flush();
			const proses = pieces.filter((piece) => "prose" in piece);
			const fenced = (piece) => "prose" in piece && piece.prose.includes("```mermaid");
			const undrawn = (piece) => "prose" in piece && engaged(piece.prose);
			const own = proses.find((piece) => piece.native) ?? proses.find(fenced) ?? proses.find(undrawn) ?? proses[0];
			const parts = await Promise.all(pieces.map((piece) => {
				if ("zone" in piece) return zoneOf(piece.zone, ui);
				if (once && piece !== own) return h(elements.Markdown, { text: piece.prose.trim() });
				return next({
					...e,
					props: {
						...e.props,
						text: piece.prose
					}
				});
			}));
			const [first] = mounted;
			if (first !== void 0 && pictures === void 0 && !probing) {
				probing = true;
				const { requestId } = e;
				$.clock.after(PROBE_DELAY_MS, async () => {
					const { deny } = await $.ui.blit({
						requestId,
						key: first.key,
						source: { png: first.png }
					});
					probing = false;
					if (deny === void 0) pictures = true;
					else if (DRAWS_ALT.test(deny)) {
						pictures = false;
						$.ui.invalidate("ui.render");
					}
				});
			}
			if (ui.Client !== void 0) {
				const client = h(ui.Client, {
					key: MEASURE_KEY,
					module: "./cc-views-measure.js",
					width: "100%",
					height: 0
				});
				parts.push(h(ui.Box, {
					position: "absolute",
					width: "100%",
					height: 0
				}, client));
			}
			return h(ui.Box, {
				flexDirection: "column",
				gap: 1
			}, ...parts.filter((part) => part !== void 0));
		} catch {
			return next(e);
		}
	});
}
//#endregion
export { MEASURE_MODULE, nativeViews, stringify };
