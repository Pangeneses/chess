import { Component, Input, OnDestroy, AfterViewInit, ViewChild, ElementRef, inject, Output, EventEmitter } from '@angular/core';

import { SVGService, AbsPathSegment } from '../../service/svgService/svg.service';

export interface DPRReport {
  windowDPR: number;
  hiddenScale: number;
  compositorScale: number;
  screenWidth: number;
  screenHeight: number;
  innerWidth: number;
  innerHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}

@Component({
  selector: 'app-component-detect-dpr',
  standalone: true,
  imports: [],
  template: `<canvas #glCanvas style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"></canvas>`,
})
export class DetectDPRComponent implements AfterViewInit, OnDestroy {
  @Input() canvasWidth: number = 0;
  @Input() canvasHeight: number = 0;
  @Input() segments: AbsPathSegment[] = [];
  @Input() thickness: number = 16;
  @Input() dpr: number = window.devicePixelRatio || 1;

  @Output() report = new EventEmitter<DPRReport>();

  @ViewChild('glCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private svg = inject(SVGService);
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private vbo: WebGLBuffer | null = null;
  private hiddenScale: number = 1;
  private compositorScale: number = 1;
  private scaleMeasured = false;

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
    void main() { gl_FragColor = v_color; }
  `;

  ngAfterViewInit() {
    this.initGL();
    requestAnimationFrame(() => this.onResize());
  }

  ngOnDestroy() {
    if (this.gl && this.vbo) this.gl.deleteBuffer(this.vbo);
    if (this.gl && this.program) this.gl.deleteProgram(this.program);
  }

  private initGL() {
    const canvas = this.canvasRef.nativeElement;
    this.gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
    if (!this.gl) return;
    const gl = this.gl;
    this.program = this.buildProgram(gl);
    this.vbo = gl.createBuffer();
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
    return s;
  }

  private onResize() {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = Math.round(this.canvasWidth * this.dpr);
    canvas.height = Math.round(this.canvasHeight * this.dpr);
    canvas.style.width = `${this.canvasWidth}px`;
    canvas.style.height = `${this.canvasHeight}px`;

    if (!this.scaleMeasured && canvas.width > 0 && canvas.height > 0) {
      this.measureHiddenScale();
      this.measureCompositorScale();
      this.scaleMeasured = true;
      this.renderDebugPoints();
      this.emitReport();
    }
  }

  // ── Test 1: GL readPixels line measurement ─────────────────────────────────
  private measureHiddenScale(): void {
    const gl = this.gl!;
    const canvas = this.canvasRef.nativeElement;
    const cssWidth = 100;
    const cy = canvas.height / 2;

    const testVerts = new Float32Array([0, cy, 1, 1, 1, 1, cssWidth, cy, 1, 1, 1, 1]);

    if (this.program) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(this.program);
      gl.uniform2f(gl.getUniformLocation(this.program, 'u_resolution'), canvas.width, canvas.height);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, testVerts, gl.STATIC_DRAW);

      const STRIDE = 6 * Float32Array.BYTES_PER_ELEMENT;
      const aPos = gl.getAttribLocation(this.program, 'a_position');
      const aCol = gl.getAttribLocation(this.program, 'a_color');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);
      gl.enableVertexAttribArray(aCol);
      gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);
      gl.drawArrays(gl.LINES, 0, 2);

      const pixels = new Uint8Array(canvas.width * 4);
      gl.readPixels(0, 0, canvas.width, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

      let count = 0;
      for (let i = 0; i < canvas.width; i++) {
        if (pixels[i * 4 + 3] > 0) count++;
      }

      this.hiddenScale = count > 0 ? count / cssWidth : 1;
      console.log('[DPR Test 1] GL readPixels hiddenScale:', this.hiddenScale, 'measured:', count, 'expected:', cssWidth);
    }
  }

  // ── Test 2: DOM compositor scale ──────────────────────────────────────────
  private measureCompositorScale(): void {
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
    this.compositorScale = rect.width / 100;
    console.log('[DPR Test 2] DOM compositorScale:', this.compositorScale, 'rect.width:', rect.width);
  }

  // ── Test 3: Debug point render ────────────────────────────────────────────
  renderDebugPoints(): void {
    if (!this.gl || !this.program || this.segments.length === 0) return;

    const gl = this.gl;
    const canvas = this.canvasRef.nativeElement;
    const W = canvas.width;
    const H = canvas.height;
    const half = this.thickness / 2;

    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const floats: number[] = [];

    for (const seg of this.segments) {
      const pts = this.svg.segmentPoints(seg);
      const n = pts.length;

      for (let i = 0; i < n; i++) {
        const [x, y] = pts[i];

        // center — white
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
        // inner — blue
        floats.push(x - nx * half, y - ny * half, 0, 0, 1, 1);
      }
    }

    gl.useProgram(this.program);
    gl.uniform2f(gl.getUniformLocation(this.program, 'u_resolution'), W, H);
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

  // ── Emit full report ──────────────────────────────────────────────────────
  private emitReport(): void {
    this.report.emit({
      windowDPR: window.devicePixelRatio,
      hiddenScale: this.hiddenScale,
      compositorScale: this.compositorScale,
      screenWidth: screen.width,
      screenHeight: screen.height,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      canvasWidth: this.canvasRef.nativeElement.width,
      canvasHeight: this.canvasRef.nativeElement.height,
    });
  }
}
