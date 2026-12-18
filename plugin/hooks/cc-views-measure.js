//#region src/native/measure.ts
/** Posts each width once, never the 0 of a region not laid out yet, and draws nothing. */
function measure(_props, surface) {
	const { columns, state } = surface;
	if (columns > 0 && columns !== state) {
		surface.setState(columns);
		surface.post(columns);
	}
	return h(surface.elements.Box, null);
}
//#endregion
export { measure as default };
