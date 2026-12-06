const CASE_LENS_OVERSCAN = 1.38;

function createCaseLens(mosaic) {
  const output = document.createElement('canvas');
  const source = document.createElement('canvas');
  const paint = source.getContext('2d', { alpha: false });
  const gl = output.getContext('webgl', { alpha: false, antialias: false });
  if (!gl || !paint) return null;

  function shader(type, code) {
    const result = gl.createShader(type);
    gl.shaderSource(result, code);
    gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) return null;
    return result;
  }

  const vertex = shader(gl.VERTEX_SHADER, `
    attribute vec2 position;
    varying vec2 uv;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
      uv = vec2(position.x + 1.0, 1.0 - position.y) * 0.5;
    }
  `);
  const fragment = shader(gl.FRAGMENT_SHADER, `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec2 uv;
    uniform sampler2D gallery;
    uniform float energy;
    uniform float mobile;
    void main() {
      vec2 p = uv * 2.0 - 1.0;
      vec2 curved = p * (1.0 + (0.117 + energy * 0.038) * dot(p, p));
      vec2 sampleAt = curved * (0.5 / ${CASE_LENS_OVERSCAN}) + 0.5;
      float edge = smoothstep(0.33, 1.04, abs(p.x));
      vec2 prism = vec2(p.x, p.y * 0.34) * edge * (0.0075 + energy * 0.0105 + mobile * 0.003);
      vec3 color = vec3(
        texture2D(gallery, sampleAt + prism).r,
        texture2D(gallery, sampleAt).g,
        texture2D(gallery, sampleAt - prism).b
      );
      gl_FragColor = vec4(color, 1.0);
    }
  `);
  if (!vertex || !fragment) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const textureLimit = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const energy = gl.getUniformLocation(program, 'energy');
  const mobile = gl.getUniformLocation(program, 'mobile');
  output.className = 'case-lens-canvas';
  output.hidden = true;
  mosaic.append(output);
  output.addEventListener('webglcontextlost', () => { output.hidden = true; });

  return (width, height, tiles, strength) => {
    if (gl.isContextLost() || !width || !height || strength === null) {
      output.hidden = true;
      return;
    }
    const density = Math.min(2, devicePixelRatio || 1, 3000 / Math.max(width, height));
    const pixelsWide = Math.max(1, Math.round(width * density));
    const pixelsHigh = Math.max(1, Math.round(height * density));
    if (output.width !== pixelsWide || output.height !== pixelsHigh) {
      output.width = pixelsWide;
      output.height = pixelsHigh;
      gl.viewport(0, 0, pixelsWide, pixelsHigh);
    }
    const sceneWidth = width * CASE_LENS_OVERSCAN;
    const sceneHeight = height * CASE_LENS_OVERSCAN;
    const bleedX = (sceneWidth - width) / 2;
    const bleedY = (sceneHeight - height) / 2;
    // Overscan adds scene area, so give the source its own pixel budget.
    const sourceDensity = Math.min(density, textureLimit / Math.max(sceneWidth, sceneHeight));
    const sourceWidth = Math.max(1, Math.round(sceneWidth * sourceDensity));
    const sourceHeight = Math.max(1, Math.round(sceneHeight * sourceDensity));
    if (source.width !== sourceWidth || source.height !== sourceHeight) {
      source.width = sourceWidth;
      source.height = sourceHeight;
    }
    const scaleX = sourceWidth / sceneWidth;
    const scaleY = sourceHeight / sceneHeight;
    paint.setTransform(scaleX, 0, 0, scaleY, bleedX * scaleX, bleedY * scaleY);
    paint.fillStyle = '#f3f3f3';
    paint.fillRect(-bleedX, -bleedY, sceneWidth, sceneHeight);
    for (const { tile, x, y, w, h } of tiles) {
      if (x + w <= -bleedX || y + h <= -bleedY || x >= width + bleedX || y >= height + bleedY) continue;
      if (!tile.complete || !tile.naturalWidth) continue;
      paint.save();
      paint.beginPath();
      paint.roundRect(x, y, w, h, 4);
      paint.clip();
      const scale = Math.max(w / tile.naturalWidth, h / tile.naturalHeight);
      const imageWidth = tile.naturalWidth * scale;
      const imageHeight = tile.naturalHeight * scale;
      paint.drawImage(tile, x + (w - imageWidth) / 2, y + (h - imageHeight) / 2, imageWidth, imageHeight);
      paint.restore();
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform1f(energy, strength);
    gl.uniform1f(mobile, width <= 600 ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    output.hidden = false;
  };
}
