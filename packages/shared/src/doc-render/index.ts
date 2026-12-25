// The stored text of office documents: what turns the result of their reader into the text that is stored, searched,
// shown and cited, and the sizes and bounds of its passages.
export { renderOffice, STORED_TEXT_JSON_MAX, type CsvPayload, type RenderedOffice } from "./render.ts";
export { officePassageBounds, officePassageSizes } from "./places.ts";
