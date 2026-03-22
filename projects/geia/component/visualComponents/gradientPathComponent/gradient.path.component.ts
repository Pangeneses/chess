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

  private hiddenScale: number = 1;

  private measureHiddenScale(): void {
    const gl = this.gl!;
    const canvas = this.canvasRef.nativeElement;

    const cssWidth = 100;
    const expectedPixels = Math.round(cssWidth * this.dpr);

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
      gl.readPixels(0, Math.floor(canvas.height / 2), canvas.width, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

      let count = 0;
      for (let i = 0; i < canvas.width; i++) {
        if (pixels[i * 4 + 3] > 0) count++;
      }

      this.hiddenScale = count > 0 ? count / cssWidth : 1;
      console.log('hiddenScale', this.hiddenScale, 'expected', expectedPixels, 'measured', count);
    }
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
    this.measureHiddenScale();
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

    console.log(this.detectCompositorScale());
    const thickness = this.thickness * this.hiddenScale;
    console.log(thickness);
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
  }
}
