// A surface module: it runs in the surface, inside a reply, and posts the cells its region was laid out at. The
// reply's text follows the surface's text size, and the width the hook is handed does not.

/** The slice of a `Client`'s surface this module touches. */
export interface Surface {
  readonly columns: number;
  readonly state: number | undefined;
  setState(next: number): void;
  post(data: number): void;
  readonly elements: { Box: unknown };
}

declare const h: (type: unknown, props: null) => unknown;

/** Posts each width once, never the 0 of a region not laid out yet, and draws nothing. */
export default function measure(_props: unknown, surface: Surface): unknown {
  const { columns, state } = surface;
  if (columns > 0 && columns !== state) {
    surface.setState(columns);
    surface.post(columns);
  }
  return h(surface.elements.Box, null);
}
