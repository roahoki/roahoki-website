// La foto como una hoja: un plano subdividido en WebGL cuyos bordes se curvan
// hacia atrás cuando se arrastra, como en sofaknows.com (ver
// project-guide/inspo/sofaknows.com.md). Hecho a mano, sin librerías: son un
// par de shaders y una malla.

const SEGMENTS = 40;

const VERTEX = `
attribute vec2 a_pos;
uniform float u_pull;
uniform vec2 u_scale;
uniform vec2 u_offset;
varying vec2 v_uv;
varying float v_shade;

void main() {
  float side = a_pos.x < 0.0 ? -1.0 : 1.0;
  // El borde hacia donde se tira se curva más que el otro.
  float lead = 1.0 + 0.6 * side * sign(u_pull);
  float curve = abs(u_pull) * 2.6 * lead;
  float start = 0.2;
  float d = max(abs(a_pos.x) - start, 0.0);

  float x = abs(a_pos.x);
  float z = 0.0;
  if (curve > 0.001 && d > 0.0) {
    // El tramo que pasa del inicio se enrolla sobre un cilindro.
    x = start + sin(curve * d) / curve;
    z = -(1.0 - cos(curve * d)) / curve;
  }
  x = x * side + u_pull * 0.3;

  // Perspectiva simple: lo que se aleja se achica hacia el centro.
  float w = 1.0 - z * 0.9;
  gl_Position = vec4(x, a_pos.y, 0.0, w);

  vec2 uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  v_uv = u_offset + uv * u_scale;
  v_shade = 1.0 + z * 0.55;
}
`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D u_texture;
varying vec2 v_uv;
varying float v_shade;

void main() {
  vec3 color = texture2D(u_texture, v_uv).rgb;
  gl_FragColor = vec4(color * clamp(v_shade, 0.0, 1.0), 1.0);
}
`;

export type PlanePhoto = { src: string; focus: string };

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** "45% 25%" → [0.45, 0.25], como lo entiende `object-position`. */
export function parseFocus(focus: string): [number, number] {
  const [x = 50, y = 50] = focus
    .split(" ")
    .map((part) => Number.parseFloat(part));
  return [x / 100, y / 100];
}

/**
 * El recorte de `object-fit: cover` para una foto cuadrada en un lienzo de
 * `aspect` (ancho / alto): qué parte de la textura se ve y desde dónde.
 */
export function coverCrop(aspect: number, [fx, fy]: [number, number]) {
  const scale: [number, number] = aspect < 1 ? [aspect, 1] : [1, 1 / aspect];
  const offset: [number, number] = [(1 - scale[0]) * fx, (1 - scale[1]) * fy];
  return { scale, offset };
}

export class PhotoPlane {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private textures: (WebGLTexture | null)[];
  private count: number;
  private uniforms: Record<
    "pull" | "scale" | "offset",
    WebGLUniformLocation | null
  >;
  private frame = 0;
  private photos: PlanePhoto[];

  /** Qué foto se ve (-1: ninguna) y cuánto se tira de ella (-1 a 1). */
  index = -1;
  pull = { value: 0 };

  /** Devuelve null si el navegador no tiene WebGL. */
  static create(canvas: HTMLCanvasElement, photos: PlanePhoto[]) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return null;
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return null;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    return new PhotoPlane(gl, program, photos);
  }

  private constructor(
    gl: WebGLRenderingContext,
    program: WebGLProgram,
    photos: PlanePhoto[],
  ) {
    this.gl = gl;
    this.program = program;
    this.photos = photos;
    // biome-ignore lint/correctness/useHookAtTopLevel: es WebGL, no un hook de React.
    gl.useProgram(program);

    // La malla: (SEGMENTS + 1)² vértices de -1 a 1, en triángulos.
    const positions: number[] = [];
    const indices: number[] = [];
    const row = SEGMENTS + 1;
    for (let j = 0; j <= SEGMENTS; j++) {
      for (let i = 0; i <= SEGMENTS; i++) {
        positions.push((i / SEGMENTS) * 2 - 1, 1 - (j / SEGMENTS) * 2);
      }
    }
    for (let j = 0; j < SEGMENTS; j++) {
      for (let i = 0; i < SEGMENTS; i++) {
        const a = j * row + i;
        indices.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
      }
    }
    this.count = indices.length;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    const attribute = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );

    this.uniforms = {
      pull: gl.getUniformLocation(program, "u_pull"),
      scale: gl.getUniformLocation(program, "u_scale"),
      offset: gl.getUniformLocation(program, "u_offset"),
    };

    this.textures = photos.map(() => null);
    photos.forEach((photo, i) => {
      const image = new Image();
      image.onload = () => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGB,
          gl.RGB,
          gl.UNSIGNED_BYTE,
          image,
        );
        // Fotos que no son potencia de 2: sin mipmaps y sin repetir.
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        this.textures[i] = texture;
      };
      image.src = photo.src;
    });

    const loop = () => {
      this.draw();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  private draw() {
    const { gl } = this;
    const canvas = gl.canvas as HTMLCanvasElement;
    const ratio = Math.min(window.devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const texture = this.textures[this.index];
    if (!texture) return;
    const { scale, offset } = coverCrop(
      width / height,
      parseFocus(this.photos[this.index].focus),
    );
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1f(this.uniforms.pull, this.pull.value);
    gl.uniform2fv(this.uniforms.scale, scale);
    gl.uniform2fv(this.uniforms.offset, offset);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
  }

  /** Si la foto actual ya se puede dibujar. */
  get ready() {
    return Boolean(this.textures[this.index]);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    for (const texture of this.textures) this.gl.deleteTexture(texture);
    this.gl.deleteProgram(this.program);
  }
}
