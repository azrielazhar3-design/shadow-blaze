"use client"

import { useState, useEffect, useCallback } from 'react'
import { 
  Home, 
  Zap, 
  Wrench, 
  User,
  Target, 
  Monitor, 
  Gauge, 
  Cpu,
  Smartphone,
  Grid3X3,
  Crosshair,
  Sliders,
  Info,
  LogOut,
  Check,
  ChevronRight,
  Shield,
  Flame,
  Eye,
  Hand,
  Move,
  Focus,
  Maximize,
  RefreshCw,
  Layers,
  Activity,
  Fingerprint,
  Rocket,
  Heart,
  Users,
  X,
  Play,
  Settings,
  HelpCircle,
  MessageCircle,
  Crown,
  Sparkles,
  CircleDot,
  Circle,
  Palette,
  SlidersHorizontal,
  Minus,
  Plus
} from 'lucide-react'

// ============================================
// TYPES
// ============================================
type Screen = 'splash' | 'login' | 'app'
type Tab = 'home' | 'feature' | 'tools' | 'profile'
type FeatureCategory = 'aim' | 'display' | 'performance' | 'tools'

interface Feature {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  enabled: boolean
  fungsi?: string
  informasi?: string
  detailMode?: string
  caraKerja?: string
}

interface DeviceInfo {
  brand: string
  model: string
  androidVersion: string
  screenSize: string
  ram: string
  tier: 'low' | 'mid' | 'high'
}

// ============================================
// ANDROID BRIDGE & DEVICE DETECTION
// ============================================
declare global {
  interface Window {
    AndroidBridge?: {
      applyDisplayProfile: (profile: string) => void
      launchApp: (packageName: string) => void
      getDeviceInfo: () => string
      requestOverlayPermission: () => boolean
      enableSystemOverlay: (enabled: boolean) => void
    }
  }
}

// Smart Resolution Profile Logic
function getDisplayProfile(device: DeviceInfo): string {
  const brand = device.brand.toLowerCase()
  const ram = parseInt(device.ram) || 4
  
  // Low-end device detection
  if (ram <= 3 || device.tier === 'low') {
    return 'lite_smooth'
  }
  
  // Mid-range OPPO/Vivo/Xiaomi
  if ((brand.includes('oppo') || brand.includes('vivo') || brand.includes('xiaomi') || 
       brand.includes('redmi') || brand.includes('realme')) && device.tier === 'mid') {
    return 'smooth_vision'
  }
  
  // High-end devices
  if (device.tier === 'high' || ram >= 8) {
    return 'shadow_performance'
  }
  
  // Default to smooth vision
  return 'smooth_vision'
}

function applyResolutionProfile(profile: string): boolean {
  // Check if Android Bridge is available
  if (typeof window !== 'undefined' && window.AndroidBridge?.applyDisplayProfile) {
    window.AndroidBridge.applyDisplayProfile(profile)
    return true
  }
  
  // Web simulation mode - store in localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('shadowblaze_display_profile', profile)
  }
  return false
}

function launchApp(packageName: string): boolean {
  if (typeof window !== 'undefined' && window.AndroidBridge?.launchApp) {
    window.AndroidBridge.launchApp(packageName)
    return true
  }
  return false
}

// Detect device info (simulated for web)
function detectDeviceInfo(): DeviceInfo {
  if (typeof window === 'undefined') {
    return { brand: 'Unknown', model: 'Unknown', androidVersion: 'N/A', screenSize: 'N/A', ram: '4 GB', tier: 'mid' }
  }
  
  const ua = navigator.userAgent
  let brand = 'Unknown'
  let model = 'Device'
  let tier: 'low' | 'mid' | 'high' = 'mid'
  
  // Detect brand from user agent
  if (ua.includes('SM-')) { brand = 'Samsung'; model = ua.match(/SM-[A-Z0-9]+/)?.[0] || 'Galaxy' }
  else if (ua.includes('Xiaomi') || ua.includes('Redmi')) { brand = 'Xiaomi'; model = 'Redmi Device' }
  else if (ua.includes('OPPO')) { brand = 'OPPO'; model = 'OPPO Device' }
  else if (ua.includes('vivo')) { brand = 'vivo'; model = 'vivo Device' }
  else if (ua.includes('realme')) { brand = 'realme'; model = 'realme Device' }
  else if (ua.includes('ASUS')) { brand = 'ASUS'; model = 'ROG Phone'; tier = 'high' }
  else if (ua.includes('OnePlus')) { brand = 'OnePlus'; model = 'OnePlus Device'; tier = 'high' }
  else if (ua.includes('iPhone') || ua.includes('iPad')) { brand = 'Apple'; model = 'iOS Device'; tier = 'high' }
  else if (ua.includes('Pixel')) { brand = 'Google'; model = 'Pixel'; tier = 'high' }
  
  // Detect Android version
  const androidMatch = ua.match(/Android\s([0-9.]+)/)
  const androidVersion = androidMatch ? androidMatch[1] : 'N/A'
  
  // Screen size
  const screenSize = `${window.screen.width} x ${window.screen.height}`
  
  // RAM estimation (navigator.deviceMemory is limited)
  const deviceMemory = (navigator as { deviceMemory?: number }).deviceMemory
  const ram = deviceMemory ? `${deviceMemory} GB` : '4 GB'
  
  // Tier based on memory
  if (deviceMemory) {
    if (deviceMemory <= 2) tier = 'low'
    else if (deviceMemory <= 4) tier = 'mid'
    else tier = 'high'
  }
  
  return { brand, model, androidVersion, screenSize, ram, tier }
}

// ============================================
// CROSSHAIR TYPES & CONFIG
// ============================================
type CrosshairStyle = 'dot' | 'circle' | 'tactical' | 'dynamic' | 'sniper' | 'rog'
type CrosshairColor = 'purple' | 'cyan' | 'white' | 'red'

interface CrosshairSettings {
  enabled: boolean
  style: CrosshairStyle
  color: CrosshairColor
  size: number
  opacity: number
}

const CROSSHAIR_COLORS: Record<CrosshairColor, { name: string; value: string; glow: string }> = {
  purple: { name: 'Neon Purple', value: '#a855f7', glow: 'rgba(168, 85, 247, 0.6)' },
  cyan: { name: 'Cyan', value: '#22d3ee', glow: 'rgba(34, 211, 238, 0.6)' },
  white: { name: 'White', value: '#ffffff', glow: 'rgba(255, 255, 255, 0.6)' },
  red: { name: 'Red', value: '#ef4444', glow: 'rgba(239, 68, 68, 0.6)' },
}

const CROSSHAIR_STYLES: { id: CrosshairStyle; name: string }[] = [
  { id: 'dot', name: 'Dot' },
  { id: 'circle', name: 'Circle' },
  { id: 'tactical', name: 'Tactical' },
  { id: 'dynamic', name: 'Dynamic' },
  { id: 'sniper', name: 'Sniper' },
  { id: 'rog', name: 'ROG Style' },
]

// Check if running in APK mode with overlay permission
function hasOverlayPermission(): boolean {
  return typeof window !== 'undefined' && !!window.AndroidBridge?.requestOverlayPermission
}

function enableSystemOverlay(enabled: boolean): boolean {
  if (typeof window !== 'undefined' && window.AndroidBridge?.enableSystemOverlay) {
    window.AndroidBridge.enableSystemOverlay(enabled)
    return true
  }
  return false
}

// ============================================
// MAIN APP COMPONENT
// ============================================
export default function ShadowBlazeApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash')
  const [currentTab, setCurrentTab] = useState<Tab>('home')
  const [loginError, setLoginError] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  
  // Device info
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    brand: 'Detecting...', model: 'Detecting...', androidVersion: 'N/A', screenSize: 'N/A', ram: '4 GB', tier: 'mid'
  })
  
  // Feature states
  const [featureCategory, setFeatureCategory] = useState<FeatureCategory>('aim')
  const [processingFeature, setProcessingFeature] = useState<string | null>(null)
  const [processingProgress, setProcessingProgress] = useState(0)
  const [featureDetailModal, setFeatureDetailModal] = useState<Feature | null>(null)
  const [launchModal, setLaunchModal] = useState(false)
  const [smartProfileModal, setSmartProfileModal] = useState(false)
  
  // Crosshair state
  const [crosshairSettings, setCrosshairSettings] = useState<CrosshairSettings>({
    enabled: false,
    style: 'tactical',
    color: 'purple',
    size: 24,
    opacity: 100
  })
  
  // Features data
  const [aimFeatures, setAimFeatures] = useState<Feature[]>([
    { 
      id: 'headtrick-extreme', 
      name: 'HeadTrick Extreme', 
      description: 'Membantu agar aim accuracy tepat',
      icon: <Target className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan akurasi bidikan ke area kepala',
      informasi: 'Fitur ini mengoptimalkan sensitivitas dan respons sentuhan untuk bidikan presisi',
      detailMode: 'Touch Enhancement Mode',
      caraKerja: 'Menganalisis pola sentuhan dan menyesuaikan sensitivitas secara real-time'
    },
    { 
      id: 'drag-headshot', 
      name: 'Drag Headshot', 
      description: 'Membantu mempermudah drag agar lebih mudah headshot',
      icon: <Hand className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan kontrol drag untuk headshot',
      informasi: 'Mengoptimalkan gerakan drag dengan smoothing algorithm',
      detailMode: 'Drag Optimization Mode',
      caraKerja: 'Menstabilkan gerakan drag dengan filter input dan smoothing'
    },
    { 
      id: 'stabil-aim', 
      name: 'Stabil Aim', 
      description: 'Membantu agar aim lebih stabil',
      icon: <Shield className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Menstabilkan bidikan saat bergerak',
      informasi: 'Mengurangi goyangan dan getaran saat membidik',
      detailMode: 'Stability Enhancement',
      caraKerja: 'Menggunakan algoritma stabilisasi untuk mengurangi input noise'
    },
    { 
      id: 'easy-precision', 
      name: 'Easy Precision', 
      description: 'Membantu meningkatkan akurasi',
      icon: <Focus className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan presisi keseluruhan',
      informasi: 'Mengoptimalkan sensitivitas dan touch response',
      detailMode: 'Precision Enhancement',
      caraKerja: 'Kalibrasi otomatis berdasarkan pola bermain pengguna'
    },
    { 
      id: 'aim-tracking', 
      name: 'Aim Tracking', 
      description: 'Pelacakan target yang lebih smooth',
      icon: <Eye className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan kemampuan tracking musuh',
      informasi: 'Mengoptimalkan respons saat mengikuti target bergerak',
      detailMode: 'Tracking Enhancement',
      caraKerja: 'Adaptive sensitivity berdasarkan kecepatan gerakan'
    },
    { 
      id: 'touch-reflex', 
      name: 'Touch Reflex', 
      description: 'Respons sentuhan lebih cepat',
      icon: <Fingerprint className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Mempercepat respons input sentuhan',
      informasi: 'Mengurangi input lag untuk reaksi lebih cepat',
      detailMode: 'Reflex Enhancement',
      caraKerja: 'Optimisasi touch sampling rate dan input processing'
    },
    { 
      id: 'flick-response', 
      name: 'Flick Response', 
      description: 'Flick shot lebih responsif',
      icon: <Zap className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan respons flick shot',
      informasi: 'Mengoptimalkan gerakan cepat untuk flick shot',
      detailMode: 'Flick Enhancement',
      caraKerja: 'Dynamic sensitivity scaling untuk gerakan cepat'
    },
  ])
  
  const [displayFeatures, setDisplayFeatures] = useState<Feature[]>([
    { 
      id: 'smart-resolution', 
      name: 'Smart Resolution', 
      description: 'Optimasi resolusi otomatis',
      icon: <Maximize className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Mengatur resolusi display secara otomatis',
      informasi: 'Mendeteksi perangkat dan menerapkan profil terbaik',
      detailMode: 'Auto Profile Selection',
      caraKerja: 'Analisis hardware dan pemilihan profil display optimal'
    },
    { 
      id: 'fps-boost', 
      name: 'FPS Boost', 
      description: 'Tingkatkan frame rate',
      icon: <Rocket className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan frame rate game',
      informasi: 'Mengoptimalkan rendering untuk FPS lebih tinggi',
      detailMode: 'Performance Mode',
      caraKerja: 'Mengatur prioritas GPU dan memory allocation'
    },
    { 
      id: 'refresh-sync', 
      name: 'Refresh Sync', 
      description: 'Sinkronisasi refresh rate',
      icon: <RefreshCw className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Sinkronisasi refresh rate dengan frame rate',
      informasi: 'Mengurangi screen tearing dan stuttering',
      detailMode: 'VSync Optimization',
      caraKerja: 'Adaptive sync untuk pengalaman visual mulus'
    },
    { 
      id: 'visual-enhancer', 
      name: 'Visual Enhancer', 
      description: 'Peningkatan visual game',
      icon: <Sparkles className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan kualitas visual',
      informasi: 'Mengoptimalkan warna, kontras, dan ketajaman',
      detailMode: 'Visual Enhancement',
      caraKerja: 'Post-processing untuk visual lebih tajam'
    },
    { 
      id: 'display-calibration', 
      name: 'Display Calibration', 
      description: 'Kalibrasi layar otomatis',
      icon: <Monitor className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Kalibrasi display untuk gaming',
      informasi: 'Mengatur brightness, gamma, dan color profile',
      detailMode: 'Calibration Mode',
      caraKerja: 'Auto-calibration berdasarkan kondisi pencahayaan'
    },
  ])
  
  const [performanceFeatures, setPerformanceFeatures] = useState<Feature[]>([
    { 
      id: 'smooth-mode', 
      name: 'Smooth Mode', 
      description: 'Mode performa halus',
      icon: <Layers className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Menghaluskan performa keseluruhan',
      informasi: 'Mengoptimalkan resource allocation',
      detailMode: 'Smooth Performance',
      caraKerja: 'Balancing CPU/GPU load untuk performa konsisten'
    },
    { 
      id: 'frame-stability', 
      name: 'Frame Stability', 
      description: 'Stabilisasi frame rate',
      icon: <Activity className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Menstabilkan frame rate',
      informasi: 'Mengurangi frame drop dan stuttering',
      detailMode: 'Frame Lock Mode',
      caraKerja: 'Dynamic frame pacing dan buffer management'
    },
    { 
      id: 'motion-sync', 
      name: 'Motion Sync', 
      description: 'Sinkronisasi gerakan',
      icon: <Move className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Sinkronisasi input dengan display',
      informasi: 'Mengurangi input lag visual',
      detailMode: 'Low Latency Mode',
      caraKerja: 'Optimisasi render pipeline untuk latency minimal'
    },
    { 
      id: 'touch-sampling', 
      name: 'Touch Sampling', 
      description: 'Optimasi sampling sentuhan',
      icon: <Fingerprint className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Meningkatkan touch sampling rate',
      informasi: 'Input lebih responsif dan akurat',
      detailMode: 'High Sampling Mode',
      caraKerja: 'Mengoptimalkan touch driver dan polling rate'
    },
    { 
      id: 'smart-boost', 
      name: 'Smart Boost', 
      description: 'Boost performa cerdas',
      icon: <Flame className="w-6 h-6" />, 
      enabled: false,
      fungsi: 'Boost performa saat dibutuhkan',
      informasi: 'Meningkatkan clock speed saat game intensif',
      detailMode: 'Dynamic Boost',
      caraKerja: 'Adaptive performance scaling berdasarkan workload'
    },
  ])

  // Detect device on mount
  useEffect(() => {
    const info = detectDeviceInfo()
    setDeviceInfo(info)
  }, [])

  // Splash screen timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentScreen('login')
    }, 2500)
    return () => clearTimeout(timer)
  }, [])

  // Handle login
  const handleLogin = () => {
    if (username === 'ZyrlX' && password === 'Trial') {
      setLoginError(false)
      setCurrentScreen('app')
    } else {
      setLoginError(true)
    }
  }

  // Handle logout
  const handleLogout = () => {
    setCurrentScreen('login')
    setUsername('')
    setPassword('')
    setCurrentTab('home')
  }

  // Toggle feature with processing animation
  const toggleFeature = useCallback((featureId: string, category: FeatureCategory) => {
    const setFeatures = category === 'aim' ? setAimFeatures : 
                       category === 'display' ? setDisplayFeatures : 
                       setPerformanceFeatures
    
    const features = category === 'aim' ? aimFeatures : 
                    category === 'display' ? displayFeatures : 
                    performanceFeatures

    const feature = features.find(f => f.id === featureId)
    if (!feature) return

    if (!feature.enabled) {
      // Show processing popup
      setProcessingFeature(featureId)
      setProcessingProgress(0)
      
      const interval = setInterval(() => {
        setProcessingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            setTimeout(() => {
              setProcessingFeature(null)
              
              // Special handling for Smart Resolution
              if (featureId === 'smart-resolution') {
                const profile = getDisplayProfile(deviceInfo)
                applyResolutionProfile(profile)
                setSmartProfileModal(true)
                setTimeout(() => setSmartProfileModal(false), 2000)
              }
              
              setFeatures(prev => prev.map(f => 
                f.id === featureId ? { ...f, enabled: true } : f
              ))
            }, 500)
            return 100
          }
          return prev + 5
        })
      }, 50)
    } else {
      setFeatures(prev => prev.map(f => 
        f.id === featureId ? { ...f, enabled: false } : f
      ))
    }
  }, [aimFeatures, displayFeatures, performanceFeatures, deviceInfo])

  // Get current features based on category
  const getCurrentFeatures = () => {
    switch (featureCategory) {
      case 'aim': return aimFeatures
      case 'display': return displayFeatures
      case 'performance': return performanceFeatures
      default: return []
    }
  }

  // Handle launch game
  const handleLaunchGame = () => {
    const launched = launchApp('com.dts.freefireth')
    if (!launched) {
      setLaunchModal(true)
    }
  }

  return (
    <div className="min-h-screen max-w-md mx-auto relative overflow-hidden">
      {/* Splash Screen */}
      {currentScreen === 'splash' && <SplashScreen />}
      
      {/* Login Screen */}
      {currentScreen === 'login' && (
        <LoginScreen
          username={username}
          password={password}
          setUsername={setUsername}
          setPassword={setPassword}
          loginError={loginError}
          onLogin={handleLogin}
        />
      )}
      
      {/* Main App */}
      {currentScreen === 'app' && (
        <div className="min-h-screen pb-20">
          {/* Content based on tab */}
          {currentTab === 'home' && <HomeScreen deviceInfo={deviceInfo} />}
          {currentTab === 'feature' && (
            <FeatureScreen
              category={featureCategory}
              setCategory={setFeatureCategory}
              features={getCurrentFeatures()}
              toggleFeature={toggleFeature}
              onInfoClick={setFeatureDetailModal}
              onLaunchGame={handleLaunchGame}
              deviceInfo={deviceInfo}
            />
          )}
          {currentTab === 'tools' && (
            <ToolsScreen 
              deviceInfo={deviceInfo} 
              crosshairSettings={crosshairSettings}
              setCrosshairSettings={setCrosshairSettings}
            />
          )}
          {currentTab === 'profile' && (
            <ProfileScreen
              deviceInfo={deviceInfo}
              onLogout={handleLogout}
            />
          )}
          
          {/* Bottom Navigation */}
          <BottomNav currentTab={currentTab} setCurrentTab={setCurrentTab} />
        </div>
      )}
      
      {/* Processing Popup */}
      {processingFeature && (
        <ProcessingPopup progress={processingProgress} />
      )}
      
      {/* Feature Detail Modal */}
      {featureDetailModal && (
        <FeatureDetailModal 
          feature={featureDetailModal} 
          onClose={() => setFeatureDetailModal(null)}
          onApply={() => {
            toggleFeature(featureDetailModal.id, featureCategory)
            setFeatureDetailModal(null)
          }}
        />
      )}
      
      {/* Launch Game Modal */}
      {launchModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card rounded-2xl p-6 max-w-xs w-full text-center neon-border animate-fade-in-up">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-orange-500/30 to-red-500/30 flex items-center justify-center">
              <Info className="w-8 h-8 text-orange-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Web Mode</h3>
            <p className="text-sm text-purple-300/70 mb-4">
              Game launch only available in APK mode. Please install the APK version to use this feature.
            </p>
            <button
              onClick={() => setLaunchModal(false)}
              className="px-6 py-2 glass-button rounded-xl text-white font-bold"
            >
              OK
            </button>
          </div>
        </div>
      )}
      
      {/* Smart Profile Modal */}
      {smartProfileModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card rounded-2xl p-6 max-w-xs w-full text-center neon-border animate-fade-in-up">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">SMART DISPLAY PROFILE ACTIVATED</h3>
            <p className="text-sm text-purple-300/70">
              Display profile optimized for your device
            </p>
          </div>
        </div>
      )}
      
      {/* Crosshair Overlay - Always visible when enabled */}
      {crosshairSettings.enabled && (
        <CrosshairOverlay settings={crosshairSettings} />
      )}
    </div>
  )
}

// ============================================
// SPLASH SCREEN
// ============================================
function SplashScreen() {
  const [loadingProgress, setLoadingProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 2
      })
    }, 40)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-gradient-to-r from-purple-600/20 to-blue-600/20 blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-purple-500/10 blur-[80px] animate-pulse" style={{ animationDelay: '0.5s' }} />
      </div>
      
      {/* Hologram rings */}
      <div className="relative mb-8">
        <div className="w-40 h-40 rounded-full border-2 border-purple-500/30 animate-ring-rotate" style={{ animationDuration: '8s' }}>
          <div className="absolute inset-2 rounded-full border border-blue-400/40 animate-ring-rotate" style={{ animationDuration: '6s', animationDirection: 'reverse' }}>
            <div className="absolute inset-2 rounded-full border border-purple-400/50 animate-ring-pulse" />
          </div>
        </div>
        
        {/* Center logo glow */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center animate-pulse-glow">
            <Flame className="w-10 h-10 text-white" />
          </div>
        </div>
      </div>
      
      {/* Logo text */}
      <div className="text-center mb-8 z-10">
        <h1 className="text-3xl font-black tracking-wider mb-1 animate-logo-glow">
          <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
            SHADOW BLAZE
          </span>
        </h1>
        <p className="text-sm text-purple-300/80 tracking-[0.3em] font-medium">
          NEXT GEN OPTIMIZER
        </p>
      </div>
      
      {/* Loading bar */}
      <div className="w-64 z-10">
        <div className="h-1 bg-purple-900/50 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 via-blue-400 to-purple-500 rounded-full transition-all duration-100 ease-out"
            style={{ width: `${loadingProgress}%` }}
          />
        </div>
        <p className="text-center text-xs text-purple-300/60 mt-3 tracking-widest">
          INITIALIZING ENGINE...
        </p>
      </div>
    </div>
  )
}

// ============================================
// LOGIN SCREEN
// ============================================
interface LoginScreenProps {
  username: string
  password: string
  setUsername: (value: string) => void
  setPassword: (value: string) => void
  loginError: boolean
  onLogin: () => void
}

function LoginScreen({ username, password, setUsername, setPassword, loginError, onLogin }: LoginScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[120px]" />
      
      {/* Login Card */}
      <div className="w-full max-w-sm glass-card rounded-2xl p-6 relative overflow-hidden animate-fade-in-up">
        {/* Card glow border */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/20 via-transparent to-blue-500/20 pointer-events-none" />
        
        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-purple-500/50 rounded-tl-2xl" />
        <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-blue-500/50 rounded-br-2xl" />
        
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center neon-glow">
            <Flame className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
            SHADOW BLAZE
          </h2>
          <p className="text-xs text-purple-400/60 tracking-widest mt-1">SECURE ACCESS</p>
        </div>
        
        {/* Form */}
        <div className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-purple-900/20 border border-purple-500/30 rounded-xl text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/50 transition-all"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onLogin()}
              className="w-full px-4 py-3 bg-purple-900/20 border border-purple-500/30 rounded-xl text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/50 transition-all"
            />
          </div>
          
          {/* Error message */}
          {loginError && (
            <div className="text-center py-2 animate-fade-in-up">
              <p className="text-red-400 font-bold tracking-wider text-sm">ACCESS DENIED</p>
            </div>
          )}
          
          {/* Login button */}
          <button
            onClick={onLogin}
            className="w-full py-3.5 glass-button rounded-xl text-white font-bold tracking-wider hover:opacity-90 transition-all active:scale-[0.98] neon-glow"
          >
            ACCESS SYSTEM
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================
// HOME SCREEN
// ============================================
function HomeScreen({ deviceInfo }: { deviceInfo: DeviceInfo }) {
  return (
    <div className="p-4 space-y-4 animate-fade-in-up">
      {/* Header */}
      <div className="text-center pt-4 pb-2">
        <h1 className="text-2xl font-black tracking-wider">
          <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
            SHADOW BLAZE
          </span>
        </h1>
        <p className="text-xs text-purple-400/70 tracking-[0.2em] mt-1">NEXT GEN OPTIMIZER</p>
      </div>
      
      {/* Status Cards Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatusCard icon={<Smartphone className="w-5 h-5" />} label="Device Status" value="DETECTED" color="green" />
        <StatusCard icon={<Cpu className="w-5 h-5" />} label="Smart Engine" value="ACTIVE" color="blue" />
        <StatusCard icon={<Gauge className="w-5 h-5" />} label="Performance" value="98%" color="purple" />
        <StatusCard icon={<Shield className="w-5 h-5" />} label="Stability" value="99%" color="cyan" />
      </div>
      
      {/* Device Info Card */}
      <div className="glass-card rounded-xl p-4 neon-border">
        <h3 className="text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
          <Smartphone className="w-4 h-4" />
          DEVICE INFORMATION
        </h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-purple-400/60 text-xs">Brand</p>
            <p className="text-white font-semibold">{deviceInfo.brand}</p>
          </div>
          <div>
            <p className="text-purple-400/60 text-xs">Model</p>
            <p className="text-white font-semibold">{deviceInfo.model}</p>
          </div>
          <div>
            <p className="text-purple-400/60 text-xs">Android Version</p>
            <p className="text-white font-semibold">{deviceInfo.androidVersion}</p>
          </div>
          <div>
            <p className="text-purple-400/60 text-xs">Screen Size</p>
            <p className="text-white font-semibold">{deviceInfo.screenSize}</p>
          </div>
          <div>
            <p className="text-purple-400/60 text-xs">RAM</p>
            <p className="text-white font-semibold">{deviceInfo.ram}</p>
          </div>
          <div>
            <p className="text-purple-400/60 text-xs">Tier</p>
            <p className={`font-semibold capitalize ${
              deviceInfo.tier === 'high' ? 'text-green-400' : 
              deviceInfo.tier === 'mid' ? 'text-blue-400' : 'text-orange-400'
            }`}>{deviceInfo.tier}-end</p>
          </div>
        </div>
      </div>
      
      {/* Action Cards */}
      <div className="space-y-3">
        <ActionCard
          icon={<Rocket className="w-6 h-6" />}
          title="Next Level Optimization"
          description="Unlock maximum performance"
          buttonText="OPTIMIZE"
          isInternal
        />
      </div>
      
      {/* System Overview */}
      <div className="glass-card rounded-xl p-4 neon-border">
        <h3 className="text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4" />
          SYSTEM OVERVIEW
        </h3>
        <div className="space-y-3">
          <ProgressBar label="CPU Usage" value={45} />
          <ProgressBar label="Memory" value={62} />
          <ProgressBar label="GPU Load" value={38} />
          <ProgressBar label="Network" value={78} />
        </div>
      </div>
    </div>
  )
}

// ============================================
// FEATURE SCREEN
// ============================================
interface FeatureScreenProps {
  category: FeatureCategory
  setCategory: (cat: FeatureCategory) => void
  features: Feature[]
  toggleFeature: (id: string, cat: FeatureCategory) => void
  onInfoClick: (feature: Feature) => void
  onLaunchGame: () => void
  deviceInfo: DeviceInfo
}

function FeatureScreen({ category, setCategory, features, toggleFeature, onInfoClick, onLaunchGame }: FeatureScreenProps) {
  const categories: { id: FeatureCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'aim', label: 'AIM', icon: <Target className="w-4 h-4" /> },
    { id: 'display', label: 'DISPLAY', icon: <Monitor className="w-4 h-4" /> },
    { id: 'performance', label: 'PERFORMANCE', icon: <Gauge className="w-4 h-4" /> },
    { id: 'tools', label: 'TOOLS', icon: <Wrench className="w-4 h-4" /> },
  ]

  return (
    <div className="p-4 animate-fade-in-up">
      {/* Header */}
      <div className="text-center pt-4 pb-4">
        <h2 className="text-xl font-bold text-white">FEATURES</h2>
        <p className="text-xs text-purple-400/70 mt-1">Enhance your gameplay</p>
      </div>
      
      {/* Category Pills */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              category === cat.id
                ? 'bg-gradient-to-r from-purple-600 to-blue-500 text-white neon-glow'
                : 'glass-card text-purple-300 hover:bg-purple-800/30'
            }`}
          >
            {cat.icon}
            {cat.label}
          </button>
        ))}
      </div>
      
      {/* AIM ASSISTANCE Section - Show for aim category */}
      {category === 'aim' && (
        <div className="mb-4">
          <h3 className="text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
            <Target className="w-4 h-4" />
            AIM ASSISTANCE
          </h3>
        </div>
      )}
      
      {/* Features List - Big Cards */}
      <div className="space-y-3">
        {features.map((feature, index) => (
          <FeatureCard
            key={feature.id}
            feature={feature}
            index={index}
            onToggle={() => toggleFeature(feature.id, category)}
            onInfo={() => onInfoClick(feature)}
          />
        ))}
      </div>
      
      {/* DPI & Resolution Settings - Show for display category */}
      {category === 'display' && (
        <div className="mt-4 space-y-3">
          <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2">
            <Settings className="w-4 h-4" />
            DPI & RESOLUTION SETTINGS
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button className="glass-card rounded-xl p-4 text-left hover:bg-purple-800/20 transition-all active:scale-[0.98]">
              <CircleDot className="w-6 h-6 text-purple-400 mb-2" />
              <p className="font-semibold text-white text-sm">Set DPI</p>
              <p className="text-xs text-purple-400/60">Adjust display density</p>
            </button>
            <button className="glass-card rounded-xl p-4 text-left hover:bg-purple-800/20 transition-all active:scale-[0.98]">
              <Maximize className="w-6 h-6 text-purple-400 mb-2" />
              <p className="font-semibold text-white text-sm">Set Resolution</p>
              <p className="text-xs text-purple-400/60">Change screen resolution</p>
            </button>
          </div>
        </div>
      )}
      
      {/* Launch Game Section - Show for tools category */}
      {category === 'tools' && (
        <div className="mt-4 space-y-3">
          <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2">
            <Play className="w-4 h-4" />
            LAUNCH GAME
          </h3>
          <div className="glass-card rounded-xl p-4 neon-border">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <Flame className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-white">Free Fire</h4>
                <p className="text-xs text-purple-400/60 font-mono">com.dts.freefireth</p>
              </div>
              <button
                onClick={onLaunchGame}
                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg text-white text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-all active:scale-95"
              >
                <Play className="w-4 h-4" />
                LAUNCH
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Feature Card Component
function FeatureCard({ feature, index, onToggle, onInfo }: {
  feature: Feature
  index: number
  onToggle: () => void
  onInfo: () => void
}) {
  return (
    <div
      className="glass-card rounded-xl p-4 neon-border animate-fade-in-up"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
          feature.enabled 
            ? 'bg-gradient-to-br from-purple-600 to-blue-500 neon-glow' 
            : 'bg-purple-900/40'
        }`}>
          <span className="text-white">{feature.icon}</span>
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-bold text-white text-sm">{feature.name}</h4>
            <button
              onClick={onInfo}
              className="w-7 h-7 rounded-lg bg-purple-900/40 flex items-center justify-center text-purple-300 hover:bg-purple-800/60 transition-all"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-purple-400/70 mb-3">{feature.description}</p>
          
          {/* Toggle Row */}
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold ${feature.enabled ? 'text-green-400' : 'text-purple-400/60'}`}>
              {feature.enabled ? 'ACTIVE' : 'INACTIVE'}
            </span>
            <button
              onClick={onToggle}
              className={`gaming-toggle ${feature.enabled ? 'active' : ''}`}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Feature Detail Modal
function FeatureDetailModal({ feature, onClose, onApply }: {
  feature: Feature
  onClose: () => void
  onApply: () => void
}) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card rounded-2xl p-5 max-w-sm w-full neon-border animate-fade-in-up max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              feature.enabled 
                ? 'bg-gradient-to-br from-purple-600 to-blue-500' 
                : 'bg-purple-900/40'
            }`}>
              <span className="text-white">{feature.icon}</span>
            </div>
            <div>
              <h3 className="font-bold text-white">{feature.name}</h3>
              <span className={`text-xs font-semibold ${feature.enabled ? 'text-green-400' : 'text-purple-400/60'}`}>
                {feature.enabled ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-purple-900/40 flex items-center justify-center text-purple-300 hover:bg-red-500/30 hover:text-red-400 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Info Sections */}
        <div className="space-y-4">
          <InfoSection title="FUNGSI" content={feature.fungsi || '-'} />
          <InfoSection title="INFORMASI" content={feature.informasi || '-'} />
          <InfoSection title="DETAIL MODE" content={feature.detailMode || '-'} />
          <InfoSection title="CARA KERJA" content={feature.caraKerja || '-'} />
        </div>
        
        {/* Apply Button */}
        <button
          onClick={onApply}
          className="w-full mt-5 py-3 glass-button rounded-xl text-white font-bold tracking-wider hover:opacity-90 transition-all active:scale-[0.98] neon-glow"
        >
          {feature.enabled ? 'NONAKTIFKAN FITUR' : 'TERAPKAN FITUR'}
        </button>
      </div>
    </div>
  )
}

function InfoSection({ title, content }: { title: string; content: string }) {
  return (
    <div className="glass-card rounded-lg p-3">
      <p className="text-xs text-purple-400/70 font-bold mb-1">{title}</p>
      <p className="text-sm text-white">{content}</p>
    </div>
  )
}

// ============================================
// TOOLS SCREEN
// ============================================
interface ToolsScreenProps {
  deviceInfo: DeviceInfo
  crosshairSettings: CrosshairSettings
  setCrosshairSettings: React.Dispatch<React.SetStateAction<CrosshairSettings>>
}

function ToolsScreen({ deviceInfo, crosshairSettings, setCrosshairSettings }: ToolsScreenProps) {
  const [crosshairPanelOpen, setCrosshairPanelOpen] = useState(false)

  const tools = [
    { id: 'device-info', name: 'Device Info', icon: <Smartphone className="w-6 h-6" />, description: 'View device specifications' },
    { id: 'hud-layout', name: 'HUD Layout', icon: <Grid3X3 className="w-6 h-6" />, description: 'Customize HUD position' },
    { id: 'sensitivity-preset', name: 'Sensitivity Preset', icon: <Sliders className="w-6 h-6" />, description: 'Pre-configured settings' },
  ]

  const toggleCrosshair = () => {
    const newEnabled = !crosshairSettings.enabled
    setCrosshairSettings(prev => ({ ...prev, enabled: newEnabled }))
    // Try to enable system overlay for APK mode
    enableSystemOverlay(newEnabled)
  }

  return (
    <div className="p-4 animate-fade-in-up">
      {/* Header */}
      <div className="text-center pt-4 pb-4">
        <h2 className="text-xl font-bold text-white">TOOLS</h2>
        <p className="text-xs text-purple-400/70 mt-1">Advanced configuration</p>
      </div>
      
      {/* CROSSHAIR PRO Section */}
      <div className="glass-card rounded-xl p-4 neon-border mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
              crosshairSettings.enabled 
                ? 'bg-gradient-to-br from-purple-600 to-blue-500 neon-glow' 
                : 'bg-purple-900/40'
            }`}>
              <Crosshair className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white flex items-center gap-2">
                CROSSHAIR PRO
                {crosshairSettings.enabled && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-bold">
                    ACTIVE
                  </span>
                )}
              </h3>
              <p className="text-xs text-purple-400/70">ROG-style gaming crosshair</p>
            </div>
          </div>
          <button
            onClick={toggleCrosshair}
            className={`gaming-toggle ${crosshairSettings.enabled ? 'active' : ''}`}
          />
        </div>
        
        {/* Game Overlay Active Indicator */}
        {crosshairSettings.enabled && (
          <div className="flex items-center gap-2 mb-4 p-2 rounded-lg bg-green-500/10 border border-green-500/30">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400 font-bold tracking-wider">GAME OVERLAY ACTIVE</span>
          </div>
        )}
        
        {/* Crosshair Settings Toggle */}
        <button
          onClick={() => setCrosshairPanelOpen(!crosshairPanelOpen)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-purple-900/30 hover:bg-purple-800/40 transition-all"
        >
          <span className="text-sm text-purple-300 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            Crosshair Settings
          </span>
          <ChevronRight className={`w-4 h-4 text-purple-400 transition-transform ${crosshairPanelOpen ? 'rotate-90' : ''}`} />
        </button>
        
        {/* Expanded Settings Panel */}
        {crosshairPanelOpen && (
          <div className="mt-4 space-y-4 animate-fade-in-up">
            {/* Live Preview Box */}
            <div className="rounded-xl bg-gradient-to-br from-purple-900/40 to-slate-900/60 p-4 border border-purple-500/20">
              <p className="text-[10px] text-purple-400/70 text-center mb-3 tracking-wider">LIVE PREVIEW</p>
              <div className="relative w-full h-32 rounded-lg bg-black/50 flex items-center justify-center overflow-hidden">
                {/* Grid background */}
                <div className="absolute inset-0 opacity-20" style={{
                  backgroundImage: 'linear-gradient(rgba(168, 85, 247, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(168, 85, 247, 0.3) 1px, transparent 1px)',
                  backgroundSize: '20px 20px'
                }} />
                {/* Preview Crosshair */}
                <CrosshairPreview settings={crosshairSettings} />
              </div>
            </div>
            
            {/* Crosshair Style */}
            <div>
              <p className="text-xs text-purple-400/70 mb-2 flex items-center gap-2">
                <Target className="w-3 h-3" />
                Crosshair Style
              </p>
              <div className="grid grid-cols-3 gap-2">
                {CROSSHAIR_STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setCrosshairSettings(prev => ({ ...prev, style: style.id }))}
                    className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                      crosshairSettings.style === style.id
                        ? 'bg-gradient-to-r from-purple-600 to-blue-500 text-white'
                        : 'bg-purple-900/30 text-purple-300 hover:bg-purple-800/40'
                    }`}
                  >
                    {style.name}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Crosshair Color */}
            <div>
              <p className="text-xs text-purple-400/70 mb-2 flex items-center gap-2">
                <Palette className="w-3 h-3" />
                Crosshair Color
              </p>
              <div className="flex gap-2">
                {(Object.keys(CROSSHAIR_COLORS) as CrosshairColor[]).map((colorKey) => (
                  <button
                    key={colorKey}
                    onClick={() => setCrosshairSettings(prev => ({ ...prev, color: colorKey }))}
                    className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
                      crosshairSettings.color === colorKey
                        ? 'bg-purple-800/40 ring-2 ring-purple-500/50'
                        : 'bg-purple-900/20 hover:bg-purple-800/30'
                    }`}
                  >
                    <div 
                      className="w-6 h-6 rounded-full" 
                      style={{ 
                        backgroundColor: CROSSHAIR_COLORS[colorKey].value,
                        boxShadow: crosshairSettings.color === colorKey ? `0 0 12px ${CROSSHAIR_COLORS[colorKey].glow}` : 'none'
                      }} 
                    />
                    <span className="text-[10px] text-purple-300">{CROSSHAIR_COLORS[colorKey].name}</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Crosshair Size */}
            <div>
              <p className="text-xs text-purple-400/70 mb-2 flex items-center gap-2">
                <Maximize className="w-3 h-3" />
                Crosshair Size: {crosshairSettings.size}px
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCrosshairSettings(prev => ({ ...prev, size: Math.max(12, prev.size - 4) }))}
                  className="w-8 h-8 rounded-lg bg-purple-900/40 flex items-center justify-center text-purple-300 hover:bg-purple-800/50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 h-2 bg-purple-900/30 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all"
                    style={{ width: `${((crosshairSettings.size - 12) / 36) * 100}%` }}
                  />
                </div>
                <button
                  onClick={() => setCrosshairSettings(prev => ({ ...prev, size: Math.min(48, prev.size + 4) }))}
                  className="w-8 h-8 rounded-lg bg-purple-900/40 flex items-center justify-center text-purple-300 hover:bg-purple-800/50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Crosshair Opacity */}
            <div>
              <p className="text-xs text-purple-400/70 mb-2 flex items-center gap-2">
                <Eye className="w-3 h-3" />
                Crosshair Opacity: {crosshairSettings.opacity}%
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCrosshairSettings(prev => ({ ...prev, opacity: Math.max(20, prev.opacity - 10) }))}
                  className="w-8 h-8 rounded-lg bg-purple-900/40 flex items-center justify-center text-purple-300 hover:bg-purple-800/50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 h-2 bg-purple-900/30 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all"
                    style={{ width: `${crosshairSettings.opacity}%` }}
                  />
                </div>
                <button
                  onClick={() => setCrosshairSettings(prev => ({ ...prev, opacity: Math.min(100, prev.opacity + 10) }))}
                  className="w-8 h-8 rounded-lg bg-purple-900/40 flex items-center justify-center text-purple-300 hover:bg-purple-800/50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* APK Mode Notice */}
            {!hasOverlayPermission() && (
              <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/30">
                <p className="text-xs text-orange-300">
                  <strong>Web Mode:</strong> Crosshair overlay simulated inside app only. Install APK version for system-wide overlay.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Tools Grid */}
      <div className="grid grid-cols-2 gap-3">
        {tools.map((tool, index) => (
          <button
            key={tool.id}
            className="glass-card rounded-xl p-4 text-left hover:bg-purple-800/20 transition-all active:scale-[0.98] animate-fade-in-up neon-border"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600/40 to-blue-500/40 flex items-center justify-center mb-3 text-purple-300">
              {tool.icon}
            </div>
            <h3 className="font-semibold text-white text-sm mb-1">{tool.name}</h3>
            <p className="text-xs text-purple-400/60">{tool.description}</p>
          </button>
        ))}
      </div>
      
      {/* Quick Device Info */}
      <div className="glass-card rounded-xl p-4 mt-4 neon-border">
        <h3 className="text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
          <Info className="w-4 h-4" />
          QUICK DEVICE INFO
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-purple-400/70">Device</span>
            <span className="text-white font-semibold">{deviceInfo.brand} {deviceInfo.model}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-purple-400/70">Screen</span>
            <span className="text-white font-semibold">{deviceInfo.screenSize}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-purple-400/70">RAM</span>
            <span className="text-white font-semibold">{deviceInfo.ram}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// PROFILE SCREEN
// ============================================
function ProfileScreen({ deviceInfo, onLogout }: { deviceInfo: DeviceInfo; onLogout: () => void }) {
  const whatsappUrl = 'https://whatsapp.com/channel/0029Vb6tzRA5Ejy2PwFRFZ28'

  return (
    <div className="p-4 animate-fade-in-up">
      {/* Header */}
      <div className="text-center pt-4 pb-4">
        <h2 className="text-xl font-bold text-white">PROFILE</h2>
        <p className="text-xs text-purple-400/70 mt-1">Your account</p>
      </div>
      
      {/* User Profile Card */}
      <div className="glass-card rounded-xl p-5 neon-border mb-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center neon-glow">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">ZyrlX</h3>
            <p className="text-sm text-purple-400/70">Premium User</p>
            <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Active License
            </p>
          </div>
        </div>
      </div>
      
      {/* App Version */}
      <div className="glass-card rounded-xl p-4 mb-3 neon-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600/40 to-blue-500/40 flex items-center justify-center">
            <Flame className="w-5 h-5 text-purple-300" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Shadow Blaze</p>
            <p className="text-xs text-purple-400/60">Version 2.0.0</p>
          </div>
        </div>
      </div>
      
      {/* Device Info Summary */}
      <div className="glass-card rounded-xl p-4 mb-3 neon-border">
        <h4 className="text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
          <Smartphone className="w-4 h-4" />
          DEVICE
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-purple-400/70">Brand</span>
            <span className="text-white">{deviceInfo.brand}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-purple-400/70">Model</span>
            <span className="text-white">{deviceInfo.model}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-purple-400/70">RAM</span>
            <span className="text-white">{deviceInfo.ram}</span>
          </div>
        </div>
      </div>
      
      {/* About Section */}
      <div className="glass-card rounded-xl p-4 mb-3 neon-border">
        <h4 className="text-sm font-bold text-purple-300 mb-2 flex items-center gap-2">
          <Info className="w-4 h-4" />
          ABOUT
        </h4>
        <p className="text-xs text-purple-300/70 leading-relaxed">
          Shadow Blaze Next Gen Optimizer is a premium visual optimization app designed to enhance your mobile gaming experience with cutting-edge features and intelligent optimization.
        </p>
      </div>
      
      {/* Information Section */}
      <div className="glass-card rounded-xl p-4 mb-3 neon-border">
        <h4 className="text-sm font-bold text-purple-300 mb-2 flex items-center gap-2">
          <HelpCircle className="w-4 h-4" />
          INFORMATION
        </h4>
        <p className="text-xs text-purple-300/70 leading-relaxed">
          This app is for visual optimization only. It does not modify game files or provide unfair advantages. All features are designed to improve your gaming experience through display and performance optimizations.
        </p>
      </div>
      
      {/* Support Section 1 */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="glass-card rounded-xl p-4 mb-3 neon-border block hover:bg-purple-800/20 transition-all active:scale-[0.98]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500/40 to-emerald-500/40 flex items-center justify-center">
              <Users className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">JOIN SALURAN</p>
              <p className="text-xs text-purple-400/60">Get free updates</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-purple-400" />
        </div>
      </a>
      
      {/* Support Section 2 */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="glass-card rounded-xl p-4 mb-4 neon-border block hover:bg-purple-800/20 transition-all active:scale-[0.98]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500/40 to-red-500/40 flex items-center justify-center">
              <Heart className="w-5 h-5 text-pink-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">SUPPORT DEVELOPER</p>
              <p className="text-xs text-purple-400/60">Help us improve</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-purple-400" />
        </div>
      </a>
      
      {/* Logout Button */}
      <button
        onClick={onLogout}
        className="w-full py-3.5 glass-card rounded-xl text-red-400 font-bold tracking-wider flex items-center justify-center gap-2 hover:bg-red-500/10 transition-all active:scale-[0.98]"
      >
        <LogOut className="w-5 h-5" />
        LOGOUT
      </button>
    </div>
  )
}

// ============================================
// BOTTOM NAVIGATION
// ============================================
interface BottomNavProps {
  currentTab: Tab
  setCurrentTab: (tab: Tab) => void
}

function BottomNav({ currentTab, setCurrentTab }: BottomNavProps) {
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'HOME', icon: <Home className="w-5 h-5" /> },
    { id: 'feature', label: 'FEATURE', icon: <Zap className="w-5 h-5" /> },
    { id: 'tools', label: 'TOOLS', icon: <Wrench className="w-5 h-5" /> },
    { id: 'profile', label: 'PROFILE', icon: <User className="w-5 h-5" /> },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto animate-slide-in-bottom">
      <div className="glass-card mx-4 mb-4 rounded-2xl p-2 flex justify-around items-center">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id)}
            className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all ${
              currentTab === tab.id
                ? 'text-white bg-gradient-to-t from-purple-600/40 to-transparent'
                : 'text-purple-400/60 hover:text-purple-300'
            }`}
          >
            <div className={currentTab === tab.id ? 'animate-pulse-glow rounded-lg p-1' : ''}>
              {tab.icon}
            </div>
            <span className="text-[10px] font-bold tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ============================================
// PROCESSING POPUP
// ============================================
function ProcessingPopup({ progress }: { progress: number }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="glass-card rounded-2xl p-6 m-4 max-w-xs w-full text-center animate-fade-in-up neon-border">
        {/* Animated ring */}
        <div className="relative w-24 h-24 mx-auto mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-purple-900/50" />
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={276.46}
              strokeDashoffset={276.46 - (276.46 * progress) / 100}
              className="transition-all duration-100"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-white">{progress}%</span>
          </div>
        </div>
        
        <p className="text-purple-300 font-bold tracking-wider text-sm mb-1">
          {progress < 100 ? 'PROCESSING...' : 'FEATURE ACTIVATED'}
        </p>
        {progress >= 100 && (
          <div className="flex items-center justify-center gap-2 text-green-400 animate-fade-in-up">
            <Check className="w-5 h-5" />
            <span className="text-xs font-bold">SUCCESS</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================
// HELPER COMPONENTS
// ============================================

// Status Card
function StatusCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  const colorClasses: Record<string, string> = {
    green: 'from-green-600/40 to-green-500/20 text-green-400',
    blue: 'from-blue-600/40 to-blue-500/20 text-blue-400',
    purple: 'from-purple-600/40 to-purple-500/20 text-purple-400',
    cyan: 'from-cyan-600/40 to-cyan-500/20 text-cyan-400',
  }

  return (
    <div className="glass-card rounded-xl p-3 neon-border">
      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center mb-2`}>
        {icon}
      </div>
      <p className="text-[10px] text-purple-400/60 tracking-wider">{label}</p>
      <p className={`font-bold text-sm ${colorClasses[color].split(' ').pop()}`}>{value}</p>
    </div>
  )
}

// Action Card
function ActionCard({ icon, title, description, buttonText, href, isInternal }: {
  icon: React.ReactNode
  title: string
  description: string
  buttonText: string
  href?: string
  isInternal?: boolean
}) {
  const handleClick = () => {
    if (href && !isInternal) {
      window.open(href, '_blank')
    }
  }

  return (
    <div className="glass-card rounded-xl p-4 neon-border">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600/40 to-blue-500/40 flex items-center justify-center text-purple-300 flex-shrink-0">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white text-sm">{title}</h3>
          <p className="text-xs text-purple-400/60 mt-0.5">{description}</p>
        </div>
        <button
          onClick={handleClick}
          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-blue-500 text-white text-xs font-bold tracking-wider hover:opacity-90 transition-all active:scale-95 flex items-center gap-1"
        >
          {buttonText}
          <ChevronRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}

// Progress Bar
function ProgressBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-purple-400/70">{label}</span>
        <span className="text-purple-300 font-semibold">{value}%</span>
      </div>
      <div className="h-2 bg-purple-900/30 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-blue-400 rounded-full transition-all duration-500"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

// ============================================
// CROSSHAIR COMPONENTS
// ============================================

// Crosshair Preview (for settings panel)
function CrosshairPreview({ settings }: { settings: CrosshairSettings }) {
  return (
    <CrosshairSVG 
      style={settings.style} 
      color={CROSSHAIR_COLORS[settings.color].value}
      glow={CROSSHAIR_COLORS[settings.color].glow}
      size={settings.size}
      opacity={settings.opacity / 100}
    />
  )
}

// Crosshair Overlay (fixed position on screen center)
function CrosshairOverlay({ settings }: { settings: CrosshairSettings }) {
  return (
    <div 
      className="fixed inset-0 pointer-events-none flex items-center justify-center"
      style={{ zIndex: 9999 }}
    >
      <CrosshairSVG 
        style={settings.style} 
        color={CROSSHAIR_COLORS[settings.color].value}
        glow={CROSSHAIR_COLORS[settings.color].glow}
        size={settings.size}
        opacity={settings.opacity / 100}
      />
    </div>
  )
}

// Crosshair SVG renderer
function CrosshairSVG({ style, color, glow, size, opacity }: {
  style: CrosshairStyle
  color: string
  glow: string
  size: number
  opacity: number
}) {
  const filter = `drop-shadow(0 0 ${size/6}px ${glow}) drop-shadow(0 0 ${size/3}px ${glow})`
  
  const renderCrosshair = () => {
    switch (style) {
      case 'dot':
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter, opacity }}>
            <circle cx="12" cy="12" r="4" fill={color} />
            <circle cx="12" cy="12" r="6" fill="none" stroke={color} strokeWidth="1" opacity="0.5" />
          </svg>
        )
      
      case 'circle':
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter, opacity }}>
            <circle cx="12" cy="12" r="8" fill="none" stroke={color} strokeWidth="2" />
            <circle cx="12" cy="12" r="2" fill={color} />
          </svg>
        )
      
      case 'tactical':
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter, opacity }}>
            {/* Center dot */}
            <circle cx="12" cy="12" r="2" fill={color} />
            {/* Cross lines with gaps */}
            <line x1="12" y1="2" x2="12" y2="8" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="16" x2="12" y2="22" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <line x1="2" y1="12" x2="8" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <line x1="16" y1="12" x2="22" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
          </svg>
        )
      
      case 'dynamic':
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter, opacity }}>
            {/* Animated ring */}
            <circle cx="12" cy="12" r="8" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="4 2" className="animate-spin-slow" />
            {/* Center */}
            <circle cx="12" cy="12" r="2" fill={color} />
            {/* Corner brackets */}
            <path d="M5 9 L5 5 L9 5" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M15 5 L19 5 L19 9" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M19 15 L19 19 L15 19" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M9 19 L5 19 L5 15" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )
      
      case 'sniper':
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter, opacity }}>
            {/* Outer circle */}
            <circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth="1" opacity="0.6" />
            {/* Inner circle */}
            <circle cx="12" cy="12" r="5" fill="none" stroke={color} strokeWidth="1.5" />
            {/* Center dot */}
            <circle cx="12" cy="12" r="1.5" fill={color} />
            {/* Cross with longer lines */}
            <line x1="12" y1="0" x2="12" y2="6" stroke={color} strokeWidth="1" />
            <line x1="12" y1="18" x2="12" y2="24" stroke={color} strokeWidth="1" />
            <line x1="0" y1="12" x2="6" y2="12" stroke={color} strokeWidth="1" />
            <line x1="18" y1="12" x2="24" y2="12" stroke={color} strokeWidth="1" />
            {/* Distance markers */}
            <line x1="10" y1="7" x2="14" y2="7" stroke={color} strokeWidth="0.5" opacity="0.7" />
            <line x1="10" y1="17" x2="14" y2="17" stroke={color} strokeWidth="0.5" opacity="0.7" />
          </svg>
        )
      
      case 'rog':
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter, opacity }}>
            {/* ROG style - aggressive gaming design */}
            {/* Center */}
            <circle cx="12" cy="12" r="1.5" fill={color} />
            {/* Angular brackets */}
            <path d="M12 3 L12 7" stroke={color} strokeWidth="2" strokeLinecap="square" />
            <path d="M12 17 L12 21" stroke={color} strokeWidth="2" strokeLinecap="square" />
            <path d="M3 12 L7 12" stroke={color} strokeWidth="2" strokeLinecap="square" />
            <path d="M17 12 L21 12" stroke={color} strokeWidth="2" strokeLinecap="square" />
            {/* Diagonal accent lines */}
            <path d="M4 4 L7 7" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <path d="M20 4 L17 7" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <path d="M4 20 L7 17" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <path d="M20 20 L17 17" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            {/* Outer ring segments */}
            <path d="M12 1.5 A10.5 10.5 0 0 1 22.5 12" fill="none" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
            <path d="M22.5 12 A10.5 10.5 0 0 1 12 22.5" fill="none" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
          </svg>
        )
      
      default:
        return null
    }
  }

  return (
    <div className="relative animate-fade-in-up">
      {renderCrosshair()}
    </div>
  )
}
