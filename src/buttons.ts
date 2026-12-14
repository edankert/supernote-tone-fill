/** Button ids. Keep them stable: the device remembers buttons by id. */
export const BUTTON_TONE_FILL = 100;
/**
 * Id 101 belonged to "Repeat tone", a lasso item removed by TASK-0026. Never reuse it: a Supernote may still hold that
 * button from an earlier build, and index.js unregisters it when the code loads.
 */
export const REMOVED_BUTTON_ID = 101;
/** "Edge tone": puts tone in a band beside the lassoed lines, on the side the light leaves in shadow. */
export const BUTTON_EDGE_TONE = 102;
