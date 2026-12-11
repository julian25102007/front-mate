import '@/styles/auth.css'
import Logo from './Logo'

// Paisaje suave con la paleta del proyecto
function Landscape() {
  return (
    <svg className="auth-bg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="hill-far" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c7dbb0" />
          <stop offset="1" stopColor="#dfe9b6" />
        </linearGradient>
        <linearGradient id="hill-main" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ea05a" />
          <stop offset="0.55" stopColor="#c9f35b" />
          <stop offset="1" stopColor="#e6f7bf" />
        </linearGradient>
        <linearGradient id="hill-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5f8a5a" />
          <stop offset="1" stopColor="#a9cf7c" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe8c9" />
          <stop offset="1" stopColor="#eef6d8" />
        </linearGradient>
      </defs>
      <path d="M0 520 C200 440 380 470 560 430 S900 380 1100 440 S1340 480 1440 450 L1440 900 L0 900Z" fill="url(#hill-far)" opacity="0.8" />
      <path d="M-100 650 C150 560 300 500 520 430 C700 370 800 380 980 470 C1150 560 1300 540 1540 600 L1540 900 L-100 900Z" fill="url(#hill-main)" />
      <path d="M-50 720 C150 610 350 570 520 650 S700 710 820 730 L820 900 L-50 900Z" fill="url(#hill-left)" opacity="0.9" />
      <path d="M520 430 C640 470 760 560 700 700" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M980 470 C900 540 880 640 940 740" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="2" />
      <rect x="0" y="740" width="1440" height="160" fill="url(#water)" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M0 ${770 + i * 28} C240 ${750 + i * 28} 480 ${795 + i * 28} 720 ${772 + i * 28} S1200 ${750 + i * 28} 1440 ${780 + i * 28}`} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
      ))}
    </svg>
  )
}

// Estructura común de Iniciar sesión y Crear cuenta
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <Landscape />
      <header className="auth-top">
        <Logo />
      </header>
      <main className="auth-card">
        <h1>{title}</h1>
        <p className="auth-sub">{subtitle}</p>
        {children}
      </main>
      <footer className="auth-footer">
        <span>Ayuda</span>
        <span>Contacto</span>
        <span>© 2026 Escurrimiento. Todos los derechos reservados.</span>
      </footer>
    </div>
  )
}