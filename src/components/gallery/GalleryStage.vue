<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { resolveView } from '@/utils/image'
import { usePhotosStore } from '@/stores/photos'

const props = defineProps({
  photo: { type: Object, default: null },
})
const canvasRef = ref(null)
const loading = ref(false)
const mode = ref('flat')
const photosStore = usePhotosStore()

let renderer
let scene
let camera
let controls
let sphere
let cylinder
let plane
let frame = 0
let token = 0
let activeTexture = null
const pointers = new Map()
let pinchDistance = 0

function textureFromUrl(url) {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(url, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 8
      resolve(texture)
    }, undefined, reject)
  })
}

function setFov(next) {
  camera.fov = THREE.MathUtils.clamp(next, 28, 100)
  camera.updateProjectionMatrix()
}

function applyMode(view, span, aspect) {
  mode.value = view
  sphere.visible = view === 'sphere'
  cylinder.visible = view === 'cylinder'
  plane.visible = view === 'flat'
  controls.enablePan = view === 'flat'
  controls.enableZoom = view === 'flat'
  controls.minAzimuthAngle = -Infinity
  controls.maxAzimuthAngle = Infinity

  if (view === 'flat') {
    plane.scale.set(Math.max(aspect, 0.2), 1, 1)
    camera.position.set(0, 0, 2.4)
    controls.target.set(0, 0, 0)
    controls.minDistance = 0.7
    controls.maxDistance = 6
    controls.minPolarAngle = Math.PI / 2
    controls.maxPolarAngle = Math.PI / 2
    setFov(50)
    return
  }

  camera.position.set(0, 0, 0.1)
  controls.target.set(0, 0, 0)
  controls.minDistance = 0.1
  controls.maxDistance = 0.1
  controls.minPolarAngle = view === 'sphere' ? 0.12 : 0.7
  controls.maxPolarAngle = view === 'sphere' ? Math.PI - 0.12 : Math.PI - 0.7
  if (view === 'cylinder') {
    const limit = Math.max(0.2, span / 2 - 0.35)
    controls.minAzimuthAngle = -limit
    controls.maxAzimuthAngle = limit
  }
  setFov(70)
  controls.update()
}

function replaceCylinder(span, texture) {
  if (cylinder) {
    scene.remove(cylinder)
    cylinder.geometry.dispose()
    cylinder.material.dispose()
  }
  const geometry = new THREE.CylinderGeometry(10, 10, 14, 96, 1, true, -span / 2 - Math.PI / 2, span)
  const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide })
  cylinder = new THREE.Mesh(geometry, material)
  scene.add(cylinder)
}

function showTexture(photo, texture) {
  if (activeTexture && activeTexture !== texture) activeTexture.dispose()
  activeTexture = texture
  const { view, span } = resolveView(photo)
  const aspect = (photo.width || 1) / Math.max(1, photo.height || 1)
  if (view === 'sphere') sphere.material.map = texture
  if (view === 'flat') plane.material.map = texture
  sphere.material.needsUpdate = true
  plane.material.needsUpdate = true
  if (view === 'cylinder') replaceCylinder(span, texture)
  applyMode(view, span, aspect)
}

async function loadPhoto(photo) {
  const current = ++token
  if (!photo) return
  loading.value = true
  const url = await photosStore.urlFor(photo.id, 'full')
  if (current !== token) return
  if (!url) {
    loading.value = false
    return
  }
  const texture = await textureFromUrl(url)
  if (current !== token) {
    texture.dispose()
    return
  }
  showTexture(photo, texture)
  loading.value = false
}

function reset() {
  if (!props.photo) return
  showTexture(props.photo, activeTexture)
}

function pointerDistance() {
  const points = [...pointers.values()]
  const dx = points[0].x - points[1].x
  const dy = points[0].y - points[1].y
  return Math.hypot(dx, dy)
}

function onWheel(event) {
  if (mode.value === 'flat') return
  event.preventDefault()
  setFov(camera.fov + event.deltaY * 0.03)
}

function onPointerDown(event) {
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  if (pointers.size === 2) {
    pinchDistance = pointerDistance()
    controls.enabled = false
  }
}

function onPointerMove(event) {
  if (!pointers.has(event.pointerId)) return
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  if (pointers.size < 2 || mode.value === 'flat') return
  const next = pointerDistance()
  setFov(camera.fov + (pinchDistance - next) * 0.06)
  pinchDistance = next
}

function onPointerUp(event) {
  pointers.delete(event.pointerId)
  if (pointers.size < 2) controls.enabled = true
}

function resize() {
  const parent = canvasRef.value?.parentElement
  const width = parent?.clientWidth || 1
  const height = parent?.clientHeight || 1
  camera.aspect = width / Math.max(height, 1)
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)
}

function loop() {
  frame = requestAnimationFrame(loop)
  controls.update()
  renderer.render(scene, camera)
}

let observer
onMounted(() => {
  const canvas = canvasRef.value
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x090a0c)
  camera = new THREE.PerspectiveCamera(70, 1, 0.01, 100)
  controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.rotateSpeed = -0.35
  controls.screenSpacePanning = true
  controls.touches.ONE = THREE.TOUCH.ROTATE
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN

  sphere = new THREE.Mesh(
    new THREE.SphereGeometry(10, 64, 40).scale(-1, 1, 1),
    new THREE.MeshBasicMaterial({ side: THREE.FrontSide }),
  )
  plane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ side: THREE.FrontSide }),
  )
  cylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(10, 10, 14, 32, 1, true),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide }),
  )
  sphere.visible = false
  plane.visible = false
  cylinder.visible = false
  scene.add(sphere, plane, cylinder)

  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)
  canvas.addEventListener('contextmenu', (event) => event.preventDefault())
  observer = new ResizeObserver(resize)
  observer.observe(canvas.parentElement)
  resize()
  if (props.photo) loadPhoto(props.photo)
  loop()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  controls?.dispose()
  activeTexture?.dispose()
  renderer?.dispose()
  scene?.traverse((object) => {
    if (object.geometry) object.geometry.dispose()
    if (object.material) object.material.dispose()
  })
})

watch(() => props.photo?.id, () => {
  if (renderer && props.photo) loadPhoto(props.photo)
})

defineExpose({ reset, mode })
</script>

<template>
  <div class="stage">
    <canvas ref="canvasRef" role="img" aria-label="预览画面" />
    <p v-if="loading" class="loading">正在打开照片</p>
    <slot />
  </div>
</template>

<style scoped>
.stage { position: relative; width: 100%; height: 100%; background: #090a0c; }
canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.loading {
  position: absolute;
  top: 18px;
  left: 18px;
  margin: 0;
  color: var(--muted);
}
</style>
