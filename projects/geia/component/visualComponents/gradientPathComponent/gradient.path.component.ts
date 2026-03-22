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
  private program: WebGLProgram | null = null;
  private vbo: WebGLBuffer | null = null;
  private resizeObserver!: ResizeObserver;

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
    if (this.gl && this.program) this.gl.deleteProgram(this.program);
  }

  private initGL() {
    const canvas = this.canvasRef.nativeElement;
    this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!this.gl) {
      console.error('GradientPathComponent: WebGL not supported');
      return;
    }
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
      console.error('GradientPathComponent shader:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  private detectCompositorScale(): number {
    const div = document.createElement('div');
    div.style.width = '100px';
    div.style.height = '1px';
    div.style.position = 'fixed';
    div.style.top = '0';
    div.style.left = '0';
    div.style.visibility = 'hidden';
    document.body.appendChild(div);
    const rect = div.getBoundingClientRect();
    document.body.removeChild(div);
    return rect.width / 100;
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
    if (!this.gl || !this.program || !this.path) return;

    const gl = this.gl;
    const W = this.canvasRef.nativeElement.width;
    const H = this.canvasRef.nativeElement.height;

    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const segments = this.svg.toSegments(this.path);
    if (segments.length === 0) return;

    const thickness = this.thickness * this.dpr;
    for (const seg of segments) {
      seg.options.thickness = thickness;
    }

    const floats: number[] = [];

    const fillPts = this.svg.tessellateFill(segments);
    for (const [x, y] of fillPts) {
      floats.push(x, y, ...this.fill);
    }

    for (const seg of segments) {
      const verts = this.svg.tessellateSegment(seg, this.stops);
      for (let i = 0; i < verts.length; i += 6) {
        floats.push(verts[i], verts[i + 1], verts[i + 2], verts[i + 3], verts[i + 4], verts[i + 5]);
      }
    }

    if (floats.length === 0) return;

    const STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT;
    gl.useProgram(this.program);
    gl.uniform2f(gl.getUniformLocation(this.program, 'u_resolution'), W, H);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(floats), gl.DYNAMIC_DRAW);

    const aPos = gl.getAttribLocation(this.program, 'a_position');
    const aCol = gl.getAttribLocation(this.program, 'a_color');

    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);

    gl.enableVertexAttribArray(aCol);
    gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);

    gl.drawArrays(gl.TRIANGLES, 0, floats.length / 6);

    this.renderDebugPoints(segments);
    this.renderDebugTris(segments);
  }

  private renderDebugPoints(segments: AbsPathSegment[]): void {
    const gl = this.gl!;
    const W = this.canvasRef.nativeElement.width;
    const H = this.canvasRef.nativeElement.height;

    const floats: number[] = [];
    const half = segments[0]?.options.thickness / 2;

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

        // outer — red
        floats.push(x + nx * half, y + ny * half, 1, 0, 0, 1);
        // outer — green
        floats.push(x, y, 0, 1, 0, 1);
        // inner — blue
        floats.push(x - nx * half, y - ny * half, 0, 0, 1, 1);
      }
    }

    if (this.program) {
      gl.useProgram(this.program);
      gl.uniform2f(gl.getUniformLocation(this.program, 'u_resolution'), this.canvasWidth, this.canvasHeight);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(floats), gl.DYNAMIC_DRAW);

      const STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT;
      const aPos = gl.getAttribLocation(this.program, 'a_position');
      const aCol = gl.getAttribLocation(this.program, 'a_color');

      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);
      gl.enableVertexAttribArray(aCol);
      gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);

      gl.drawArrays(gl.POINTS, 0, floats.length / 6);
    }
  }

  private renderDebugTris(segments: AbsPathSegment[]): void {
    const gl = this.gl!;
    const W = this.canvasRef.nativeElement.width;
    const H = this.canvasRef.nativeElement.height;

    const floats: number[] = [];
    const half = segments[0]?.options.thickness / 2;

    for (const seg of segments) {
      const pts = this.svg.segmentPoints(seg);
      const n = pts.length;

      for (let i = 0; i < n - 1; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[i + 1];

        const pa = this.svg.perp(pts[i], pts[i + 1]);
        const pb = this.svg.perp(pts[i], pts[i + 1]);

        const o_a: [number, number] = [ax + pa[0] * half, ay + pa[1] * half];
        const c_a: [number, number] = [ax, ay];
        const i_a: [number, number] = [ax - pa[0] * half, ay - pa[1] * half];

        const o_b: [number, number] = [bx + pb[0] * half, by + pb[1] * half];
        const c_b: [number, number] = [bx, by];
        const i_b: [number, number] = [bx - pb[0] * half, by - pb[1] * half];

        const yellow: [number, number, number, number] = [1, 1, 0, 1];

        // tri 1: outer_a, center_a, outer_b
        this.pushLine(floats, o_a, c_a, yellow);
        this.pushLine(floats, c_a, o_b, yellow);
        this.pushLine(floats, o_b, o_a, yellow);

        // tri 2: center_a, outer_b, center_b
        this.pushLine(floats, c_a, o_b, yellow);
        this.pushLine(floats, o_b, c_b, yellow);
        this.pushLine(floats, c_b, c_a, yellow);

        // tri 3: center_a, inner_a, center_b
        this.pushLine(floats, c_a, i_a, yellow);
        this.pushLine(floats, i_a, c_b, yellow);
        this.pushLine(floats, c_b, c_a, yellow);

        // tri 4: inner_a, center_b, inner_b
        this.pushLine(floats, i_a, c_b, yellow);
        this.pushLine(floats, c_b, i_b, yellow);
        this.pushLine(floats, i_b, i_a, yellow);
      }
    }

    if (this.program) {
      gl.useProgram(this.program);
      gl.uniform2f(gl.getUniformLocation(this.program, 'u_resolution'), this.canvasWidth, this.canvasHeight);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(floats), gl.DYNAMIC_DRAW);

      const STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT;
      const aPos = gl.getAttribLocation(this.program, 'a_position');
      const aCol = gl.getAttribLocation(this.program, 'a_color');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);
      gl.enableVertexAttribArray(aCol);
      gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);

      gl.drawArrays(gl.LINES, 0, floats.length / 6);
    }
  }

  private pushLine(floats: number[], a: [number, number], b: [number, number], color: [number, number, number, number]): void {
    floats.push(a[0], a[1], ...color);
    floats.push(b[0], b[1], ...color);
  }
}
