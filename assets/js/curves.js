// Project the front half of each tubular surface, ordered from back to front.
// The rings and longitudinal lines are generated locally at the display size.
(() => {
  const { sin, cos, PI, hypot } = Math
  const figure = document.querySelector('.art')
  const canvas = figure.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const shapes = [
    {
      name: ['Nudo de trébol', 'Trefoil knot'], radius: .59, angle: -.23, tilt: .54,
      point: t => [(1.78 + .78 * cos(3*t)) * cos(2*t), (1.78 + .78 * cos(3*t)) * sin(2*t), 1.12 * sin(3*t)]
    },
    {
      name: ['Lemniscata', 'Lemniscate'], radius: .71, angle: -.5, tilt: .29,
      point: t => [2.9 * cos(t), 1.42 * sin(2*t), 1.24 * sin(t)]
    },
    {
      name: ['Anillo ondulado', 'Wave ring'], radius: .72, angle: .27, tilt: .88,
      point: t => [2.2 * cos(t), 2.2 * sin(t), .93 * sin(4*t)]
    }
  ]
  let current = 0
  const previous = document.querySelector('#prev')
  const next = document.querySelector('#next')

  function updateText() {
    const en = document.documentElement.lang === 'en'
    document.querySelector('#fig').textContent = String(current + 1).padStart(2,'0')
    document.querySelector('#curve-name').textContent = shapes[current].name[Number(en)]
    previous.setAttribute('aria-label', en ? 'Previous figure' : 'Figura anterior')
    next.setAttribute('aria-label', en ? 'Next figure' : 'Figura siguiente')
  }

  function draw() {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    const density = Math.min(3, Math.max(2, window.devicePixelRatio))
    canvas.width = Math.round(width * density)
    canvas.height = Math.round(height * density)
    const { point, angle, tilt, radius } = shapes[current]
    const count = Math.round(width < 400 ? 155 : 218)
    const sides = width < 400 ? 12 : 16
    const centers = Array.from({length: count}, (_, i) => {
      const [x,y,z] = point(i * 2*PI / count)
      const v = y*cos(tilt) - z*sin(tilt)
      return [x*cos(angle)-v*sin(angle), x*sin(angle)+v*cos(angle), y*sin(tilt)+z*cos(tilt)]
    })
    const rings = centers.map(([x,y,z], i) => {
      const before = centers[(i+count-1)%count]
      const after = centers[(i+1)%count]
      const [dx,dy,dz] = after.map((v,k) => v-before[k])
      const p = hypot(dx, dy), norm = hypot(p, dz)
      return Array.from({length:sides+1}, (_, j) => {
        const a = j * PI / sides
        const nx = (-dy * cos(a) - dx * dz / norm * sin(a)) / p
        const ny = ( dx * cos(a) - dy * dz / norm * sin(a)) / p
        const nz = p / norm * sin(a)
        return [x + radius*nx, y + radius*ny, z + radius*nz, nx, ny, nz]
      })
    })
    const points = rings.flat()
    const bounds = [0,1].map(k => {
      const values = points.map(p => p[k])
      return [Math.min(...values), Math.max(...values)]
    })
    const scale = .955 * Math.min(width/(bounds[0][1]-bounds[0][0]), height/(bounds[1][1]-bounds[1][0]))
    ctx.scale(density,density)
    ctx.translate(width/2 - (bounds[0][1]+bounds[0][0])*scale/2, height/2 - (bounds[1][1]+bounds[1][0])*scale/2)
    ctx.scale(scale,scale)
    const faces = []
    rings.forEach((row,i) => {
      const adjacent = rings[(i+1)%count]
      for (let j=0;j<sides;j++) {
        const pts = [row[j],row[j+1],adjacent[j+1],adjacent[j]]
        faces.push({pts, z: pts.reduce((sum, pt) => sum+pt[2],0)})
      }
    })
    ctx.lineJoin = 'round'
    ctx.lineWidth = (width < 400 ? .63 : .86)/scale
    faces.sort((a,b) => a.z-b.z).forEach(({pts}) => {
      const [x,y,,nx,ny,nz] = pts[0]
      const light = Math.max(0, .85*nz - .31*nx - .53*ny)
      const tint = .18 + .82 * Math.pow(light,.68)
      ctx.fillStyle = 'rgb('+ (21+222*tint) +','+(62+186*tint)+',255)'
      ctx.strokeStyle = '#234beb'
      ctx.beginPath()
      ctx.moveTo(x,y)
      for (let k=1;k<4;k++) ctx.lineTo(pts[k][0],pts[k][1])
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    })
  }
  function step(delta) {
    current = (current + delta + shapes.length) % shapes.length
    updateText()
    draw()
  }
  previous.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  document.addEventListener('locale', updateText)
  updateText()
  figure.hidden = false
  new ResizeObserver(draw).observe(canvas.parentElement)
})()
