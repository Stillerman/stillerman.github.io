// Orthographic 3D renderer. Hardware path shares its mesh and camera with
// a software painter for browsers where the WebGL context is unavailable.
const airplaneRenderer = (() => {
  const surface = document.createElement('canvas')
  surface.width = 536
  surface.height = 492
  let gl,
    program,
    shaderError = '',
    frames = 0
  const loc = {},
    buffer = new Map()
  function initialize() {
    buffer.clear()
    gl = surface.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: true,
      powerPreference: 'low-power',
    })
    if (!gl) return
    const shader = (kind, source) => {
      const x = gl.createShader(kind)
      gl.shaderSource(x, source)
      gl.compileShader(x)
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x))
      gl.attachShader(program, x)
    }
    program = gl.createProgram()
    shader(
      gl.VERTEX_SHADER,
      `#version 300 es
    precision highp float;
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 paint;
    layout(location=2) in vec3 motor;
    layout(location=3) in vec2 uv;
    uniform mat3 cam;
    uniform float clock,alt,scale;
    uniform bool shade;
    out vec3 world,tint;
    out vec2 fan;
    void main() {
     vec3 v=pos;
     if(motor.z>0.0){
       float a=clock*sign(motor.x+0.1)+motor.x;
       v.yz=motor.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*(v.yz-motor.xy);
     }
     world=cam*v;
     vec3 p=world;
     if(shade){
      p.x-=(alt+world.z)*0.36;
      p.z=-alt;
     }
     vec2 xy=vec2(p.x,.859*p.z-.512*p.y);
     float depth=p.y*.859+p.z*.512;
     gl_Position=vec4((xy*scale+vec2(20.,28.))/vec2(134.,123.),-depth/350.,1.);
     fan=uv;
     tint=paint;
    }`,
    )
    shader(
      gl.FRAGMENT_SHADER,
      `#version 300 es
    precision highp float;
    in vec3 world,tint;
    in vec2 fan;
    out vec4 color;
    uniform float sunset,clock,flash;
    uniform bool shade,rotor;
    void main(){
      if(shade){color=vec4(.005,.022,.028,.31);return;}
      vec3 view=vec3(0.,.859,.512);
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      if(dot(n,view)<0.)n=-n;
      if(rotor){
        float r=length(fan);
        if(r>1.||r<.19)discard;
        float a=atan(fan.y,fan.x);
        float rays=pow(abs(cos(a*1.5-clock)),6.);
        float rim=smoothstep(.90,.99,r);
        float opacity=.15+.22*rays+.27*rim;
        color=vec4(mix(vec3(.25,.47,.52),vec3(1.,.91,.71),.35+rays*.4+rim*.2)*opacity,opacity);
        return;
      }
      vec3 sun=normalize(vec3(.63,-.21,.90));
      float lit=dot(n,sun);
      float rim=pow(max(0.,1.-dot(n,view)),3.);
      float spec=pow(max(dot(n,normalize(sun+view)),0.),29.);
      float wrap=smoothstep(-.2,.8,lit);
      vec3 light=mix(vec3(.44,.55,.64),vec3(1.22,1.13,.99),wrap);
      light+=sunset*vec3(.12,-.065,-.085)*wrap;
      light+=vec3(.13,.28,.27)*max(-n.z,0.);
      vec3 col=tint*light+spec*vec3(.78,.67,.51);
      col+=rim*mix(vec3(.08,.15,.15),vec3(1.,.73,.38),wrap);
      col+=vec3(.93,.28,.06)*max(-n.z,0.)*flash;
      // Ink grain is fixed to the local render target.
      col+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.071;
      color=vec4(col,1.);
    }`,
    )
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    for (const k of ['cam', 'clock', 'sunset', 'shade', 'rotor', 'scale', 'alt', 'flash'])
      loc[k] = gl.getUniformLocation(program, k)
    gl.enable(gl.DEPTH_TEST)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }
  function start() {
    try {
      initialize()
    } catch (e) {
      shaderError = String(e)
      gl = null
    }
  }
  start()
  surface.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    gl = null
  })
  surface.addEventListener('webglcontextrestored', start)
  function upload(id, model) {
    const data = []
    for (const [a, b, c, rgb] of model.faces)
      for (const ix of [a, b, c]) {
        const [x, y, z, j] = model.vertices[ix],
          m = model.spinners[j - 1]
        data.push(
          x,
          y,
          z,
          (rgb >> 16) / 255,
          ((rgb >> 8) & 255) / 255,
          (rgb & 255) / 255,
          m?.[1] || 0,
          m?.[2] || 0,
          j,
          0,
          0,
        )
      }
    const start = data.length / 11
    for (const [x, y, z, r] of model.spinners)
      for (const [u, v] of [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ])
        data.push(x + 0.3, y + u * r, z + v * r, 1, 1, 1, 0, 0, 0, u, v)
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, i === 3 ? 2 : 3, gl.FLOAT, false, 44, 12 * i)
    }
    const item = { vao, start, count: data.length / 11 - start }
    buffer.set(id, item)
    return item
  }
  function attitude(yaw, roll, pitch) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      r = Math.cos(roll),
      u = Math.sin(roll),
      p = Math.cos(pitch),
      h = Math.sin(pitch)
    return [
      c * p,
      s * p,
      h,
      -s * r - c * u * h,
      c * r - s * u * h,
      u * p,
      s * u - c * r * h,
      -c * u - s * r * h,
      r * p,
    ]
  }
  function draw(id, x, y, w, yaw, roll, pitch, time, altitude = 66, opacity = 1, hot = 0) {
    if (!flightModels.has(id)) flightModels.set(id, makePlane(id))
    const model = flightModels.get(id),
      m = attitude(yaw, roll, pitch),
      clock = time * { swift: 32, atlas: 20, kestrel: 26, specter: 38 }[id]
    if (!gl || mixSettings.simple3d) return software(model, m, x, y, w, clock, altitude, opacity)
    const { vao, start, count } = buffer.get(id) || upload(id, model)
    gl.bindVertexArray(vao)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix3fv(loc.cam, false, m)
    gl.uniform1f(loc.scale, 1)
    gl.uniform1f(loc.alt, altitude)
    gl.uniform1f(loc.clock, clock)
    gl.uniform1f(loc.flash, hot)
    gl.uniform1f(loc.sunset, s.b?.scene === 'lava' ? 1 : 0.23)
    gl.uniform1i(loc.rotor, 0)
    gl.uniform1i(loc.shade, 1)
    gl.drawArrays(gl.TRIANGLES, 0, start)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniform1i(loc.shade, 0)
    gl.drawArrays(gl.TRIANGLES, 0, start)
    gl.uniform1i(loc.rotor, 1)
    gl.enable(gl.BLEND)
    gl.drawArrays(gl.TRIANGLES, start, count)
    gl.disable(gl.BLEND)
    const k = w / 200
    ctx.save()
    ctx.globalAlpha *= opacity
    ctx.drawImage(surface, x - 154 * k, y - 95 * k, 268 * k, 246 * k)
    ctx.restore()
    frames++
  }
  function software(model, m, x, y, w, clock, alt, opacity) {
    const verts = model.vertices.map(([a, b, c, j]) => {
      if (j) {
        const [, u, v] = model.spinners[j - 1],
          cs = Math.cos(clock),
          sn = Math.sin(clock)
        ;[b, c] = [u + (b - u) * cs - (c - v) * sn, v + (b - u) * sn + (c - v) * cs]
      }
      const h = m[2] * a + m[5] * b + m[8] * c,
        l = m[1] * a + m[4] * b + m[7] * c
      return [m[0] * a + m[3] * b + m[6] * c, 0.512 * l - 0.859 * h, l * 0.859 + h * 0.512, h]
    })
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w / 200, w / 200)
    ctx.globalAlpha *= opacity
    const faces = model.faces
      .map(([a, b, c, rgb]) => [verts[a], verts[b], verts[c], rgb, verts[a][2] + verts[b][2] + verts[c][2]])
      .sort((a, b) => a[4] - b[4])
    ctx.beginPath()
    for (const [a, b, c] of faces) {
      for (const v of [a, b, c]) {
        const ax = v[0] - 0.36 * (v[3] + alt),
          ay = v[1] + 0.859 * (v[3] + alt)
        if (v === a) ctx.moveTo(ax, ay)
        else ctx.lineTo(ax, ay)
      }
      ctx.closePath()
    }
    ctx.fillStyle = '#04151c52'
    ctx.fill()
    for (const [a, b, c, rgb] of faces) {
      const v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
      if (Math.abs(v) < 0.04) continue
      const dz = ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) / v
      const l = 0.84 + 0.23 * Math.tanh(dz)
      const shade =
        'rgb(' + [rgb >> 16, (rgb >> 8) & 255, rgb & 255].map((t) => Math.round(t * l)).join(',') + ')'
      poly([a, b, c], shade, shade, 0.45)
    }
    ctx.restore()
  }
  return {
    draw,
    get status() {
      return { webgl: !!gl, frames, shaderError }
    },
  }
})()
