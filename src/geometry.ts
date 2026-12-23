/**
 * Pure geometry shared by the page reading. No Supernote APIs here, so it can be unit-tested.
 * Coordinates are page pixels: origin top-left, x to the right, y down.
 */

export type Point = {x: number; y: number};
export type Size = {width: number; height: number};
export type Segment = {a: Point; b: Point};
export type Rect = {left: number; top: number; right: number; bottom: number};

/** The page as a rectangle from (0, 0) to its width and height. */
export function pageRect(page: Size): Rect {
  return {left: 0, top: 0, right: page.width, bottom: page.height};
}

function toRect(area: Size | Rect): Rect {
  return 'left' in area ? area : pageRect(area);
}

/**
 * Clips the segment p0-p1 to a rectangle (Liang-Barsky). A Size means the page: (0, 0) to its width and height.
 * Returns null when no part of the segment lies inside the rectangle.
 */
export function clipToPage(p0: Point, p1: Point, area: Size | Rect): Segment | null {
  const r0 = toRect(area);
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  let t0 = 0;
  let t1 = 1;
  const edges: Array<[number, number]> = [
    [-dx, p0.x - r0.left],
    [dx, r0.right - p0.x],
    [-dy, p0.y - r0.top],
    [dy, r0.bottom - p0.y],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) {
        return null;
      }
      continue;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) {
        return null;
      }
      if (r > t0) {
        t0 = r;
      }
    } else {
      if (r < t0) {
        return null;
      }
      if (r < t1) {
        t1 = r;
      }
    }
  }
  return {
    a: {x: p0.x + t0 * dx, y: p0.y + t0 * dy},
    b: {x: p0.x + t1 * dx, y: p0.y + t1 * dy},
  };
}

/**
 * The size a picture of the page takes when it is fitted inside a box and keeps its shape: the largest such size that
 * does not go over the box. A box or page with no size gives zero.
 */
export function fitSize(page: Size, box: Size): Size {
  if (!(page.width > 0 && page.height > 0 && box.width > 0 && box.height > 0)) {
    return {width: 0, height: 0};
  }
  const s = Math.min(box.width / page.width, box.height / page.height);
  return {width: page.width * s, height: page.height * s};
}

/**
 * A point on the shown picture (origin top left, `view` in the same units as `shown`) as the page point it shows, for a
 * page of size `page`. A picture with no size maps the point to itself.
 */
export function viewToPage(view: Point, shown: Size, page: Size): Point {
  if (!(shown.width > 0 && shown.height > 0)) {
    return {x: view.x, y: view.y};
  }
  return {x: (view.x * page.width) / shown.width, y: (view.y * page.height) / shown.height};
}

/**
 * The height of the bar "▼ More below" at the foot of a list, in pixels. A list keeps empty room of this height under its
 * last row, so at the end of the list no row lies in the bar's place.
 */
export const MORE_BELOW_HEIGHT = 40;

/**
 * True while part of a row lies below a list's window by more than `tolerance` pixels: the "More below" bar shows then.
 * `contentHeight` is the whole list with the empty room under its last row (`room`), which does not count as a row.
 * False when the rows fit, and false before the heights are known (zero).
 */
export function showsMoreBelow(
  contentHeight: number,
  windowHeight: number,
  scrollY: number,
  room: number = MORE_BELOW_HEIGHT,
  tolerance: number = 4,
): boolean {
  if (contentHeight <= 0 || windowHeight <= 0) {
    return false;
  }
  return contentHeight - room - (Math.max(0, scrollY) + windowHeight) > tolerance;
}
