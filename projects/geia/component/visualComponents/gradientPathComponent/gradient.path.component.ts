import { Component, Input, OnChanges, OnDestroy, AfterViewInit, ViewChild, ElementRef, SimpleChanges, inject } from '@angular/core';
import { SVGService, GradientStop, AbsPathSegment } from '../../../service/svgService/svg.service';

@Component({
  selector: 'app-component-gradient-path',
  standalone: true,
  imports: [],
  templateUrl: './gradient.path.component.html',
  styleUrl: './gradient.path.component.scss',
})
export class GradientPathComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() canvasHeight: number = 0;
  @Input() canvasWidth: number = 0;
  @Input() path: string = '';
  @Input() stops: GradientStop[] = [
    { offset: 0.0, color: [0.18, 0.18, 0.18, 1.0] },
    { offset: 0.5, color: [0.85, 0.85, 0.85, 1.0] },
    { offset: 1.0, color: [0.18, 0.18, 0.18, 1.0] },
  ];
  @Input() thickness: number = 6;
  @Input() fill: [number, number, number, number] = [0, 0, 0, 0];
  @Input() dpr: number = window.devicePixelRatio || 1;

  @ViewChild('glCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private svg = inject(SVGService);
  private gl: WebGLRenderingContext | null = null;
  private fillProgram: WebGLProgram | null = null;
  private pathProgram: WebGLProgram | null = null;
  private vbo: WebGLBuffer | null = null;
  private resizeObserver!: ResizeObserver;

  // ── Fill shaders ──────────────────────────────────────────────────────────
  private readonly FILL_VERT = `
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

  private readonly FILL_FRAG = `
    precision mediump float;
    varying vec4 v_color;
    void main() {
      gl_FragColor = v_color;
    }
  `;

  // ── Path shaders ──────────────────────────────────────────────────────────
  private readonly PATH_VERT = `
    attribute vec2 a_position;
    attribute float a_t;
    attribute float a_side;
    attribute float a_kind;
    uniform vec2 u_resolution;
    varying float v_t;
    varying float v_side;
    varying float v_kind;
    void main() {
      vec2 clip = (a_position / u_resolution) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      v_t    = a_t;
      v_side = a_side;
      v_kind = a_kind;
    }
  `;

  private readonly PATH_FRAG = `
    precision mediump float;
    varying float v_t;
    varying float v_side;
    varying float v_kind;
    uniform int   u_stopCount;
    uniform float u_stopOffsets[16];
    uniform vec4  u_stopColors[16];

    vec4 sampleGrad(float t) {
      if (t <= u_stopOffsets[0]) return u_stopColors[0];
      for (int i = 0; i < 15; i++) {
        if (i >= u_stopCount - 1) break;
        if (t >= u_stopOffsets[i] && t <= u_stopOffsets[i + 1]) {
          float f = (t - u_stopOffsets[i]) / (u_stopOffsets[i + 1] - u_stopOffsets[i]);
          return mix(u_stopColors[i], u_stopColors[i + 1], f);
        }
      }
      return u_stopColors[15];
    }

    void main() {
      // side: -1 outer, +1 inner → map to 0..1 for gradient
      // float side = v_kind > 0.5 ? -v_side : v_side;
      float t = (v_side + 1.0) / 2.0;
      gl_FragColor = sampleGrad(t);
    }
  `;

  ngAfterViewInit() {
    this.initGL();
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(this.canvasRef.nativeElement.parentElement!);
    requestAnimationFrame(() => this.onResize());
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['canvasWidth'] || changes['canvasHeight']) {
      if (this.canvasRef) this.onResize();
    }
    if (this.gl) this.render();
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
    if (this.gl && this.vbo) this.gl.deleteBuffer(this.vbo);
    if (this.gl && this.fillProgram) this.gl.deleteProgram(this.fillProgram);
    if (this.gl && this.pathProgram) this.gl.deleteProgram(this.pathProgram);
  }

  private initGL() {
    const canvas = this.canvasRef.nativeElement;
    this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!this.gl) {
      console.error('GradientPathComponent: WebGL not supported');
      return;
    }
    const gl = this.gl;
    this.fillProgram = this.buildProgram(gl, this.FILL_VERT, this.FILL_FRAG);
    this.pathProgram = this.buildProgram(gl, this.PATH_VERT, this.PATH_FRAG);
    this.vbo = gl.createBuffer();
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  private buildProgram(gl: WebGLRenderingContext, vert: string, frag: string): WebGLProgram | null {
    const vs = this.compileShader(gl, gl.VERTEX_SHADER, vert);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) return null;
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
      console.error('GradientPathComponent shader:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  private onResize() {
    const canvas = this.canvasRef.nativeElement;
    const w = this.canvasWidth;
    const h = this.canvasHeight;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * this.dpr);
    canvas.height = Math.round(h * this.dpr);
    this.render();
  }

  private render() {
    if (!this.gl || !this.fillProgram || !this.pathProgram || !this.path) return;

    const gl = this.gl;
    const W = this.canvasRef.nativeElement.width;
    const H = this.canvasRef.nativeElement.height;

    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const segments = this.svg.toSegments(this.path);
    if (segments.length === 0) return;

    const thickness = this.thickness * this.dpr;
    for (const seg of segments) seg.options.thickness = thickness;

    // ── Fill pass ──────────────────────────────────────────────────────────
    const fillPts = this.svg.tessellateFill(segments);
    if (fillPts.length > 0) {
      const fillFloats: number[] = [];
      for (const [x, y] of fillPts) fillFloats.push(x, y, ...this.fill);

      const FILL_STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT;
      gl.useProgram(this.fillProgram);
      gl.uniform2f(gl.getUniformLocation(this.fillProgram, 'u_resolution'), W, H);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(fillFloats), gl.DYNAMIC_DRAW);

      const aFillPos = gl.getAttribLocation(this.fillProgram, 'a_position');
      const aFillCol = gl.getAttribLocation(this.fillProgram, 'a_color');
      gl.enableVertexAttribArray(aFillPos);
      gl.vertexAttribPointer(aFillPos, 2, gl.FLOAT, false, FILL_STRIDE, 0);
      gl.enableVertexAttribArray(aFillCol);
      gl.vertexAttribPointer(aFillCol, 4, gl.FLOAT, false, FILL_STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);
      gl.drawArrays(gl.TRIANGLES, 0, fillFloats.length / 6);
    }

    // ── Path pass ──────────────────────────────────────────────────────────
    const pathVerts = this.svg.tessellatePath(segments);
    if (pathVerts.length === 0) return;

    const PATH_STRIDE = 5 * Float32Array.BYTES_PER_ELEMENT;
    gl.useProgram(this.pathProgram);
    gl.uniform2f(gl.getUniformLocation(this.pathProgram, 'u_resolution'), W, H);

    const n = Math.min(this.stops.length, 16);
    const offsets = new Float32Array(16);
    const colors = new Float32Array(64);
    for (let i = 0; i < n; i++) {
      offsets[i] = this.stops[i].offset;
      colors[i * 4 + 0] = this.stops[i].color[0];
      colors[i * 4 + 1] = this.stops[i].color[1];
      colors[i * 4 + 2] = this.stops[i].color[2];
      colors[i * 4 + 3] = this.stops[i].color[3];
    }
    gl.uniform1i(gl.getUniformLocation(this.pathProgram, 'u_stopCount'), n);
    gl.uniform1fv(gl.getUniformLocation(this.pathProgram, 'u_stopOffsets'), offsets);
    gl.uniform4fv(gl.getUniformLocation(this.pathProgram, 'u_stopColors'), colors);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pathVerts), gl.DYNAMIC_DRAW);

    const aPos = gl.getAttribLocation(this.pathProgram, 'a_position');
    const aT = gl.getAttribLocation(this.pathProgram, 'a_t');
    const aSide = gl.getAttribLocation(this.pathProgram, 'a_side');
    const aKind = gl.getAttribLocation(this.pathProgram, 'a_kind');

    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, PATH_STRIDE, 0);
    gl.enableVertexAttribArray(aT);
    gl.vertexAttribPointer(aT, 1, gl.FLOAT, false, PATH_STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);
    gl.enableVertexAttribArray(aSide);
    gl.vertexAttribPointer(aSide, 1, gl.FLOAT, false, PATH_STRIDE, 3 * Float32Array.BYTES_PER_ELEMENT);
    gl.enableVertexAttribArray(aKind);
    gl.vertexAttribPointer(aKind, 1, gl.FLOAT, false, PATH_STRIDE, 4 * Float32Array.BYTES_PER_ELEMENT);

    gl.drawArrays(gl.TRIANGLES, 0, pathVerts.length / 5);

    //this.renderDebugPoints(segments);
    //this.renderDebugTris(segments);
  }

  private renderDebugPoints(segments: AbsPathSegment[]): void {
    if (!this.gl || !this.fillProgram) return;
    const gl = this.gl;
    const half = segments[0]?.options.thickness / 2;
    const floats: number[] = [];

    for (const seg of segments) {
      const pts = this.svg.segmentPoints(seg);
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const [x, y] = pts[i];
        floats.push(x, y, 1, 1, 1, 1);
        let nx: number, ny: number;
        if (i === 0) {
          [nx, ny] = this.svg.perp(pts[0], pts[1]);
        } else if (i === n - 1) {
          [nx, ny] = this.svg.perp(pts[i - 1], pts[i]);
        } else {
          const p1 = this.svg.perp(pts[i - 1], pts[i]);
          const p2 = this.svg.perp(pts[i], pts[i + 1]);
          const mx = p1[0] + p2[0];
          const my = p1[1] + p2[1];
          const len = Math.hypot(mx, my) || 1;
          nx = mx / len;
          ny = my / len;
        }
        floats.push(x + nx * half, y + ny * half, 1, 0, 0, 1);
        floats.push(x, y, 0, 1, 0, 1);
        floats.push(x - nx * half, y - ny * half, 0, 0, 1, 1);
      }
    }

    const STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT;
    gl.useProgram(this.fillProgram);
    gl.uniform2f(gl.getUniformLocation(this.fillProgram, 'u_resolution'), this.canvasWidth, this.canvasHeight);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(floats), gl.DYNAMIC_DRAW);
    const aPos = gl.getAttribLocation(this.fillProgram, 'a_position');
    const aCol = gl.getAttribLocation(this.fillProgram, 'a_color');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);
    gl.enableVertexAttribArray(aCol);
    gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);
    gl.drawArrays(gl.POINTS, 0, floats.length / 6);
  }

  private renderDebugTris(segments: AbsPathSegment[]): void {
    if (!this.gl || !this.fillProgram) return;
    const gl = this.gl;
    const floats: number[] = [];
    const y: [number, number, number, number] = [1, 1, 0, 1];

    const pathVerts = this.svg.tessellatePath(segments);

    // each quad = 6 vertices = 2 tris, stride 5: x y t side kind
    // draw outline of each quad (every 6 verts = one quad)
    for (let i = 0; i < pathVerts.length; i += 30) {
      // quad 1: verts 0,1,2,3,4,5 → positions at 0,5 / 1,6 / 2,7 / 3,8 / 4,9
      const v = (offset: number): [number, number] => [pathVerts[i + offset], pathVerts[i + offset + 1]];

      // tri 1 verts: 0, 5, 10 (first triangle of quad)
      // tri 2 verts: 5, 15, 10 (second triangle of quad)
      // outline the quad: outer_a → inner_a → inner_b → outer_b → outer_a
      const outer_a = v(0);
      const inner_a = v(5);
      const inner_b = v(15);
      const outer_b = v(10);

      this.pushLine(floats, outer_a, inner_a, y);
      this.pushLine(floats, inner_a, inner_b, y);
      this.pushLine(floats, inner_b, outer_b, y);
      this.pushLine(floats, outer_b, outer_a, y);
    }

    const STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT;
    gl.useProgram(this.fillProgram);
    gl.uniform2f(gl.getUniformLocation(this.fillProgram, 'u_resolution'), this.canvasWidth, this.canvasHeight);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(floats), gl.DYNAMIC_DRAW);
    const aPos = gl.getAttribLocation(this.fillProgram, 'a_position');
    const aCol = gl.getAttribLocation(this.fillProgram, 'a_color');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);
    gl.enableVertexAttribArray(aCol);
    gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);
    gl.drawArrays(gl.LINES, 0, floats.length / 6);
  }

  private pushLine(floats: number[], a: [number, number], b: [number, number], color: [number, number, number, number]): void {
    floats.push(a[0], a[1], ...color);
    floats.push(b[0], b[1], ...color);
  }
}
