import { Injectable } from '@angular/core';

export type CapStyle = 'butt' | 'round' | 'square';

export type JoinStyle = 'bevel' | 'radius' | 'butt';

export interface CapOptions {
  cap: true;
  style: CapStyle;
}

export interface JoinOptions {
  cap: true;
  style: JoinStyle;
}

export interface MiterOptions {
  cap: false;
  angle: number;
}

export type EndOptions = CapOptions | MiterOptions;

export interface SegmentOptions {
  thickness: number;
  start: EndOptions;
  end: EndOptions;
}

export type AbsPathSegment =
  | {
      type: 'L';
      x0: number;
      y0: number;
      x1: number;
      y1: number;
      startT: number;
      endT: number;
      options: SegmentOptions;
    }
  | {
      type: 'C';
      x0: number;
      y0: number;
      c1x: number;
      c1y: number;
      c2x: number;
      c2y: number;
      x1: number;
      y1: number;
      startT: number;
      endT: number;
      options: SegmentOptions;
    }
  | {
      type: 'Q';
      x0: number;
      y0: number;
      cx: number;
      cy: number;
      x1: number;
      y1: number;
      startT: number;
      endT: number;
      options: SegmentOptions;
    }
  | {
      type: 'A';
      x0: number;
      y0: number;
      rx: number;
      ry: number;
      rot: number;
      large: number;
      sweep: number;
      x1: number;
      y1: number;
      startT: number;
      endT: number;
      options: SegmentOptions;
    }
  | {
      type: 'Z';
      x0: number;
      y0: number;
      x1: number;
      y1: number;
      startT: number;
      endT: number;
      options: SegmentOptions;
    };

export interface GradientStop {
  offset: number;
  color: [number, number, number, number];
}

@Injectable({
  providedIn: 'root',
})
export class SVGService {
  constructor() {}

  /*********************************************************************************************************/
  /*********************************************************************************************************/
  /*                                               POINTS                                                  */
  /*********************************************************************************************************/
  /*********************************************************************************************************/
  public toPoints(d: string): Array<[number, number]> {
    const points: Array<[number, number]> = [];
    let cx = 0,
      cy = 0;
    let sx = 0,
      sy = 0;
    let qx = 0,
      qy = 0;
    let bx = 0,
      by = 0;

    const re = /([MmZzLlHhVvCcSsQqTtAa])([^MmZzLlHhVvCcSsQqTtAa]*)/g;
    let match: RegExpExecArray | null;

    while ((match = re.exec(d)) !== null) {
      const cmd = match[1];
      const args = match[2]
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);
      let i = 0;

      const next = () => args[i++];

      switch (cmd) {
        case 'M':
          cx = next();
          cy = next();
          sx = cx;
          sy = cy;
          points.push([cx, cy]);
          while (i < args.length) {
            cx = next();
            cy = next();
            points.push([cx, cy]);
          }
          break;

        case 'm':
          cx += next();
          cy += next();
          sx = cx;
          sy = cy;
          points.push([cx, cy]);
          while (i < args.length) {
            cx += next();
            cy += next();
            points.push([cx, cy]);
          }
          break;

        case 'L':
          while (i < args.length) {
            cx = next();
            cy = next();
            points.push([cx, cy]);
          }
          break;

        case 'l':
          while (i < args.length) {
            cx += next();
            cy += next();
            points.push([cx, cy]);
          }
          break;

        case 'H':
          while (i < args.length) {
            cx = next();
            points.push([cx, cy]);
          }
          break;

        case 'h':
          while (i < args.length) {
            cx += next();
            points.push([cx, cy]);
          }
          break;

        case 'V':
          while (i < args.length) {
            cy = next();
            points.push([cx, cy]);
          }
          break;

        case 'v':
          while (i < args.length) {
            cy += next();
            points.push([cx, cy]);
          }
          break;

        case 'C':
          while (i < args.length) {
            const c1x = next(),
              c1y = next();
            const c2x = next(),
              c2y = next();
            const ex = next(),
              ey = next();
            this.sampleCubic(cx, cy, c1x, c1y, c2x, c2y, ex, ey, points);
            bx = c2x;
            by = c2y;
            cx = ex;
            cy = ey;
          }
          break;

        case 'c':
          while (i < args.length) {
            const c1x = cx + next(),
              c1y = cy + next();
            const c2x = cx + next(),
              c2y = cy + next();
            const ex = cx + next(),
              ey = cy + next();
            this.sampleCubic(cx, cy, c1x, c1y, c2x, c2y, ex, ey, points);
            bx = c2x;
            by = c2y;
            cx = ex;
            cy = ey;
          }
          break;

        case 'S':
          while (i < args.length) {
            const c1x = 2 * cx - bx,
              c1y = 2 * cy - by;
            const c2x = next(),
              c2y = next();
            const ex = next(),
              ey = next();
            this.sampleCubic(cx, cy, c1x, c1y, c2x, c2y, ex, ey, points);
            bx = c2x;
            by = c2y;
            cx = ex;
            cy = ey;
          }
          break;

        case 's':
          while (i < args.length) {
            const c1x = 2 * cx - bx,
              c1y = 2 * cy - by;
            const c2x = cx + next(),
              c2y = cy + next();
            const ex = cx + next(),
              ey = cy + next();
            this.sampleCubic(cx, cy, c1x, c1y, c2x, c2y, ex, ey, points);
            bx = c2x;
            by = c2y;
            cx = ex;
            cy = ey;
          }
          break;

        case 'Q':
          while (i < args.length) {
            const c1x = next(),
              c1y = next();
            const ex = next(),
              ey = next();
            this.sampleQuadratic(cx, cy, c1x, c1y, ex, ey, points);
            qx = c1x;
            qy = c1y;
            cx = ex;
            cy = ey;
          }
          break;

        case 'q':
          while (i < args.length) {
            const c1x = cx + next(),
              c1y = cy + next();
            const ex = cx + next(),
              ey = cy + next();
            this.sampleQuadratic(cx, cy, c1x, c1y, ex, ey, points);
            qx = c1x;
            qy = c1y;
            cx = ex;
            cy = ey;
          }
          break;

        case 'T':
          while (i < args.length) {
            const c1x = 2 * cx - qx,
              c1y = 2 * cy - qy;
            const ex = next(),
              ey = next();
            this.sampleQuadratic(cx, cy, c1x, c1y, ex, ey, points);
            qx = c1x;
            qy = c1y;
            cx = ex;
            cy = ey;
          }
          break;

        case 't':
          while (i < args.length) {
            const c1x = 2 * cx - qx,
              c1y = 2 * cy - qy;
            const ex = cx + next(),
              ey = cy + next();
            this.sampleQuadratic(cx, cy, c1x, c1y, ex, ey, points);
            qx = c1x;
            qy = c1y;
            cx = ex;
            cy = ey;
          }
          break;

        case 'A':
          while (i < args.length) {
            const rx = next(),
              ry = next(),
              rot = next();
            const large = next(),
              sweep = next();
            const ex = next(),
              ey = next();
            this.sampleArc(cx, cy, rx, ry, rot, large, sweep, ex, ey, points);
            cx = ex;
            cy = ey;
          }
          break;

        case 'a':
          while (i < args.length) {
            const rx = next(),
              ry = next(),
              rot = next();
            const large = next(),
              sweep = next();
            const ex = cx + next(),
              ey = cy + next();
            this.sampleArc(cx, cy, rx, ry, rot, large, sweep, ex, ey, points);
            cx = ex;
            cy = ey;
          }
          break;

        case 'Z':
        case 'z':
          points.push([sx, sy]);
          cx = sx;
          cy = sy;
          break;
      }

      if (!'CcSs'.includes(cmd)) {
        bx = cx;
        by = cy;
      }
      if (!'QqTt'.includes(cmd)) {
        qx = cx;
        qy = cy;
      }
    }

    return points;
  }

  public sampleCubic(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, out: Array<[number, number]>, steps = 16) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt ** 3 * x0 + 3 * mt ** 2 * t * x1 + 3 * mt * t ** 2 * x2 + t ** 3 * x3;
      const y = mt ** 3 * y0 + 3 * mt ** 2 * t * y1 + 3 * mt * t ** 2 * y2 + t ** 3 * y3;
      out.push([x, y]);
    }
  }

  public sampleQuadratic(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, out: Array<[number, number]>, steps = 16) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt ** 2 * x0 + 2 * mt * t * x1 + t ** 2 * x2;
      const y = mt ** 2 * y0 + 2 * mt * t * y1 + t ** 2 * y2;
      out.push([x, y]);
    }
  }

  public sampleArc(
    x0: number,
    y0: number,
    rx: number,
    ry: number,
    xRot: number,
    largeArc: number,
    sweep: number,
    x1: number,
    y1: number,
    out: Array<[number, number]>,
    steps = 16,
  ) {
    const phi = (xRot * Math.PI) / 180;
    const cosPhi = Math.cos(phi),
      sinPhi = Math.sin(phi);

    const dx = (x0 - x1) / 2,
      dy = (y0 - y1) / 2;
    const x1p = cosPhi * dx + sinPhi * dy;
    const y1p = -sinPhi * dx + cosPhi * dy;

    const x1p2 = x1p * x1p,
      y1p2 = y1p * y1p;
    let rx2 = rx * rx,
      ry2 = ry * ry;

    const lambda = x1p2 / rx2 + y1p2 / ry2;
    if (lambda > 1) {
      const s = Math.sqrt(lambda);
      rx *= s;
      ry *= s;
      rx2 = rx * rx;
      ry2 = ry * ry;
    }

    const sign = largeArc !== sweep ? 1 : -1;
    const sq = Math.max(0, (rx2 * ry2 - rx2 * y1p2 - ry2 * x1p2) / (rx2 * y1p2 + ry2 * x1p2));
    const coef = sign * Math.sqrt(sq);

    const cxp = (coef * rx * y1p) / ry;
    const cyp = (-coef * ry * x1p) / rx;

    const cx = cosPhi * cxp - sinPhi * cyp + (x0 + x1) / 2;
    const cy = sinPhi * cxp + cosPhi * cyp + (y0 + y1) / 2;

    const ux = (x1p - cxp) / rx,
      uy = (y1p - cyp) / ry;
    const vx = (-x1p - cxp) / rx,
      vy = (-y1p - cyp) / ry;

    let startAngle = Math.atan2(uy, ux);
    let dAngle = Math.atan2(vy, vx) - startAngle;

    if (!sweep && dAngle > 0) dAngle -= 2 * Math.PI;
    if (sweep && dAngle < 0) dAngle += 2 * Math.PI;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const angle = startAngle + dAngle * t;
      const x = cosPhi * rx * Math.cos(angle) - sinPhi * ry * Math.sin(angle) + cx;
      const y = sinPhi * rx * Math.cos(angle) + cosPhi * ry * Math.sin(angle) + cy;
      out.push([x, y]);
    }
  }

  public segmentPoints(seg: AbsPathSegment): Array<[number, number]> {
    const pts: Array<[number, number]> = [];
    switch (seg.type) {
      case 'L':
      case 'Z':
        pts.push([seg.x0, seg.y0], [seg.x1, seg.y1]);
        break;
      case 'C':
        pts.push([seg.x0, seg.y0]);
        this.sampleCubic(seg.x0, seg.y0, seg.c1x, seg.c1y, seg.c2x, seg.c2y, seg.x1, seg.y1, pts);
        break;
      case 'Q':
        pts.push([seg.x0, seg.y0]);
        this.sampleQuadratic(seg.x0, seg.y0, seg.cx, seg.cy, seg.x1, seg.y1, pts);
        break;
      case 'A':
        pts.push([seg.x0, seg.y0]);
        this.sampleArc(seg.x0, seg.y0, seg.rx, seg.ry, seg.rot, seg.large, seg.sweep, seg.x1, seg.y1, pts);
        break;
    }
    return pts;
  }

  /*********************************************************************************************************/
  /*********************************************************************************************************/
  /*                                              SEGMENTS                                                 */
  /*********************************************************************************************************/
  /*********************************************************************************************************/
  toSegments(d: string): AbsPathSegment[] {
    const segments: AbsPathSegment[] = [];
    let cx = 0,
      cy = 0;
    let sx = 0,
      sy = 0;
    let qx = 0,
      qy = 0;
    let bx = 0,
      by = 0;

    const defaultOptions = (): SegmentOptions => ({
      thickness: 1,
      start: { cap: true, style: 'butt' },
      end: { cap: true, style: 'butt' },
    });

    const re = /([MmZzLlHhVvCcSsQqTtAa])([^MmZzLlHhVvCcSsQqTtAa]*)/g;
    let match: RegExpExecArray | null;

    while ((match = re.exec(d)) !== null) {
      const cmd = match[1];
      const args = match[2]
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);
      let i = 0;
      const next = () => args[i++];

      switch (cmd) {
        case 'M':
        case 'm': {
          const abs = cmd === 'M';
          cx = abs ? next() : cx + next();
          cy = abs ? next() : cy + next();
          sx = cx;
          sy = cy;
          while (i < args.length) {
            const x1 = abs ? next() : cx + next();
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'L',
              x0: cx,
              y0: cy,
              x1,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            cx = x1;
            cy = y1;
          }
          break;
        }
        case 'L':
        case 'l': {
          const abs = cmd === 'L';
          while (i < args.length) {
            const x1 = abs ? next() : cx + next();
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'L',
              x0: cx,
              y0: cy,
              x1,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            cx = x1;
            cy = y1;
          }
          break;
        }
        case 'H':
        case 'h': {
          const abs = cmd === 'H';
          while (i < args.length) {
            const x1 = abs ? next() : cx + next();
            segments.push({
              type: 'L',
              x0: cx,
              y0: cy,
              x1,
              y1: cy,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            cx = x1;
          }
          break;
        }
        case 'V':
        case 'v': {
          const abs = cmd === 'V';
          while (i < args.length) {
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'L',
              x0: cx,
              y0: cy,
              x1: cx,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            cy = y1;
          }
          break;
        }
        case 'C':
        case 'c': {
          const abs = cmd === 'C';
          while (i < args.length) {
            const c1x = abs ? next() : cx + next();
            const c1y = abs ? next() : cy + next();
            const c2x = abs ? next() : cx + next();
            const c2y = abs ? next() : cy + next();
            const x1 = abs ? next() : cx + next();
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'C',
              x0: cx,
              y0: cy,
              c1x,
              c1y,
              c2x,
              c2y,
              x1,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            bx = c2x;
            by = c2y;
            cx = x1;
            cy = y1;
          }
          break;
        }
        case 'S':
        case 's': {
          const abs = cmd === 'S';
          while (i < args.length) {
            const c1x = 2 * cx - bx;
            const c1y = 2 * cy - by;
            const c2x = abs ? next() : cx + next();
            const c2y = abs ? next() : cy + next();
            const x1 = abs ? next() : cx + next();
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'C',
              x0: cx,
              y0: cy,
              c1x,
              c1y,
              c2x,
              c2y,
              x1,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            bx = c2x;
            by = c2y;
            cx = x1;
            cy = y1;
          }
          break;
        }
        case 'Q':
        case 'q': {
          const abs = cmd === 'Q';
          while (i < args.length) {
            const qcx = abs ? next() : cx + next();
            const qcy = abs ? next() : cy + next();
            const x1 = abs ? next() : cx + next();
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'Q',
              x0: cx,
              y0: cy,
              cx: qcx,
              cy: qcy,
              x1,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            qx = qcx;
            qy = qcy;
            cx = x1;
            cy = y1;
          }
          break;
        }
        case 'T':
        case 't': {
          const abs = cmd === 'T';
          while (i < args.length) {
            const qcx = 2 * cx - qx;
            const qcy = 2 * cy - qy;
            const x1 = abs ? next() : cx + next();
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'Q',
              x0: cx,
              y0: cy,
              cx: qcx,
              cy: qcy,
              x1,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            qx = qcx;
            qy = qcy;
            cx = x1;
            cy = y1;
          }
          break;
        }
        case 'A':
        case 'a': {
          const abs = cmd === 'A';
          while (i < args.length) {
            const rx = next();
            const ry = next();
            const rot = next();
            const large = next();
            const sweep = next();
            const x1 = abs ? next() : cx + next();
            const y1 = abs ? next() : cy + next();
            segments.push({
              type: 'A',
              x0: cx,
              y0: cy,
              rx,
              ry,
              rot,
              large,
              sweep,
              x1,
              y1,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
            cx = x1;
            cy = y1;
          }
          break;
        }
        case 'Z':
        case 'z': {
          if (cx !== sx || cy !== sy) {
            segments.push({
              type: 'Z',
              x0: cx,
              y0: cy,
              x1: sx,
              y1: sy,
              startT: 0,
              endT: 0,
              options: defaultOptions(),
            });
          }
          cx = sx;
          cy = sy;
          break;
        }
      }

      if (!'CcSs'.includes(cmd)) {
        bx = cx;
        by = cy;
      }
      if (!'QqTt'.includes(cmd)) {
        qx = cx;
        qy = cy;
      }
    }

    const lengths = segments.map((s) => this.segmentArcLength(s));
    const total = lengths.reduce((a, b) => a + b, 0);
    let t = 0;
    for (let i = 0; i < segments.length; i++) {
      segments[i].startT = t;
      t += lengths[i] / total;
      segments[i].endT = t;
    }

    const closed = segments.length > 0 && segments[segments.length - 1].type === 'Z';

    for (let i = 0; i < segments.length - 1; i++) {
      const angle = this.miterAngle(this.segEndTangent(segments[i]), this.segStartTangent(segments[i + 1]));
      segments[i].options.end = { cap: false, angle: angle };
      segments[i + 1].options.start = { cap: false, angle: -angle };
    }

    if (closed) {
      const angle = this.miterAngle(this.segEndTangent(segments[segments.length - 1]), this.segStartTangent(segments[0]));
      segments[segments.length - 1].options.end = { cap: false, angle: angle };
      segments[0].options.start = { cap: false, angle: -angle };
    }

    return segments;
  }

  public segmentArcLength(seg: AbsPathSegment): number {
    const pts = this.segmentPoints(seg);
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return len;
  }

  public segStartTangent(seg: AbsPathSegment): [number, number] {
    switch (seg.type) {
      case 'L':
      case 'Z':
        return [seg.x1 - seg.x0, seg.y1 - seg.y0];
      case 'C':
        return [seg.c1x - seg.x0, seg.c1y - seg.y0];
      case 'Q':
        return [seg.cx - seg.x0, seg.cy - seg.y0];
      case 'A': {
        const pts = this.segmentPoints(seg);
        return [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]];
      }
    }
  }

  public segEndTangent(seg: AbsPathSegment): [number, number] {
    switch (seg.type) {
      case 'L':
      case 'Z':
        return [seg.x1 - seg.x0, seg.y1 - seg.y0];
      case 'C':
        return [seg.x1 - seg.c2x, seg.y1 - seg.c2y];
      case 'Q':
        return [seg.x1 - seg.cx, seg.y1 - seg.cy];
      case 'A': {
        const pts = this.segmentPoints(seg);
        const n = pts.length;
        return [pts[n - 1][0] - pts[n - 2][0], pts[n - 1][1] - pts[n - 2][1]];
      }
    }
  }

  public miterAngle(a: [number, number], b: [number, number]): number {
    let diff = Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]);
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    return diff;
  }

  /*********************************************************************************************************/
  /*********************************************************************************************************/
  /*                                              TESELATE                                                 */
  /*********************************************************************************************************/
  /*********************************************************************************************************/
  tessellatePath(segments: AbsPathSegment[]): number[] {
    const verts: number[] = [];

    const closed = segments.length > 0 && segments[segments.length - 1].type === 'Z';

    for (let i = 0; i < segments.length; i++) {
      verts.push(...this.tessellateSegment(segments[i]));
      if (i < segments.length - 1) {
        let stuff = this.tessellateMiterJoin(segments[i], segments[i + 1]);
        console.log(stuff);
        verts.push(...stuff);
      }
    }

    if (closed) {
      verts.push(...this.tessellateMiterJoin(segments[segments.length - 1], segments[0]));
    }

    return verts;
  }

  tessellateMiterJoin(segA: AbsPathSegment, segB: AbsPathSegment): number[] {
    const verts: number[] = [];
    const half = segA.options.thickness / 2;
    const t = segA.endT;

    const ptsA = this.segmentPoints(segA);
    const ptsB = this.segmentPoints(segB);

    const nA = ptsA.length;
    const nB = ptsB.length;

    // --- MATCH SEGMENT SETBACK LOGIC ---
    const tEndA = this.tangentOf(ptsA[nA - 2], ptsA[nA - 1]);
    const tStartB = this.tangentOf(ptsB[0], ptsB[1]);

    const endSetbackA = !segA.options.end.cap ? half * Math.tan(Math.abs((segA.options.end as MiterOptions).angle) / 2) : 0;

    const startSetbackB = !segB.options.start.cap ? half * Math.tan(Math.abs((segB.options.start as MiterOptions).angle) / 2) : 0;

    const A_end: [number, number] = [ptsA[nA - 1][0] - tEndA[0] * endSetbackA, ptsA[nA - 1][1] - tEndA[1] * endSetbackA];

    const B_start: [number, number] = [ptsB[0][0] + tStartB[0] * startSetbackB, ptsB[0][1] + tStartB[1] * startSetbackB];

    // --- PERPS AT THOSE REAL ENDPOINTS ---
    const perpA = this.perp(ptsA[nA - 2], ptsA[nA - 1]);
    const perpB = this.perp(ptsB[0], ptsB[1]);

    const outerA: [number, number] = [A_end[0] + perpA[0] * half, A_end[1] + perpA[1] * half];
    const innerA: [number, number] = [A_end[0] - perpA[0] * half, A_end[1] - perpA[1] * half];

    const outerB: [number, number] = [B_start[0] + perpB[0] * half, B_start[1] + perpB[1] * half];
    const innerB: [number, number] = [B_start[0] - perpB[0] * half, B_start[1] - perpB[1] * half];

    // --- OFFSET-EDGE TANGENTS FOR TRUE MITER ---
    const A_prev_outer: [number, number] = [ptsA[nA - 2][0] + perpA[0] * half, ptsA[nA - 2][1] + perpA[1] * half];
    const B_next_outer: [number, number] = [ptsB[1][0] + perpB[0] * half, ptsB[1][1] + perpB[1] * half];

    const tA = this.tangentOf(ptsA[nA - 2], ptsA[nA - 1]);
    const tB = this.tangentOf(ptsB[0], ptsB[1]);

    const outerMiter = this.lineIntersect(outerA, tA, outerB, tB) ?? outerA;
    const innerMiter = this.lineIntersect(innerA, tA, innerB, tB) ?? innerA;

    console.log(innerA, innerB, outerA, outerB, innerMiter, outerMiter);

    function same(a: any, b: any) {
      return a[0] === b[0] && a[1] === b[1];
    }

    const outerCollapsed = same(outerA, outerB) && same(outerA, outerMiter);

    if (outerCollapsed) {
      // use INNER geometry to form the join
      verts.push(innerA[0], innerA[1], t, 1.0, 1.0);
      verts.push(innerB[0], innerB[1], t, 1.0, 1.0);
      verts.push(innerMiter[0], innerMiter[1], t, 1.0, 1.0);

      verts.push(innerA[0], innerA[1], t, 1.0, 1.0);
      verts.push(innerMiter[0], innerMiter[1], t, 1.0, 1.0);
      verts.push(innerB[0], innerB[1], t, 1.0, 1.0);
    } else {
      // use OUTER geometry to form the join
      verts.push(outerMiter[0], outerMiter[1], t, -1.0, 1.0);
      verts.push(outerA[0], outerA[1], t, -1.0, 1.0);
      verts.push(innerMiter[0], innerMiter[1], t, 1.0, 1.0);

      verts.push(outerMiter[0], outerMiter[1], t, -1.0, 1.0);
      verts.push(innerMiter[0], innerMiter[1], t, 1.0, 1.0);
      verts.push(outerB[0], outerB[1], t, -1.0, 1.0);
    }

    return verts;
  }

  private tangentOf(a: [number, number], b: [number, number]): [number, number] {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  }

  private lineIntersect(p1: [number, number], d1: [number, number], p2: [number, number], d2: [number, number]): [number, number] | null {
    // p1 + t*d1 = p2 + s*d2
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const cross = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(cross) < 1e-10) return null; // parallel
    const t = (dx * d2[1] - dy * d2[0]) / cross;
    return [p1[0] + t * d1[0], p1[1] + t * d1[1]];
  }

  tessellateSegment(seg: AbsPathSegment): number[] {
    const verts: number[] = [];
    const half = seg.options.thickness / 2;
    const pts = this.segmentPoints(seg);
    const n = pts.length;

    // arc lengths for t interpolation
    const arcLengths: number[] = [0];
    for (let i = 1; i < n; i++) {
      arcLengths.push(arcLengths[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const segLen = arcLengths[n - 1] || 1;
    const tOf = (i: number) => seg.startT + (arcLengths[i] / segLen) * (seg.endT - seg.startT);

    // tangent helpers
    const tangentOf = (a: [number, number], b: [number, number]): [number, number] => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      return [dx / len, dy / len];
    };

    // setback distances — how far to pull the body end back from the join point
    const startSetback = !seg.options.start.cap ? half * Math.tan(Math.abs((seg.options.start as MiterOptions).angle) / 2) : 0;

    const endSetback = !seg.options.end.cap ? half * Math.tan(Math.abs((seg.options.end as MiterOptions).angle) / 2) : 0;

    // setback start and end positions along tangent
    const tStart = tangentOf(pts[0], pts[1]);
    const tEnd = tangentOf(pts[n - 2], pts[n - 1]);

    const startPt: [number, number] = [pts[0][0] + tStart[0] * startSetback, pts[0][1] + tStart[1] * startSetback];

    const endPt: [number, number] = [pts[n - 1][0] - tEnd[0] * endSetback, pts[n - 1][1] - tEnd[1] * endSetback];

    // build working point list with setback applied at ends
    const wpts: Array<[number, number]> = [startPt, ...pts.slice(1, n - 1), endPt];

    // perps — straight perpendicular at all points, no miter rotation
    const perps: Array<[number, number]> = [];
    for (let i = 0; i < wpts.length; i++) {
      if (i === 0) {
        perps.push(this.perp(wpts[0], wpts[1]));
      } else if (i === wpts.length - 1) {
        perps.push(this.perp(wpts[i - 1], wpts[i]));
      } else {
        const p1 = this.perp(wpts[i - 1], wpts[i]);
        const p2 = this.perp(wpts[i], wpts[i + 1]);
        const mx = p1[0] + p2[0];
        const my = p1[1] + p2[1];
        const len = Math.hypot(mx, my) || 1;
        perps.push([mx / len, my / len]);
      }
    }

    for (let i = 0; i < wpts.length - 1; i++) {
      const [ax, ay] = wpts[i];
      const [bx, by] = wpts[i + 1];
      const [anx, any] = perps[i];
      const [bnx, bny] = perps[i + 1];
      const at = tOf(i);
      const bt = tOf(i + 1);

      // x y t side kind
      verts.push(ax + anx * half, ay + any * half, at, 1.0, 0.0);
      verts.push(ax - anx * half, ay - any * half, at, -1.0, 0.0);
      verts.push(bx + bnx * half, by + bny * half, bt, 1.0, 0.0);

      verts.push(ax - anx * half, ay - any * half, at, -1.0, 0.0);
      verts.push(bx - bnx * half, by - bny * half, bt, -1.0, 0.0);
      verts.push(bx + bnx * half, by + bny * half, bt, 1.0, 0.0);
    }

    return verts;
  }

  /*********************************************************************************************************/
  /*********************************************************************************************************/
  /*                                           TESELATE FILL                                               */
  /*********************************************************************************************************/
  /*********************************************************************************************************/
  tessellateFill(segments: AbsPathSegment[]): Array<[number, number]> {
    if (segments.length === 0) return [];
    if (segments[segments.length - 1].type !== 'Z') return [];

    const outline: Array<[number, number]> = [];
    for (const seg of segments) {
      const pts = this.segmentPoints(seg);
      for (let i = 0; i < pts.length - 1; i++) {
        outline.push(pts[i]);
      }
    }

    if (outline.length < 3) return [];

    const cx = outline.reduce((s, p) => s + p[0], 0) / outline.length;
    const cy = outline.reduce((s, p) => s + p[1], 0) / outline.length;

    const verts: Array<[number, number]> = [];
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i];
      const b = outline[(i + 1) % outline.length];
      verts.push([cx, cy]);
      verts.push([a[0], a[1]]);
      verts.push([b[0], b[1]]);
    }

    return verts;
  }

  public rotateMiter(n: [number, number], angle: number): [number, number] {
    const cos = Math.cos(angle / 2);
    const sin = Math.sin(angle / 2);
    return [n[0] * cos - n[1] * sin, n[0] * sin + n[1] * cos];
  }

  public perp(a: [number, number], b: [number, number]): [number, number] {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return [-dy / len, dx / len];
  }

  /*********************************************************************************************************/
  /*********************************************************************************************************/
  /*                                              GRADIENT                                                 */
  /*********************************************************************************************************/
  /*********************************************************************************************************/
  sampleGradient(t: number, stops: GradientStop[]): [number, number, number, number] {
    if (stops.length === 0) return [1, 1, 1, 1];
    if (t <= stops[0].offset) return [...stops[0].color];
    if (t >= stops[stops.length - 1].offset) return [...stops[stops.length - 1].color];

    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (t >= a.offset && t <= b.offset) {
        const f = (t - a.offset) / (b.offset - a.offset);
        return [
          a.color[0] + (b.color[0] - a.color[0]) * f,
          a.color[1] + (b.color[1] - a.color[1]) * f,
          a.color[2] + (b.color[2] - a.color[2]) * f,
          a.color[3] + (b.color[3] - a.color[3]) * f,
        ];
      }
    }
    return [...stops[stops.length - 1].color];
  }
}
