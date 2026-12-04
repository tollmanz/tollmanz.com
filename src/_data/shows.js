// Global data for the show archive prototypes. See lib/shows/data.js for the
// normalization and DATA.md in data/handoff for the field contract.
import { loadShowData } from "../../lib/shows/data.js";
import { buildMap } from "../../lib/shows/map.js";

const data = loadShowData();
const map = buildMap("data/handoff/us-states.geojson", data.venues);

export default { ...data, map };
