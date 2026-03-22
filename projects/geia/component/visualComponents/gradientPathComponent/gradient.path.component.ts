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
  private borderProgram: WebGLProgram | null = null;
  private fillProgram: WebGLProgram | null = null;
  private vbo: WebGLBuffer | null = null;
  private resizeObserver!: ResizeObserver;

  // ── Border shaders (a_side → gradient via uniforms) ───────────────────────
  private readonly BORDER_VERT = `
    attribute vec2 a_position;
    attribute float a_side;
    uniform vec2 u_resolution;
    varying float v_side;

    void main() {
      vec2 clip = (a_position / u_resolution) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      v_side = a_side;
    }
  `;

  private readonly BORDER_FRAG = `
    precision mediump float;
    varying float v_side;

    uniform int u_stopCount;
    uniform float u_stopOffsets[16];
    uniform vec4 u_stopColors[16];

    vec4 sampleGrad(float t) {
      if (t <= u_stopOffsets[0]) return u_stopColors[0];
      for (int i = 0; i < 15; i++) {
        if (i >= u_stopCount - 1) break;
        if (t >= u_stopOffsets[i] && t <= u_stopOffsets[i + 1]) {
          float f = (t - u_stopOffsets[i]) / (u_stopOffsets[i + 1] - u_stopOffsets[i]);
          return mix(u_stopColors[i], u_stopColors[i + 1], f);
        }
      }
      return u_stopColors[u_stopCount - 1];
    }

    void main() {
      float t = (v_side + 1.0) / 2.0;
      gl_FragColor = sampleGrad(t);
    }
  `;

  // ── Fill shaders (a_color passed per vertex) ──────────────────────────────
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
    if (this.gl && this.borderProgram) this.gl.deleteProgram(this.borderProgram);
    if (this.gl && this.fillProgram) this.gl.deleteProgram(this.fillProgram);
  }

  private initGL() {
    const canvas = this.canvasRef.nativeElement;
    this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!this.gl) { console.error('GradientPathComponent: WebGL not supported'); return; }
    const gl = this.gl;
    this.borderProgram = this.buildProgram(gl, this.BORDER_VERT, this.BORDER_FRAG);
    this.fillProgram   = this.buildProgram(gl, this.FILL_VERT,   this.FILL_FRAG);
    this.vbo = gl.createBuffer();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  private buildProgram(gl: WebGLRenderingContext, vert: string, frag: string): WebGLProgram {
    const vs = this.compileShader(gl, gl.VERTEX_SHADER,   vert)!;
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, frag)!;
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
      return null;
    }
    return s;
  }

  private onResize() {
    const canvas = this.canvasRef.nativeElement;
    const w = this.canvasWidth;
    const h = this.canvasHeight;
    canvas.style.width  = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.width  = Math.round(w * this.dpr);
    canvas.height = Math.round(h * this.dpr);
    this.render();
  }

  private render() {
    if (!this.gl || !this.borderProgram || !this.fillProgram || !this.path) return;

    const gl = this.gl;
    const W  = this.canvasRef.nativeElement.width;
    const H  = this.canvasRef.nativeElement.height;

    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const segments = this.svg.toSegments(this.path);
    if (segments.length === 0) return;

    const thickness = this.thickness * this.dpr;
    for (const seg of segments) seg.options.thickness = thickness;

    // ── Fill pass ─────────────────────────────────────────────────────────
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

    // ── Border pass ───────────────────────────────────────────────────────
    const borderFloats: number[] = [];
    for (const seg of segments) {
      const verts = this.svg.tessellateSegment(seg, this.stops);
      for (let i = 0; i < verts.length; i++) borderFloats.push(verts[i]);
    }

    if (borderFloats.length === 0) return;

    const BORDER_STRIDE = 3 * Float32Array.BYTES_PER_ELEMENT;
    gl.useProgram(this.borderProgram);
    gl.uniform2f(gl.getUniformLocation(this.borderProgram, 'u_resolution'), W, H);

    // upload stops
    const n = Math.min(this.stops.length, 16);
    gl.uniform1i(gl.getUniformLocation(this.borderProgram, 'u_stopCount'), n);
    const offsets = new Float32Array(16);
    const colors  = new Float32Array(64);
    for (let i = 0; i < n; i++) {
      offsets[i]         = this.stops[i].offset;
      colors[i * 4 + 0]  = this.stops[i].color[0];
      colors[i * 4 + 1]  = this.stops[i].color[1];
      colors[i * 4 + 2]  = this.stops[i].color[2];
      colors[i * 4 + 3]  = this.stops[i].color[3];
    }
    gl.uniform1fv(gl.getUniformLocation(this.borderProgram, 'u_stopOffsets'), offsets);
    gl.uniform4fv(gl.getUniformLocation(this.borderProgram, 'u_stopColors'),  colors);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(borderFloats), gl.DYNAMIC_DRAW);

    const aBorderPos  = gl.getAttribLocation(this.borderProgram, 'a_position');
    const aBorderSide = gl.getAttribLocation(this.borderProgram, 'a_side');
    gl.enableVertexAttribArray(aBorderPos);
    gl.vertexAttribPointer(aBorderPos,  2, gl.FLOAT, false, BORDER_STRIDE, 0);
    gl.enableVertexAttribArray(aBorderSide);
    gl.vertexAttribPointer(aBorderSide, 1, gl.FLOAT, false, BORDER_STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);

    gl.drawArrays(gl.TRIANGLES, 0, borderFloats.length / 3);

    this.renderDebugPoints(segments);
    this.renderDebugTris(segments);
  }

  private renderDebugPoints(segments: AbsPathSegment[]): void {
    const gl = this.gl!;
    if (!this.fillProgram) return;

    const floats: number[] = [];
    const half = segments[0]?.options.thickness / 2;

    for (const seg of segments) {
      const pts = this.svg.segmentPoints(seg);
      const n   = pts.length;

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
          nx = mx / len; ny = my / len;
        }

        floats.push(x + nx * half, y + ny * half, 1, 0, 0, 1);
        floats.push(x,             y,             0, 1, 0, 1);
        floats.push(x - nx * half, y - ny * half, 0, 0, 1, 1);
      }
    }

    const W = this.canvasRef.nativeElement.width;
    const H = this.canvasRef.nativeElement.height;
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
    const gl = this.gl!;
    if (!this.fillProgram) return;

    const floats: number[] = [];
    const half = segments[0]?.options.thickness / 2;

    for (const seg of segments) {
      const pts = this.svg.segmentPoints(seg);
      const n   = pts.length;

      for (let i = 0; i < n - 1; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[i + 1];
        const pa = this.svg.perp(pts[i], pts[i + 1]);

        const o_a: [number, number] = [ax + pa[0] * half, ay + pa[1] * half];
        const c_a: [number, number] = [ax, ay];
        const i_a: [number, number] = [ax - pa[0] * half, ay - pa[1] * half];
        const o_b: [number, number] = [bx + pa[0] * half, by + pa[1] * half];
        const c_b: [number, number] = [bx, by];
        const i_b: [number, number] = [bx - pa[0] * half, by - pa[1] * half];

        const y: [number, number, number, number] = [1, 1, 0, 1];

        this.pushLine(floats, o_a, c_a, y); this.pushLine(floats, c_a, o_b, y); this.pushLine(floats, o_b, o_a, y);
        this.pushLine(floats, c_a, o_b, y); this.pushLine(floats, o_b, c_b, y); this.pushLine(floats, c_b, c_a, y);
        this.pushLine(floats, c_a, i_a, y); this.pushLine(floats, i_a, c_b, y); this.pushLine(floats, c_b, c_a, y);
        this.pushLine(floats, i_a, c_b, y); this.pushLine(floats, c_b, i_b, y); this.pushLine(floats, i_b, i_a, y);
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

    gl.drawArrays(gl.LINES, 0, floats.length / 6);
  }

  private pushLine(floats: number[], a: [number, number], b: [number, number], color: [number, number, number, number]): void {
    floats.push(a[0], a[1], ...color);
    floats.push(b[0], b[1], ...color);
  }
}