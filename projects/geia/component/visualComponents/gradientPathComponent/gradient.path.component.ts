import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  SimpleChanges,
} from '@angular/core';

export interface GradientStop {
  offset: number;
  color: [number, number, number, number];
}

@Component({
  selector: 'app-component-gradient-path',
  imports: [],
  templateUrl: './gradient.path.component.html',
  styleUrl: './gradient.path.component.scss',
})
export class GradientPathComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() path: string = '';

  @Input() stops: GradientStop[] = [
    { offset: 0.0, color: [0.18, 0.18, 0.18, 1.0] },
    { offset: 0.5, color: [0.85, 0.85, 0.85, 1.0] },
    { offset: 1.0, color: [0.18, 0.18, 0.18, 1.0] },
  ];

  @Input() thickness: number = 6;

  @Input() dpr: number = window.devicePixelRatio || 1;

  @ViewChild('glCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private vbo: WebGLBuffer | null = null;
  private resizeObserver!: ResizeObserver;

  // ── Shaders ────────────────────────────────────────────────────────────────

  private readonly VERT = `
    attribute vec2 a_position;
    attribute vec4 a_color;
    uniform vec2 u_resolution;
    varying vec4 v_color;

    void main() {
      vec2 clip = (a_position / u_resolution) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      v_color = a_color;
    }
  `;

  private readonly FRAG = `
    precision mediump float;
    varying vec4 v_color;

    void main() {
      gl_FragColor = v_color;
    }
  `;

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  ngAfterViewInit() {
    this.initGL();
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(this.canvasRef.nativeElement.parentElement!);
    this.render();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (this.gl) this.render();
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
    if (this.gl && this.vbo) this.gl.deleteBuffer(this.vbo);
    if (this.gl && this.program) this.gl.deleteProgram(this.program);
  }

  // ── GL Init ────────────────────────────────────────────────────────────────

  private initGL() {
    const canvas = this.canvasRef.nativeElement;
    this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!this.gl) { console.error('GradientPathComponent: WebGL not supported'); return; }

    const gl = this.gl;
    this.program = this.buildProgram(gl);
    this.vbo = gl.createBuffer();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  private buildProgram(gl: WebGLRenderingContext): WebGLProgram {
    const vs = this.compileShader(gl, gl.VERTEX_SHADER, this.VERT)!;
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, this.FRAG)!;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  private compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('GradientPathComponent shader error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  // ── Resize ─────────────────────────────────────────────────────────────────

  private onResize() {
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement!;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * this.dpr);
    canvas.height = Math.round(h * this.dpr);
    this.render();
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  private render() {
    if (!this.gl || !this.program || !this.path) return;

    const gl = this.gl;
    const canvas = this.canvasRef.nativeElement;
    const W = canvas.width;
    const H = canvas.height;

    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const points = this.samplePath(this.path, 512);
    if (points.length < 2) return;

    const thickness = this.thickness * this.dpr;
    const verts = this.tessellate(points, thickness);
    if (verts.length === 0) return;

    gl.useProgram(this.program);

    const uRes = gl.getUniformLocation(this.program, 'u_resolution');
    gl.uniform2f(uRes, W, H);

    const aPos = gl.getAttribLocation(this.program, 'a_position');
    const aCol = gl.getAttribLocation(this.program, 'a_color');

    const STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT; // x y r g b a

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW);

    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);

    gl.enableVertexAttribArray(aCol);
    gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, verts.length / 6);
  }

  // ── Path Sampling ──────────────────────────────────────────────────────────

  /**
   * Samples an SVG path string into an array of [x, y, t] points
   * where t is normalized arc-length 0..1.
   */
  private samplePath(d: string, samples: number): Array<[number, number, number]> {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.position = 'absolute';
    svg.style.visibility = 'hidden';
    svg.style.pointerEvents = 'none';
    document.body.appendChild(svg);

    const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('d', d);
    svg.appendChild(pathEl);

    const total = pathEl.getTotalLength();
    const pts: Array<[number, number, number]> = [];

    for (let i = 0; i <= samples; i++) {
      const len = (i / samples) * total;
      const pt = pathEl.getPointAtLength(len);
      pts.push([pt.x, pt.y, len / total]);
    }

    document.body.removeChild(svg);
    return pts;
  }

  // ── Tessellation ───────────────────────────────────────────────────────────

  /**
   * Builds a triangle strip from path points.
   * Each segment emits: outer vertex, center vertex, inner vertex
   * with colors interpolated from gradient stops along the path (t axis)
   * and dark→light→dark across the thickness.
   */
  private tessellate(
    pts: Array<[number, number, number]>,
    thickness: number
  ): number[] {
    const half = thickness / 2;
    const verts: number[] = [];

    for (let i = 0; i < pts.length; i++) {
      const [x, y, t] = pts[i];

      // Normal perpendicular to path
      let nx: number, ny: number;
      if (i === 0) {
        [nx, ny] = this.normal(pts[0], pts[1]);
      } else if (i === pts.length - 1) {
        [nx, ny] = this.normal(pts[i - 1], pts[i]);
      } else {
        const [nx1, ny1] = this.normal(pts[i - 1], pts[i]);
        const [nx2, ny2] = this.normal(pts[i], pts[i + 1]);
        const len = Math.hypot(nx1 + nx2, ny1 + ny2) || 1;
        nx = (nx1 + nx2) / len;
        ny = (ny1 + ny2) / len;
      }

      // Along-path color from gradient stops
      const pathColor = this.sampleGradient(t);

      // Across-thickness: dark at edges, light at center
      const outer = this.mulColor(pathColor, 0.35);
      const center = pathColor;
      const inner = this.mulColor(pathColor, 0.35);

      // Outer edge
      verts.push(x + nx * half, y + ny * half, ...outer);
      // Center highlight
      verts.push(x, y, ...center);
      // Inner edge  
      verts.push(x - nx * half, y - ny * half, ...inner);

      // Degenerate triangle to separate — duplicate last and next first
      // (handled implicitly by triangle strip topology)
    }

    // Convert 3-row samples to proper triangle strip
    // row layout: [outer_i, center_i, inner_i, outer_i+1, center_i+1, inner_i+1 ...]
    // We need: outer_i, inner_i, outer_i+1, inner_i+1 etc with center woven in
    // Rebuild as proper strip
    const strip: number[] = [];
    const stride = 3; // outer, center, inner per sample

    for (let i = 0; i < pts.length - 1; i++) {
      const base = i * stride * 6;
      const next = (i + 1) * stride * 6;

      // quad: outer_i, center_i, outer_i+1, center_i+1
      strip.push(...verts.slice(base, base + 6));           // outer i
      strip.push(...verts.slice(base + 6, base + 12));      // center i
      strip.push(...verts.slice(next, next + 6));            // outer i+1
      strip.push(...verts.slice(next + 6, next + 12));       // center i+1

      // quad: center_i, inner_i, center_i+1, inner_i+1
      strip.push(...verts.slice(base + 6, base + 12));      // center i
      strip.push(...verts.slice(base + 12, base + 18));     // inner i
      strip.push(...verts.slice(next + 6, next + 12));       // center i+1
      strip.push(...verts.slice(next + 12, next + 18));      // inner i+1
    }

    return strip;
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  private normal(
    a: [number, number, number],
    b: [number, number, number]
  ): [number, number] {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return [-dy / len, dx / len];
  }

  private sampleGradient(t: number): [number, number, number, number] {
    const stops = this.stops;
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

  private mulColor(
    c: [number, number, number, number],
    factor: number
  ): [number, number, number, number] {
    return [c[0] * factor, c[1] * factor, c[2] * factor, c[3]];
  }
}
