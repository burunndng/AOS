"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { X } from "lucide-react"

// ============================================================================
// Sacred Geometry Data - Metatron's Cube & Platonic Solids
// ============================================================================

// Golden ratio for sacred proportions
const PHI = (1 + Math.sqrt(5)) / 2
const INV_PHI = 1 / PHI

// Sacred colors inspired by chakra energy centers and cosmic themes
const SACRED_COLORS = [
  new THREE.Color(0xff006e), // Root - Deep Magenta
  new THREE.Color(0xff5400), // Sacral - Orange
  new THREE.Color(0xffbd00), // Solar - Gold
  new THREE.Color(0x06ffa5), // Heart - Emerald
  new THREE.Color(0x00d9ff), // Throat - Cyan
  new THREE.Color(0x8b5cf6), // Third Eye - Violet
  new THREE.Color(0xffffff), // Crown - White/Diamond
]

function getInterpolatedSacredColor(t: number): THREE.Color {
  const clampedT = Math.max(0, Math.min(1, t))
  const colorIndex = clampedT * (SACRED_COLORS.length - 1)
  const lowerIndex = Math.floor(colorIndex)
  const upperIndex = Math.min(lowerIndex + 1, SACRED_COLORS.length - 1)
  const colorT = colorIndex - lowerIndex

  const lowerColor = SACRED_COLORS[lowerIndex]
  const upperColor = SACRED_COLORS[upperIndex]

  return new THREE.Color().copy(lowerColor).lerp(upperColor, colorT)
}

// ============================================================================
// Info Modal Component
// ============================================================================

interface InfoModalProps {
  onClose: () => void
}

function InfoModal({ onClose }: InfoModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

      <div
        className="relative bg-black/90 border border-violet-500/30 rounded-2xl p-8 max-w-2xl w-full transform transition-all animate-in fade-in zoom-in-95"
        style={{ boxShadow: "0 0 60px rgba(139, 92, 246, 0.3)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div
            className="px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase"
            style={{
              backgroundColor: "rgba(139, 92, 246, 0.2)",
              color: "#8b5cf6",
              border: "1px solid rgba(139, 92, 246, 0.4)",
            }}
          >
            Sacred Geometry
          </div>
        </div>

        <h2
          className="text-5xl font-thin tracking-wider mb-2"
          style={{ color: "#8b5cf6", textShadow: "0 0 20px #8b5cf6" }}
        >
          Metatron's Cube
        </h2>
        <p className="text-white/50 text-sm tracking-[0.2em] uppercase mb-6">The Blueprint of Creation</p>

        <div className="space-y-6">
          <p className="text-white/90 text-lg font-light leading-relaxed">
            Metatron's Cube is a sacred geometric figure that contains all five Platonic solids, representing the
            fundamental patterns of creation in the universe. Named after Archangel Metatron, it symbolizes the flow of
            energy throughout the cosmos.
          </p>

          <div className="p-4 rounded-lg bg-white/5 border border-white/10">
            <h3 className="text-white/40 text-xs tracking-widest uppercase mb-3">The Five Platonic Solids</h3>
            <div className="space-y-2 text-white/70 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-violet-400">▸</span>
                <div>
                  <strong className="text-white/90">Tetrahedron</strong> (Fire) - 4 faces, represents balance and
                  stability
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-cyan-400">▸</span>
                <div>
                  <strong className="text-white/90">Cube</strong> (Earth) - 6 faces, represents grounding and
                  structure
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400">▸</span>
                <div>
                  <strong className="text-white/90">Octahedron</strong> (Air) - 8 faces, represents harmony and
                  integration
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-amber-400">▸</span>
                <div>
                  <strong className="text-white/90">Icosahedron</strong> (Water) - 20 faces, represents flow and
                  transformation
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-pink-400">▸</span>
                <div>
                  <strong className="text-white/90">Dodecahedron</strong> (Ether) - 12 faces, represents the cosmos
                  and higher consciousness
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-br from-violet-500/10 to-cyan-500/10 border border-violet-500/20">
            <h3 className="text-white/40 text-xs tracking-widest uppercase mb-2">Symbolism</h3>
            <p className="text-white/80 italic font-serif text-sm">
              "Metatron's Cube maps the inner and outer worlds, revealing that the patterns within the atom mirror the
              patterns of the cosmos. It is the geometric foundation of all matter and consciousness."
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              "Unity",
              "Balance",
              "Creation",
              "Transformation",
              "Sacred Order",
              "Cosmic Harmony",
              "Divine Blueprint",
            ].map((concept, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-md text-xs font-medium uppercase tracking-wide"
                style={{
                  backgroundColor: "rgba(139, 92, 246, 0.1)",
                  color: "#8b5cf6",
                  border: "1px solid rgba(139, 92, 246, 0.2)",
                }}
              >
                {concept}
              </span>
            ))}
          </div>
        </div>

        <div
          className="absolute inset-0 rounded-2xl pointer-events-none z-[-1]"
          style={{
            background: "radial-gradient(circle at top right, rgba(139, 92, 246, 0.15) 0%, transparent 60%)",
          }}
        />
      </div>
    </div>
  )
}

// ============================================================================
// Main Visualization Component
// ============================================================================

interface SacredGeometryVisualizationProps {
  onClose?: () => void
}

export const SacredGeometryVisualization: React.FC<SacredGeometryVisualizationProps> = ({ onClose }) => {
  const mountRef = useRef<HTMLDivElement>(null)
  const [showHint, setShowHint] = useState(true)
  const [showInfo, setShowInfo] = useState(false)

  useEffect(() => {
    const hintTimer = setTimeout(() => setShowHint(false), 8000)
    return () => clearTimeout(hintTimer)
  }, [])

  useEffect(() => {
    if (!mountRef.current) return

    // Scene Setup
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x000000, 0.015)

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.3
    mountRef.current.appendChild(renderer.domElement)

    // --- Starfield Background ---
    const starsGeometry = new THREE.BufferGeometry()
    const starsCount = 10000
    const starPositions = new Float32Array(starsCount * 3)
    const starColors = new Float32Array(starsCount * 3)

    for (let i = 0; i < starsCount; i++) {
      const radius = 100 + Math.random() * 900
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      starPositions[i * 3 + 2] = radius * Math.cos(phi)

      // Color stars with sacred colors
      const colorT = Math.random()
      const color = getInterpolatedSacredColor(colorT)
      starColors[i * 3] = color.r
      starColors[i * 3 + 1] = color.g
      starColors[i * 3 + 2] = color.b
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
      })
    )
    scene.add(stars)

    // --- Metatron's Cube Main Group ---
    const metatronGroup = new THREE.Group()
    scene.add(metatronGroup)

    // --- Create 13 Spheres (Fruit of Life pattern) ---
    const sphereRadius = 2
    const sphereGeometry = new THREE.SphereGeometry(sphereRadius, 32, 32)
    const spheres: THREE.Mesh[] = []

    // Center sphere
    const centerSphere = new THREE.Mesh(
      sphereGeometry,
      new THREE.MeshPhongMaterial({
        color: SACRED_COLORS[6],
        emissive: SACRED_COLORS[6],
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.7,
        shininess: 100,
      })
    )
    metatronGroup.add(centerSphere)
    spheres.push(centerSphere)

    // 6 surrounding spheres in hexagonal pattern
    const hexRadius = 4
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6
      const sphere = new THREE.Mesh(
        sphereGeometry,
        new THREE.MeshPhongMaterial({
          color: SACRED_COLORS[i % SACRED_COLORS.length],
          emissive: SACRED_COLORS[i % SACRED_COLORS.length],
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.6,
          shininess: 100,
        })
      )
      sphere.position.x = Math.cos(angle) * hexRadius
      sphere.position.y = Math.sin(angle) * hexRadius
      metatronGroup.add(sphere)
      spheres.push(sphere)
    }

    // 6 outer spheres
    const outerRadius = 8
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6 + Math.PI / 6
      const sphere = new THREE.Mesh(
        sphereGeometry,
        new THREE.MeshPhongMaterial({
          color: SACRED_COLORS[(i + 3) % SACRED_COLORS.length],
          emissive: SACRED_COLORS[(i + 3) % SACRED_COLORS.length],
          emissiveIntensity: 0.3,
          transparent: true,
          opacity: 0.5,
          shininess: 100,
        })
      )
      sphere.position.x = Math.cos(angle) * outerRadius
      sphere.position.y = Math.sin(angle) * outerRadius
      metatronGroup.add(sphere)
      spheres.push(sphere)
    }

    // --- Create connecting lines (Metatron's Cube edges) ---
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      linewidth: 2,
    })

    // Connect all spheres to each other
    for (let i = 0; i < spheres.length; i++) {
      for (let j = i + 1; j < spheres.length; j++) {
        const points = [spheres[i].position, spheres[j].position]
        const geometry = new THREE.BufferGeometry().setFromPoints(points)
        const line = new THREE.Line(geometry, lineMaterial)
        metatronGroup.add(line)
      }
    }

    // --- Create Platonic Solids (wireframes) ---
    const platonicGroup = new THREE.Group()
    metatronGroup.add(platonicGroup)

    // Cube
    const cubeGeometry = new THREE.BoxGeometry(6, 6, 6)
    const cubeEdges = new THREE.EdgesGeometry(cubeGeometry)
    const cube = new THREE.LineSegments(
      cubeEdges,
      new THREE.LineBasicMaterial({ color: SACRED_COLORS[1], transparent: true, opacity: 0.6 })
    )
    platonicGroup.add(cube)

    // Tetrahedron
    const tetraGeometry = new THREE.TetrahedronGeometry(7)
    const tetraEdges = new THREE.EdgesGeometry(tetraGeometry)
    const tetra = new THREE.LineSegments(
      tetraEdges,
      new THREE.LineBasicMaterial({ color: SACRED_COLORS[0], transparent: true, opacity: 0.5 })
    )
    platonicGroup.add(tetra)

    // Octahedron
    const octaGeometry = new THREE.OctahedronGeometry(6)
    const octaEdges = new THREE.EdgesGeometry(octaGeometry)
    const octa = new THREE.LineSegments(
      octaEdges,
      new THREE.LineBasicMaterial({ color: SACRED_COLORS[2], transparent: true, opacity: 0.5 })
    )
    platonicGroup.add(octa)

    // Icosahedron
    const icoGeometry = new THREE.IcosahedronGeometry(6.5)
    const icoEdges = new THREE.EdgesGeometry(icoGeometry)
    const ico = new THREE.LineSegments(
      icoEdges,
      new THREE.LineBasicMaterial({ color: SACRED_COLORS[3], transparent: true, opacity: 0.5 })
    )
    platonicGroup.add(ico)

    // Dodecahedron
    const dodecaGeometry = new THREE.DodecahedronGeometry(6.2)
    const dodecaEdges = new THREE.EdgesGeometry(dodecaGeometry)
    const dodeca = new THREE.LineSegments(
      dodecaEdges,
      new THREE.LineBasicMaterial({ color: SACRED_COLORS[4], transparent: true, opacity: 0.5 })
    )
    platonicGroup.add(dodeca)

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3)
    scene.add(ambientLight)

    // Multiple colored lights
    SACRED_COLORS.forEach((color, i) => {
      const light = new THREE.PointLight(color.getHex(), 1.5, 100)
      const angle = (i * Math.PI * 2) / SACRED_COLORS.length
      light.position.set(Math.cos(angle) * 30, Math.sin(angle) * 30, 15)
      scene.add(light)
    })

    // --- Particle System (Energy Flow) ---
    const particlesGeometry = new THREE.BufferGeometry()
    const particlesCount = 1000
    const particlePositions = new Float32Array(particlesCount * 3)
    const particleVelocities: THREE.Vector3[] = []

    for (let i = 0; i < particlesCount; i++) {
      const radius = 15 + Math.random() * 10
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      particlePositions[i * 3 + 2] = radius * Math.cos(phi) - 5

      particleVelocities.push(
        new THREE.Vector3((Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02)
      )
    }

    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3))

    const particles = new THREE.Points(
      particlesGeometry,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.15,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
      })
    )
    scene.add(particles)

    // --- Camera Position ---
    camera.position.z = 35
    camera.position.y = 0

    // --- Mouse Interaction ---
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0

    const onMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1
    }

    window.addEventListener("mousemove", onMouseMove)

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

      // Smooth camera follow mouse
      targetX = mouseX * 5
      targetY = mouseY * 5
      camera.position.x += (targetX - camera.position.x) * 0.05
      camera.position.y += (targetY - camera.position.y) * 0.05
      camera.lookAt(scene.position)

      // Rotate Metatron's Cube
      metatronGroup.rotation.x = Math.sin(time * 0.3) * 0.2
      metatronGroup.rotation.y += 0.002
      metatronGroup.rotation.z = Math.cos(time * 0.2) * 0.1

      // Pulsate spheres
      spheres.forEach((sphere, i) => {
        const scale = 1 + Math.sin(time * 2 + i * 0.5) * 0.1
        sphere.scale.set(scale, scale, scale)

        // Update emissive intensity
        const material = sphere.material as THREE.MeshPhongMaterial
        material.emissiveIntensity = 0.3 + Math.sin(time * 3 + i) * 0.2
      })

      // Rotate platonic solids at different speeds
      platonicGroup.rotation.x += 0.003
      platonicGroup.rotation.y += 0.005
      platonicGroup.rotation.z += 0.002

      // Animate particles
      const positions = particles.geometry.attributes.position.array as Float32Array
      for (let i = 0; i < particlesCount; i++) {
        const i3 = i * 3
        positions[i3] += particleVelocities[i].x
        positions[i3 + 1] += particleVelocities[i].y
        positions[i3 + 2] += particleVelocities[i].z

        // Reset particles if they go too far
        const dist = Math.sqrt(positions[i3] ** 2 + positions[i3 + 1] ** 2 + positions[i3 + 2] ** 2)
        if (dist > 30) {
          const radius = 15
          const theta = Math.random() * Math.PI * 2
          const phi = Math.acos(2 * Math.random() - 1)
          positions[i3] = radius * Math.sin(phi) * Math.cos(theta)
          positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
          positions[i3 + 2] = radius * Math.cos(phi)
        }
      }
      particles.geometry.attributes.position.needsUpdate = true

      // Slowly rotate stars
      stars.rotation.y += 0.0001
      stars.rotation.x += 0.00005

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup
    return () => {
      window.removeEventListener("mousemove", onMouseMove)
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

      {/* Info Button */}
      <button
        onClick={() => setShowInfo(true)}
        className="absolute top-6 right-6 px-4 py-2 bg-violet-600/20 hover:bg-violet-600/40 backdrop-blur-md border border-violet-400/30 rounded-lg text-white text-sm font-medium transition-all hover:scale-105"
        style={{ textShadow: "0 0 10px rgba(139, 92, 246, 0.5)" }}
      >
        ⚛ About Sacred Geometry
      </button>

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
        <div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-black/60 backdrop-blur-md border border-violet-400/30 rounded-full text-white text-sm animate-pulse"
          style={{ textShadow: "0 0 10px rgba(139, 92, 246, 0.8)" }}
        >
          ✨ Move your mouse to interact with the sacred geometry ✨
        </div>
      )}

      {/* Title Overlay */}
      <div className="absolute bottom-8 right-8 text-right">
        <h2
          className="text-4xl font-thin tracking-widest text-white mb-2"
          style={{ textShadow: "0 0 20px rgba(139, 92, 246, 0.8)" }}
        >
          METATRON'S CUBE
        </h2>
        <p className="text-white/60 text-sm tracking-[0.3em] uppercase">The Blueprint of Creation</p>
      </div>

      {/* Info Modal */}
      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
    </div>
  )
}

export default SacredGeometryVisualization
