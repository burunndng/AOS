"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { X, RotateCcw, Maximize2 } from "lucide-react"
import { useResponsive } from "../../hooks/useResponsive"

// ============================================================================
// AQAL Quadrants Data
// ============================================================================

const AQAL_QUADRANTS = [
  {
    name: "I",
    fullName: "Interior-Individual",
    subtitle: "Subjective",
    colorHex: 0x60a5fa, // Blue
    color: new THREE.Color(0x60a5fa),
    description: "Your inner thoughts, feelings, consciousness, and subjective experience.",
    examples: ["Meditation", "Self-reflection", "Emotions", "Beliefs", "Intentions"],
    thetaStart: Math.PI / 2, // Upper Left
    thetaLength: Math.PI / 2,
  },
  {
    name: "IT",
    fullName: "Exterior-Individual",
    subtitle: "Objective",
    colorHex: 0xfbbf24, // Amber
    color: new THREE.Color(0xfbbf24),
    description: "Observable behaviors, physical body, brain states, and measurable actions.",
    examples: ["Exercise", "Behavior", "Brain activity", "Physical health", "Skills"],
    thetaStart: 0, // Upper Right
    thetaLength: Math.PI / 2,
  },
  {
    name: "WE",
    fullName: "Interior-Collective",
    subtitle: "Intersubjective",
    colorHex: 0x34d399, // Green
    color: new THREE.Color(0x34d399),
    description: "Shared values, culture, relationships, and collective consciousness.",
    examples: ["Community", "Relationships", "Shared meaning", "Culture", "Ethics"],
    thetaStart: Math.PI, // Lower Left
    thetaLength: Math.PI / 2,
  },
  {
    name: "ITS",
    fullName: "Exterior-Collective",
    subtitle: "Interobjective",
    colorHex: 0xf87171, // Red
    color: new THREE.Color(0xf87171),
    description: "Systems, structures, environment, and collective behaviors.",
    examples: ["Social systems", "Technology", "Environment", "Infrastructure", "Ecology"],
    thetaStart: -Math.PI / 2, // Lower Right
    thetaLength: Math.PI / 2,
  },
]

// ============================================================================
// Custom Shader for Volumetric Quadrant Segments
// ============================================================================

const quadrantVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const quadrantFragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uHovered;
  uniform float uOpacity;
  
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  
  void main() {
    // Fresnel edge glow effect
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - abs(dot(viewDirection, vNormal)), 3.0);
    
    // Pulsing glow
    float pulse = sin(uTime * 2.0) * 0.15 + 0.85;
    
    // Energy flow pattern
    float flow = sin(vUv.x * 10.0 + uTime * 3.0) * sin(vUv.y * 10.0 - uTime * 2.0) * 0.1;
    
    // Combine effects
    vec3 glowColor = uColor * (1.0 + fresnel * 2.0 + flow);
    float alpha = (0.3 + fresnel * 0.5 + uHovered * 0.3) * pulse * uOpacity;
    
    gl_FragColor = vec4(glowColor, alpha);
  }
`

// ============================================================================
// Energy Flow Particle System
// ============================================================================

function createEnergyFlowSystem(scene: THREE.Scene, isMobile: boolean = false) {
  const particleCount = isMobile ? 1000 : 2000
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)
  const velocities = new Float32Array(particleCount * 3)
  const sizes = new Float32Array(particleCount)

  for (let i = 0; i < particleCount; i++) {
    // Distribute particles in a torus-like pattern around the center
    const angle = Math.random() * Math.PI * 2
    const radius = 8 + Math.random() * 4
    const height = (Math.random() - 0.5) * 6

    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 1] = height
    positions[i * 3 + 2] = Math.sin(angle) * radius

    // Assign color based on quadrant
    const quadrantIndex = Math.floor((angle + Math.PI) / (Math.PI / 2)) % 4
    const quadrant = AQAL_QUADRANTS[quadrantIndex]
    colors[i * 3] = quadrant.color.r
    colors[i * 3 + 1] = quadrant.color.g
    colors[i * 3 + 2] = quadrant.color.b

    // Orbital velocity
    velocities[i * 3] = -Math.sin(angle) * 0.02
    velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01
    velocities[i * 3 + 2] = Math.cos(angle) * 0.02

    sizes[i] = 0.1 + Math.random() * 0.15
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1))

  const material = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })

  const particles = new THREE.Points(geometry, material)
  scene.add(particles)

  return { particles, velocities, positions }
}

// ============================================================================
// Central Consciousness Sphere
// ============================================================================

function createCentralSphere(scene: THREE.Scene) {
  // Inner core - bright white/cyan
  const coreGeometry = new THREE.IcosahedronGeometry(1.5, 3)
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.9,
  })
  const core = new THREE.Mesh(coreGeometry, coreMaterial)
  scene.add(core)

  // Outer glow sphere
  const glowGeometry = new THREE.IcosahedronGeometry(2, 3)
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0.3,
    side: THREE.BackSide,
  })
  const glow = new THREE.Mesh(glowGeometry, glowMaterial)
  scene.add(glow)

  // Rotating ring
  const ringGeometry = new THREE.TorusGeometry(3, 0.08, 16, 100)
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.6,
  })
  const ring = new THREE.Mesh(ringGeometry, ringMaterial)
  ring.rotation.x = Math.PI / 2
  scene.add(ring)

  // Second ring (perpendicular)
  const ring2 = new THREE.Mesh(ringGeometry.clone(), ringMaterial.clone())
  ring2.rotation.y = Math.PI / 2
  scene.add(ring2)

  // Third ring (tilted)
  const ring3 = new THREE.Mesh(ringGeometry.clone(), ringMaterial.clone())
  ring3.rotation.x = Math.PI / 4
  ring3.rotation.z = Math.PI / 4
  scene.add(ring3)

  return { core, glow, rings: [ring, ring2, ring3] }
}

// ============================================================================
// Quadrant Connection Lines (Energy Bridges)
// ============================================================================

function createConnectionLines(scene: THREE.Scene) {
  const lines: THREE.Line[] = []
  const radius = 10

  // Create lines between adjacent quadrants
  const connections = [
    [0, 1], // I to IT
    [1, 3], // IT to ITS
    [3, 2], // ITS to WE
    [2, 0], // WE to I
  ]

  connections.forEach(([fromIdx, toIdx]) => {
    const fromAngle = AQAL_QUADRANTS[fromIdx].thetaStart + Math.PI / 4
    const toAngle = AQAL_QUADRANTS[toIdx].thetaStart + Math.PI / 4

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.cos(fromAngle) * radius, 0, Math.sin(fromAngle) * radius),
      new THREE.Vector3(0, 2, 0), // Control point - elevated center
      new THREE.Vector3(Math.cos(toAngle) * radius, 0, Math.sin(toAngle) * radius)
    )

    const points = curve.getPoints(50)
    const geometry = new THREE.BufferGeometry().setFromPoints(points)

    // Blend colors from both quadrants
    const material = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
    })

    const line = new THREE.Line(geometry, material)
    scene.add(line)
    lines.push(line)
  })

  return lines
}

// ============================================================================
// Info Modal Component
// ============================================================================

interface QuadrantModalProps {
  quadrant: (typeof AQAL_QUADRANTS)[number] | null
  onClose: () => void
}

function QuadrantModal({ quadrant, onClose }: QuadrantModalProps) {
  if (!quadrant) return null

  const hexColor = `#${quadrant.colorHex.toString(16).padStart(6, "0")}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-md" />

      <div
        className="relative bg-stone-950/90 border-2 rounded-2xl p-8 max-w-lg w-full transform transition-all"
        style={{ borderColor: hexColor, boxShadow: `0 0 80px ${hexColor}40, inset 0 0 40px ${hexColor}10` }}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div
            className="px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase"
            style={{
              backgroundColor: `${hexColor}25`,
              color: hexColor,
              border: `1px solid ${hexColor}50`,
              boxShadow: `0 0 20px ${hexColor}30`,
            }}
          >
            {quadrant.subtitle}
          </div>
        </div>

        <h2
          className="text-6xl font-thin tracking-wider mb-2"
          style={{ color: hexColor, textShadow: `0 0 30px ${hexColor}` }}
        >
          {quadrant.name}
        </h2>
        <p className="text-white/50 text-sm tracking-[0.25em] uppercase mb-8">{quadrant.fullName}</p>

        <p className="text-white/90 text-lg font-light leading-relaxed mb-8">{quadrant.description}</p>

        <div>
          <h3 className="text-white/40 text-xs tracking-widest uppercase mb-4">Key Aspects</h3>
          <div className="flex flex-wrap gap-2">
            {quadrant.examples.map((example, i) => (
              <span
                key={i}
                className="px-4 py-2 rounded-lg text-sm font-medium"
                style={{
                  backgroundColor: `${hexColor}15`,
                  color: hexColor,
                  border: `1px solid ${hexColor}30`,
                }}
              >
                {example}
              </span>
            ))}
          </div>
        </div>

        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: `radial-gradient(circle at 30% 20%, ${hexColor}20 0%, transparent 50%)`,
          }}
        />
      </div>
    </div>
  )
}

// ============================================================================
// Main Visualization Component
// ============================================================================

interface AQALQuadrantsVisualizationProps {
  onClose?: () => void
}

export const AQALQuadrantsVisualization: React.FC<AQALQuadrantsVisualizationProps> = ({ onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const [showHint, setShowHint] = useState(true)
  const [selectedQuadrant, setSelectedQuadrant] = useState<(typeof AQAL_QUADRANTS)[number] | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hoveredQuadrant, setHoveredQuadrant] = useState<string | null>(null)
  const { isMobile } = useResponsive()

  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const animationRef = useRef<number>(0)

  const raycasterRef = useRef(new THREE.Raycaster())
  const mouseRef = useRef(new THREE.Vector2())
  const quadrantMeshesRef = useRef<{ mesh: THREE.Mesh; quadrant: (typeof AQAL_QUADRANTS)[number]; material: THREE.ShaderMaterial }[]>([])

  const resetCamera = useCallback(() => {
    if (controlsRef.current && cameraRef.current) {
      cameraRef.current.position.set(0, 12, 25)
      controlsRef.current.target.set(0, 0, 0)
      controlsRef.current.update()
    }
  }, [])

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return

    if (!isFullscreen) {
      containerRef.current.requestFullscreen?.()
    } else {
      document.exitFullscreen?.()
    }
    setIsFullscreen(!isFullscreen)
  }, [isFullscreen])

  useEffect(() => {
    const hintTimer = setTimeout(() => setShowHint(false), 6000)
    return () => clearTimeout(hintTimer)
  }, [])

  useEffect(() => {
    if (!mountRef.current) return

    const container = mountRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    // Scene Setup
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x040810, 0.012)
    sceneRef.current = scene

    // Camera
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000)
    camera.position.set(0, 12, 25)
    cameraRef.current = camera

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.4
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.minDistance = 15
    controls.maxDistance = 60
    controls.maxPolarAngle = Math.PI * 0.85
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.3
    controlsRef.current = controls

    // ========== STARFIELD ==========
    const starsGeometry = new THREE.BufferGeometry()
    const starsCount = 12000
    const starPositions = new Float32Array(starsCount * 3)
    const starColors = new Float32Array(starsCount * 3)
    const starSizes = new Float32Array(starsCount)

    for (let i = 0; i < starsCount; i++) {
      const radius = 80 + Math.random() * 400
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      starPositions[i * 3 + 2] = radius * Math.cos(phi)

      // Subtle color variation
      const hue = Math.random() * 0.1 + 0.55 // Cyan-blue range
      const color = new THREE.Color().setHSL(hue, 0.3, 0.7 + Math.random() * 0.3)
      starColors[i * 3] = color.r
      starColors[i * 3 + 1] = color.g
      starColors[i * 3 + 2] = color.b

      starSizes[i] = 0.5 + Math.random() * 1.5
    }

    starsGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3))
    starsGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3))

    const stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({
        size: 1.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true,
      })
    )
    scene.add(stars)

    // ========== CENTRAL CONSCIOUSNESS ==========
    const centralElements = createCentralSphere(scene)

    // ========== QUADRANT SEGMENTS (3D Pie Slices) ==========
    const mainGroup = new THREE.Group()
    scene.add(mainGroup)

    const quadrantRadius = 12
    const quadrantHeight = 3
    quadrantMeshesRef.current = []

    AQAL_QUADRANTS.forEach((quadrant) => {
      // Create cylindrical segment geometry
      const segmentGeometry = new THREE.CylinderGeometry(
        quadrantRadius, // top radius
        quadrantRadius, // bottom radius
        quadrantHeight, // height
        32, // radial segments
        1, // height segments
        false, // open ended
        quadrant.thetaStart,
        quadrant.thetaLength
      )

      // Custom shader material
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: quadrant.color },
          uTime: { value: 0 },
          uHovered: { value: 0 },
          uOpacity: { value: 1.0 },
        },
        vertexShader: quadrantVertexShader,
        fragmentShader: quadrantFragmentShader,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      })

      const segment = new THREE.Mesh(segmentGeometry, material)
      segment.rotation.x = Math.PI / 2 // Lay it flat
      mainGroup.add(segment)

      quadrantMeshesRef.current.push({ mesh: segment, quadrant, material })

      // Edge glow rings for each quadrant
      const edgeGeometry = new THREE.TorusGeometry(quadrantRadius, 0.05, 8, 64, quadrant.thetaLength)
      const edgeMaterial = new THREE.MeshBasicMaterial({
        color: quadrant.colorHex,
        transparent: true,
        opacity: 0.8,
      })
      const edge = new THREE.Mesh(edgeGeometry, edgeMaterial)
      edge.rotation.x = Math.PI / 2
      edge.rotation.z = quadrant.thetaStart
      edge.position.y = quadrantHeight / 2 + 0.1
      mainGroup.add(edge)

      // Bottom edge
      const bottomEdge = edge.clone()
      bottomEdge.position.y = -quadrantHeight / 2 - 0.1
      mainGroup.add(bottomEdge)
    })

    // ========== ENERGY FLOW PARTICLES ==========
    const energySystem = createEnergyFlowSystem(scene, isMobile)

    // ========== CONNECTION LINES ==========
    createConnectionLines(scene)

    // ========== AXIS LINES ==========
    const axisMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.25,
    })

    // Horizontal axis (Interior/Exterior)
    const xAxisGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-quadrantRadius * 1.3, 0, 0),
      new THREE.Vector3(quadrantRadius * 1.3, 0, 0),
    ])
    mainGroup.add(new THREE.Line(xAxisGeometry, axisMaterial))

    // Vertical axis (Individual/Collective)  
    const zAxisGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -quadrantRadius * 1.3),
      new THREE.Vector3(0, 0, quadrantRadius * 1.3),
    ])
    mainGroup.add(new THREE.Line(zAxisGeometry, axisMaterial))

    // ========== LIGHTING ==========
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5)
    scene.add(ambientLight)

    // Central light
    const centerLight = new THREE.PointLight(0xffffff, 2, 30)
    centerLight.position.set(0, 5, 0)
    scene.add(centerLight)

    // Quadrant lights
    AQAL_QUADRANTS.forEach((quadrant) => {
      const angle = quadrant.thetaStart + quadrant.thetaLength / 2
      const light = new THREE.PointLight(quadrant.colorHex, 1.5, 25)
      light.position.set(
        Math.cos(angle) * quadrantRadius * 0.7,
        4,
        Math.sin(angle) * quadrantRadius * 0.7
      )
      scene.add(light)
    })

    // ========== MOUSE INTERACTION ==========
    const onMouseMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    }

    const onClick = () => {
      raycasterRef.current.setFromCamera(mouseRef.current, camera)
      const intersects = raycasterRef.current.intersectObjects(
        quadrantMeshesRef.current.map((obj) => obj.mesh)
      )

      if (intersects.length > 0) {
        const clickedObj = quadrantMeshesRef.current.find(
          (obj) => obj.mesh === intersects[0].object
        )
        if (clickedObj) {
          setSelectedQuadrant(clickedObj.quadrant)
          controls.autoRotate = false
        }
      }
    }

    container.addEventListener("mousemove", onMouseMove)
    container.addEventListener("click", onClick)

    // ========== RESIZE HANDLER ==========
    const onResize = () => {
      const newWidth = container.clientWidth
      const newHeight = container.clientHeight
      camera.aspect = newWidth / newHeight
      camera.updateProjectionMatrix()
      renderer.setSize(newWidth, newHeight)
    }

    window.addEventListener("resize", onResize)

    // ========== ANIMATION LOOP ==========
    let time = 0
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate)
      time += 0.016

      controls.update()

      // Update quadrant materials
      raycasterRef.current.setFromCamera(mouseRef.current, camera)
      const intersects = raycasterRef.current.intersectObjects(
        quadrantMeshesRef.current.map((obj) => obj.mesh)
      )

      let newHoveredQuadrant: string | null = null

      quadrantMeshesRef.current.forEach((obj) => {
        obj.material.uniforms.uTime.value = time

        const isHovered = intersects.length > 0 && intersects[0].object === obj.mesh
        if (isHovered) {
          newHoveredQuadrant = obj.quadrant.name
        }

        // Smooth hover transition
        const targetHover = isHovered ? 1 : 0
        obj.material.uniforms.uHovered.value += (targetHover - obj.material.uniforms.uHovered.value) * 0.1
      })

      setHoveredQuadrant(newHoveredQuadrant)

      // Animate central sphere
      centralElements.core.rotation.y += 0.005
      centralElements.core.rotation.x = Math.sin(time * 0.5) * 0.1
      centralElements.glow.scale.setScalar(1 + Math.sin(time * 2) * 0.05)

      centralElements.rings.forEach((ring, i) => {
        ring.rotation.x += 0.002 * (i + 1)
        ring.rotation.y += 0.003 * (i + 1)
      })

      // Animate energy particles
      const positions = energySystem.particles.geometry.attributes.position.array as Float32Array
      for (let i = 0; i < positions.length / 3; i++) {
        const x = positions[i * 3]
        const z = positions[i * 3 + 2]
        const angle = Math.atan2(z, x)
        const radius = Math.sqrt(x * x + z * z)

        const newAngle = angle + 0.003
        positions[i * 3] = Math.cos(newAngle) * radius
        positions[i * 3 + 2] = Math.sin(newAngle) * radius
        positions[i * 3 + 1] += Math.sin(time * 2 + i) * 0.01

        // Keep particles bounded
        if (positions[i * 3 + 1] > 3) positions[i * 3 + 1] = -3
        if (positions[i * 3 + 1] < -3) positions[i * 3 + 1] = 3
      }
      energySystem.particles.geometry.attributes.position.needsUpdate = true

      // Slowly rotate main group for added depth
      mainGroup.rotation.y = Math.sin(time * 0.1) * 0.03

      // Rotate stars very slowly
      stars.rotation.y += 0.00008
      stars.rotation.x += 0.00003

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup
    return () => {
      cancelAnimationFrame(animationRef.current)
      container.removeEventListener("mousemove", onMouseMove)
      container.removeEventListener("click", onClick)
      window.removeEventListener("resize", onResize)
      controls.dispose()
      renderer.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [isMobile])

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden" style={{ background: 'radial-gradient(ellipse at 50% 50%, #0c1929 0%, #060a12 40%, #020305 100%)' }}>
      {/* Ambient nebula glow layers */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 25% 30%, rgba(96, 165, 250, 0.05) 0%, transparent 40%), radial-gradient(circle at 75% 70%, rgba(139, 92, 246, 0.04) 0%, transparent 35%), radial-gradient(circle at 50% 100%, rgba(52, 211, 153, 0.03) 0%, transparent 45%)',
        mixBlendMode: 'screen'
      }} />
      <div ref={mountRef} className="w-full h-full" />

      {/* Control Buttons */}
      <div className="absolute top-4 left-4 flex gap-2">
        {onClose && (
          <button
            onClick={onClose}
            className="p-2.5 bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 rounded-lg text-white/80 hover:text-white transition-all"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        <button
          onClick={resetCamera}
          className="p-2.5 bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 rounded-lg text-white/80 hover:text-white transition-all"
          title="Reset View"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
        <button
          onClick={toggleFullscreen}
          className="p-2.5 bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 rounded-lg text-white/80 hover:text-white transition-all"
          title="Toggle Fullscreen"
        >
          <Maximize2 className="w-5 h-5" />
        </button>
      </div>

      {/* Interaction Hint */}
      {showHint && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-black/60 backdrop-blur-md border border-cyan-500/30 rounded-full text-white/90 text-sm flex items-center gap-2">
          <span className="animate-pulse">◉</span>
          Drag to rotate • Click quadrants to explore • Scroll to zoom
        </div>
      )}

      {/* Title Overlay */}
      <div className="absolute top-4 right-4 text-right">
        <h2
          className="text-3xl md:text-4xl font-extralight tracking-[0.2em] text-white mb-1"
          style={{ textShadow: "0 0 30px rgba(136, 204, 255, 0.6)" }}
        >
          AQAL
        </h2>
        <p className="text-white/50 text-xs tracking-[0.25em] uppercase">All Quadrants • All Levels</p>
      </div>

      {/* Hovered Quadrant Label */}
      {hoveredQuadrant && (
        <div className="absolute bottom-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/20 rounded-lg">
          <p className="text-white/90 text-sm font-medium">
            {AQAL_QUADRANTS.find(q => q.name === hoveredQuadrant)?.fullName}
          </p>
          <p className="text-white/50 text-xs">
            {AQAL_QUADRANTS.find(q => q.name === hoveredQuadrant)?.subtitle}
          </p>
        </div>
      )}

      {/* Quadrant Legend */}
      <div className="absolute left-4 bottom-20 flex flex-col gap-2">
        {AQAL_QUADRANTS.map((q) => {
          const hexColor = `#${q.colorHex.toString(16).padStart(6, "0")}`
          return (
            <div
              key={q.name}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${hoveredQuadrant === q.name ? "bg-white/10" : "bg-black/40"
                }`}
              onClick={() => setSelectedQuadrant(q)}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: hexColor, boxShadow: `0 0 8px ${hexColor}` }}
              />
              <span className="text-white/80 text-xs font-medium tracking-wide">{q.name}</span>
              <span className="text-white/40 text-xs hidden md:inline">• {q.subtitle}</span>
            </div>
          )
        })}
      </div>

      {/* Quadrant Modal */}
      {selectedQuadrant && (
        <QuadrantModal
          quadrant={selectedQuadrant}
          onClose={() => {
            setSelectedQuadrant(null)
            if (controlsRef.current) {
              controlsRef.current.autoRotate = true
            }
          }}
        />
      )}
    </div>
  )
}

export default AQALQuadrantsVisualization
