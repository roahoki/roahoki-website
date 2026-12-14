// La foto como una hoja: un plano subdividido en WebGL cuyos bordes se curvan
// hacia atrás cuando se arrastra, como en sofaknows.com (ver
// project-guide/inspo/sofaknows.com.md). Hecho a mano, sin librerías: son un
// par de shaders y una malla.

import { SHIFT_PER_UNIT, TILT_PER_UNIT } from "./glass-layer";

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

// El vidrio: cada pedazo corre la escena según el mapa (rojo y verde, en
// píxeles) y la aclara u oscurece según su inclinación (azul). Los canales de
// color se corren un poco distinto: aberración cromática en los cortes.
const GLASS_VERTEX = `
attribute vec2 a_pos;
varying vec2 v_uv;

void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const GLASS_FRAGMENT = `
precision mediump float;
uniform sampler2D u_scene;
uniform sampler2D u_map;
uniform vec2 u_pixel;
varying vec2 v_uv;

void main() {
  vec3 glass = texture2D(u_map, v_uv).rgb * 255.0 - 128.0;
  vec2 shift = glass.rg / ${SHIFT_PER_UNIT.toFixed(1)} * u_pixel;
  float tilt = glass.b / ${TILT_PER_UNIT.toFixed(1)};
  vec4 base = texture2D(u_scene, v_uv + shift);
  float red = texture2D(u_scene, v_uv + shift * 1.35).r;
  float blue = texture2D(u_scene, v_uv + shift * 0.65).b;
  vec3 color = vec3(red, base.g, blue) * (1.0 + tilt * 0.14);
  gl_FragColor = vec4(color, base.a);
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

function link(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
) {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function emptyTexture(gl: WebGLRenderingContext, filter: number) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

export class PhotoPlane {
  private gl: WebGLRenderingContext;
  private plane: WebGLProgram;
  private glass: WebGLProgram;
  private textures: (WebGLTexture | null)[];
  private count: number;
  private buffers: {
    mesh: WebGLBuffer | null;
    indices: WebGLBuffer | null;
    quad: WebGLBuffer | null;
  };
  private uniforms: Record<
    "pull" | "scale" | "offset" | "pixel" | "scene" | "map",
    WebGLUniformLocation | null
  >;
  // La escena (la hoja) se dibuja primero en una textura; el vidrio la lee.
  private scene: {
    texture: WebGLTexture | null;
    buffer: WebGLFramebuffer | null;
    width: number;
    height: number;
  };
  private map: WebGLTexture | null;
  private frame = 0;
  private photos: PlanePhoto[];

  /** Qué foto se ve (-1: ninguna) y cuánto se tira de ella (-1 a 1). */
  index = -1;
  pull = { value: 0 };

  /** Devuelve null si el navegador no tiene WebGL. */
  static create(canvas: HTMLCanvasElement, photos: PlanePhoto[]) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) return null;
    const plane = link(gl, VERTEX, FRAGMENT);
    const glass = link(gl, GLASS_VERTEX, GLASS_FRAGMENT);
    if (!plane || !glass) return null;
    return new PhotoPlane(gl, plane, glass, photos);
  }

  private constructor(
    gl: WebGLRenderingContext,
    plane: WebGLProgram,
    glass: WebGLProgram,
    photos: PlanePhoto[],
  ) {
    this.gl = gl;
    this.plane = plane;
    this.glass = glass;
    this.photos = photos;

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

    this.buffers = {
      mesh: gl.createBuffer(),
      indices: gl.createBuffer(),
      quad: gl.createBuffer(),
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.mesh);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    this.uniforms = {
      pull: gl.getUniformLocation(plane, "u_pull"),
      scale: gl.getUniformLocation(plane, "u_scale"),
      offset: gl.getUniformLocation(plane, "u_offset"),
      pixel: gl.getUniformLocation(glass, "u_pixel"),
      scene: gl.getUniformLocation(glass, "u_scene"),
      map: gl.getUniformLocation(glass, "u_map"),
    };

    this.scene = {
      texture: emptyTexture(gl, gl.LINEAR),
      buffer: gl.createFramebuffer(),
      width: 0,
      height: 0,
    };
    // El mapa empieza parejo (gris 128: nada se corre) hasta la primera grieta.
    // NEAREST: el borde entre dos pedazos tiene que ser un corte, no un degradé.
    this.map = emptyTexture(gl, gl.NEAREST);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([128, 128, 128, 255]),
    );

    this.textures = photos.map(() => null);
    photos.forEach((photo, i) => {
      const image = new Image();
      image.onload = () => {
        const texture = emptyTexture(gl, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGB,
          gl.RGB,
          gl.UNSIGNED_BYTE,
          image,
        );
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

  /** Sube el mapa de refracción del vidrio (ver glass-layer.ts). */
  setGlass(map: HTMLCanvasElement) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    // El lienzo tiene el origen arriba; WebGL, abajo.
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  private draw() {
    const gl = this.gl;
    const canvas = gl.canvas as HTMLCanvasElement;
    const ratio = Math.min(window.devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (this.scene.width !== width || this.scene.height !== height) {
      gl.bindTexture(gl.TEXTURE_2D, this.scene.texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        width,
        height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.buffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        this.scene.texture,
        0,
      );
      this.scene.width = width;
      this.scene.height = height;
    }
    gl.viewport(0, 0, width, height);

    // 1. La hoja, en la textura de la escena.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.buffer);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const texture = this.textures[this.index];
    if (texture) {
      const { scale, offset } = coverCrop(
        width / height,
        parseFocus(this.photos[this.index].focus),
      );
      // biome-ignore lint/correctness/useHookAtTopLevel: es WebGL, no un hook de React.
      gl.useProgram(this.plane);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.mesh);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);
      const position = gl.getAttribLocation(this.plane, "a_pos");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1f(this.uniforms.pull, this.pull.value);
      gl.uniform2fv(this.uniforms.scale, scale);
      gl.uniform2fv(this.uniforms.offset, offset);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    }

    // 2. La escena vista a través del vidrio quebrado, en pantalla.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // biome-ignore lint/correctness/useHookAtTopLevel: es WebGL, no un hook de React.
    gl.useProgram(this.glass);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.quad);
    const corner = gl.getAttribLocation(this.glass, "a_pos");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.scene.texture);
    gl.uniform1i(this.uniforms.scene, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.uniform1i(this.uniforms.map, 1);
    gl.uniform2f(
      this.uniforms.pixel,
      1 / canvas.clientWidth,
      1 / canvas.clientHeight,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.activeTexture(gl.TEXTURE0);
  }

  /** Si la foto actual ya se puede dibujar. */
  get ready() {
    return Boolean(this.textures[this.index]);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    const gl = this.gl;
    for (const texture of [...this.textures, this.scene.texture, this.map]) {
      gl.deleteTexture(texture);
    }
    gl.deleteFramebuffer(this.scene.buffer);
    gl.deleteProgram(this.plane);
    gl.deleteProgram(this.glass);
  }
}
