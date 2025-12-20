"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { X } from "lucide-react"

// ============================================================================
// AQAL Quadrants Data
// ============================================================================

const AQAL_QUADRANTS = [
  {
    name: "I",
    fullName: "Interior-Individual",
    subtitle: "Subjective",
    colorHex: 0x60a5fa, // Blue
    description: "Your inner thoughts, feelings, consciousness, and subjective experience.",
    examples: ["Meditation", "Self-reflection", "Emotions", "Beliefs", "Intentions"],
    position: [-1, 1], // Upper Left
  },
  {
    name: "WE",
    fullName: "Interior-Collective",
    subtitle: "Intersubjective",
    colorHex: 0x34d399, // Green
    description: "Shared values, culture, relationships, and collective consciousness.",
    examples: ["Community", "Relationships", "Shared meaning", "Culture", "Ethics"],
    position: [-1, -1], // Lower Left
  },
  {
    name: "IT",
    fullName: "Exterior-Individual",
    subtitle: "Objective",
    colorHex: 0xfbbf24, // Amber
    description: "Observable behaviors, physical body, brain states, and measurable actions.",
    examples: ["Exercise", "Behavior", "Brain activity", "Physical health", "Skills"],
    position: [1, 1], // Upper Right
  },
  {
    name: "ITS",
    fullName: "Exterior-Collective",
    subtitle: "Interobjective",
    colorHex: 0xf87171, // Red
    description: "Systems, structures, environment, and collective behaviors.",
    examples: ["Social systems", "Technology", "Environment", "Infrastructure", "Ecology"],
    position: [1, -1], // Lower Right
  },
]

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
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

      <div
        className="relative bg-black/90 border rounded-2xl p-8 max-w-lg w-full transform transition-all animate-in fade-in zoom-in-95"
        style={{ borderColor: hexColor, boxShadow: `0 0 60px ${hexColor}30` }}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div
            className="px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase"
            style={{
              backgroundColor: `${hexColor}20`,
              color: hexColor,
              border: `1px solid ${hexColor}40`,
            }}
          >
            {quadrant.subtitle}
          </div>
        </div>

        <h2
          className="text-5xl font-thin tracking-wider mb-1"
          style={{ color: hexColor, textShadow: `0 0 20px ${hexColor}` }}
        >
          {quadrant.name}
        </h2>
        <p className="text-white/50 text-sm tracking-[0.2em] uppercase mb-8">{quadrant.fullName}</p>

        <p className="text-white/90 text-lg font-light leading-relaxed mb-8">{quadrant.description}</p>

        <div>
          <h3 className="text-white/40 text-xs tracking-widest uppercase mb-3">Examples</h3>
          <div className="flex flex-wrap gap-2">
            {quadrant.examples.map((example, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-md text-xs font-medium uppercase tracking-wide"
                style={{
                  backgroundColor: `${hexColor}10`,
                  color: `${hexColor}`,
                  border: `1px solid ${hexColor}20`,
                }}
              >
                {example}
              </span>
            ))}
          </div>
        </div>

        <div
          className="absolute inset-0 rounded-2xl pointer-events-none z-[-1]"
          style={{
            background: `radial-gradient(circle at top right, ${hexColor}15 0%, transparent 60%)`,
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
  const mountRef = useRef<HTMLDivElement>(null)
  const [showHint, setShowHint] = useState(true)
  const [selectedQuadrant, setSelectedQuadrant] = useState<(typeof AQAL_QUADRANTS)[number] | null>(null)

  const raycasterRef = useRef(new THREE.Raycaster())
  const mouseRef = useRef(new THREE.Vector2())
  const clickableObjectsRef = useRef<{ mesh: THREE.Mesh; quadrant: (typeof AQAL_QUADRANTS)[number] }[]>([])

  useEffect(() => {
    const hintTimer = setTimeout(() => setShowHint(false), 8000)
    return () => clearTimeout(hintTimer)
  }, [])

  useEffect(() => {
    if (!mountRef.current) return

    // Scene Setup
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x000000, 0.02)

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    mountRef.current.appendChild(renderer.domElement)

    // --- Starfield Background ---
    const starsGeometry = new THREE.BufferGeometry()
    const starsCount = 8000
    const starPositions = new Float32Array(starsCount * 3)
    const starColors = new Float32Array(starsCount * 3)

    for (let i = 0; i < starsCount; i++) {
      const radius = 100 + Math.random() * 800
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      starPositions[i * 3 + 2] = radius * Math.cos(phi)

      const brightness = 0.5 + Math.random() * 0.5
      starColors[i * 3] = brightness
      starColors[i * 3 + 1] = brightness
      starColors[i * 3 + 2] = brightness
    }

    starsGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3))
    starsGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3))

    const stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({
        size: 1,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
      })
    )
    scene.add(stars)

    // --- Main AQAL Group ---
    const aqalGroup = new THREE.Group()
    scene.add(aqalGroup)

    // --- Create Central Cross (X and Y axes) ---
    const axesMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.5, transparent: true })
    
    // X axis (horizontal)
    const xAxisGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-20, 0, 0),
      new THREE.Vector3(20, 0, 0),
    ])
    const xAxis = new THREE.Line(xAxisGeometry, axesMaterial)
    aqalGroup.add(xAxis)

    // Y axis (vertical)
    const yAxisGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -20, 0),
      new THREE.Vector3(0, 20, 0),
    ])
    const yAxis = new THREE.Line(yAxisGeometry, axesMaterial)
    aqalGroup.add(yAxis)

    // --- Create Quadrant Planes and Labels ---
    const quadrantSize = 18
    const quadrantDepth = 0.5
    const quadrantDistance = 10

    clickableObjectsRef.current = []

    AQAL_QUADRANTS.forEach((quadrant) => {
      const [xSign, ySign] = quadrant.position
      const xPos = xSign * quadrantDistance
      const yPos = ySign * quadrantDistance

      // Create glowing plane for quadrant
      const planeGeometry = new THREE.BoxGeometry(quadrantSize, quadrantSize, quadrantDepth)
      const planeMaterial = new THREE.MeshPhongMaterial({
        color: quadrant.colorHex,
        emissive: quadrant.colorHex,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.4,
        shininess: 100,
      })
      const plane = new THREE.Mesh(planeGeometry, planeMaterial)
      plane.position.set(xPos, yPos, 0)
      aqalGroup.add(plane)

      clickableObjectsRef.current.push({ mesh: plane, quadrant })

      // Create edge outline for plane
      const edgesGeometry = new THREE.EdgesGeometry(planeGeometry)
      const edgesMaterial = new THREE.LineBasicMaterial({ color: quadrant.colorHex, linewidth: 2 })
      const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial)
      edges.position.copy(plane.position)
      aqalGroup.add(edges)

      // Add particle effects around quadrant
      const particlesCount = 200
      const particlesGeometry = new THREE.BufferGeometry()
      const particlePositions = new Float32Array(particlesCount * 3)

      for (let i = 0; i < particlesCount; i++) {
        particlePositions[i * 3] = xPos + (Math.random() - 0.5) * quadrantSize * 1.2
        particlePositions[i * 3 + 1] = yPos + (Math.random() - 0.5) * quadrantSize * 1.2
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10
      }

      particlesGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3))
      const particlesMaterial = new THREE.PointsMaterial({
        color: quadrant.colorHex,
        size: 0.2,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
      })
      const particles = new THREE.Points(particlesGeometry, particlesMaterial)
      aqalGroup.add(particles)
    })

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
    scene.add(ambientLight)

    // Colored lights for each quadrant
    AQAL_QUADRANTS.forEach((quadrant) => {
      const light = new THREE.PointLight(quadrant.colorHex, 2, 50)
      const [xSign, ySign] = quadrant.position
      light.position.set(xSign * quadrantDistance, ySign * quadrantDistance, 10)
      scene.add(light)
    })

    // --- Camera Position ---
    camera.position.z = 45
    camera.position.y = 5

    // --- Mouse Interaction ---
    let mouseX = 0
    let mouseY = 0

    const onMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1

      // Update mouse for raycaster
      mouseRef.current.x = mouseX
      mouseRef.current.y = mouseY
    }

    const onClick = (event: MouseEvent) => {
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1

      raycasterRef.current.setFromCamera(mouseRef.current, camera)
      const intersects = raycasterRef.current.intersectObjects(clickableObjectsRef.current.map((obj) => obj.mesh))

      if (intersects.length > 0) {
        const clickedObject = clickableObjectsRef.current.find((obj) => obj.mesh === intersects[0].object)
        if (clickedObject) {
          setSelectedQuadrant(clickedObject.quadrant)
        }
      }
    }

    window.addEventListener("mousemove", onMouseMove)
    window.addEventListener("click", onClick)

    // --- Resize Handler ---
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener("resize", onResize)

    // --- Animation Loop ---
    let time = 0
    const animate = () => {
      requestAnimationFrame(animate)
      time += 0.01

      // Gentle camera movement based on mouse
      const targetX = mouseX * 10
      const targetY = mouseY * 10
      camera.position.x += (targetX - camera.position.x) * 0.05
      camera.position.y += (targetY + 5 - camera.position.y) * 0.05
      camera.lookAt(scene.position)

      // Rotate entire AQAL group slowly
      aqalGroup.rotation.z = Math.sin(time * 0.1) * 0.05

      // Pulsate quadrant planes
      clickableObjectsRef.current.forEach((obj, i) => {
        const scale = 1 + Math.sin(time * 2 + i) * 0.02
        obj.mesh.scale.set(scale, scale, 1)

        // Update emissive intensity
        const material = obj.mesh.material as THREE.MeshPhongMaterial
        material.emissiveIntensity = 0.3 + Math.sin(time * 3 + i) * 0.1
      })

      // Hover effect
      raycasterRef.current.setFromCamera(mouseRef.current, camera)
      const intersects = raycasterRef.current.intersectObjects(clickableObjectsRef.current.map((obj) => obj.mesh))

      clickableObjectsRef.current.forEach((obj) => {
        const material = obj.mesh.material as THREE.MeshPhongMaterial
        const isHovered = intersects.length > 0 && intersects[0].object === obj.mesh
        material.opacity = isHovered ? 0.7 : 0.4
      })

      // Rotate stars slowly
      stars.rotation.y += 0.0001
      stars.rotation.x += 0.00005

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup
    return () => {
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("click", onClick)
      window.removeEventListener("resize", onResize)
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />

      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-6 left-6 p-3 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/20 rounded-lg text-white transition-all hover:scale-105"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Interaction Hint */}
      {showHint && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-black/60 backdrop-blur-md border border-cyan-400/30 rounded-full text-white text-sm animate-pulse">
          ✨ Click on any quadrant to learn more ✨
        </div>
      )}

      {/* Title Overlay */}
      <div className="absolute top-8 right-8 text-right">
        <h2 className="text-4xl font-thin tracking-widest text-white mb-2" style={{ textShadow: "0 0 20px rgba(96, 165, 250, 0.8)" }}>
          AQAL QUADRANTS
        </h2>
        <p className="text-white/60 text-sm tracking-[0.3em] uppercase">All Quadrants, All Levels</p>
      </div>

      {/* Quadrant Labels */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-2xl font-bold text-blue-400" style={{ textShadow: "0 0 10px rgba(96, 165, 250, 0.8)" }}>
            I
          </div>
          <div className="text-xs text-white/50">Subjective</div>
        </div>
        <div className="absolute top-1/4 right-1/4 transform translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-2xl font-bold text-amber-400" style={{ textShadow: "0 0 10px rgba(251, 191, 36, 0.8)" }}>
            IT
          </div>
          <div className="text-xs text-white/50">Objective</div>
        </div>
        <div className="absolute bottom-1/4 left-1/4 transform -translate-x-1/2 translate-y-1/2 text-center">
          <div className="text-2xl font-bold text-green-400" style={{ textShadow: "0 0 10px rgba(52, 211, 153, 0.8)" }}>
            WE
          </div>
          <div className="text-xs text-white/50">Intersubjective</div>
        </div>
        <div className="absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2 text-center">
          <div className="text-2xl font-bold text-red-400" style={{ textShadow: "0 0 10px rgba(248, 113, 113, 0.8)" }}>
            ITS
          </div>
          <div className="text-xs text-white/50">Interobjective</div>
        </div>
      </div>

      {/* Quadrant Modal */}
      {selectedQuadrant && <QuadrantModal quadrant={selectedQuadrant} onClose={() => setSelectedQuadrant(null)} />}
    </div>
  )
}

export default AQALQuadrantsVisualization
