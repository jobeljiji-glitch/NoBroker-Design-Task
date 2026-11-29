/**
 * Shell: on a phone the app fills the screen (360–440 px wide, safe areas respected).
 * On a desktop (>768 px) it sits inside an iPhone 17 frame (402×874 pt) with the
 * guided-demo panel on the right.
 */
function PhoneApp() {
  return (
    <div className="app">
      <header className="app-header">
        <span className="eyebrow">NoBrokerHood</span>
        <h1>Hood Library</h1>
        <p>Borrow from neighbours, not stores.</p>
      </header>
      <main className="app-body">
        <p className="placeholder">Setup works. Screens coming next.</p>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <div className="stage">
      <div className="device">
        <div className="device-screen">
          <div className="dynamic-island" aria-hidden />
          <PhoneApp />
        </div>
      </div>
      <aside id="demo-panel" className="demo-panel">
        <h2>Guided demo</h2>
        <p>The step-by-step walkthrough will live here.</p>
      </aside>
    </div>
  )
}
