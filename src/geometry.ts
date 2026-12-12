/** Shapes shared by the tone maths and the device layer. All coordinates are page pixels, x to the right, y down. */
export type Point = {x: number; y: number};
export type Size = {width: number; height: number};
export type Rect = {left: number; top: number; right: number; bottom: number};
export type Segment = {a: Point; b: Point};
