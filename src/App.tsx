import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div className="app-container">
        <header>
          <h1>New Mexico Hunt Selector</h1>
          <p className="tagline">Find your perfect hunt using data-driven insights</p>
        </header>

        <main>
          <div className="card">
            <h2>Welcome to NM Hunt Selector</h2>
            <p>
              This application helps you identify your top 3 hunt choices in New Mexico
              by analyzing historical draw and harvest data.
            </p>
            <button onClick={() => setCount((count) => count + 1)}>
              Development Counter: {count}
            </button>
          </div>

          <div className="features">
            <div className="feature">
              <h3>📊 Data Analysis</h3>
              <p>Historical draw odds and harvest success rates</p>
            </div>
            <div className="feature">
              <h3>🎯 Smart Recommendations</h3>
              <p>Top 3 hunts based on your preferences</p>
            </div>
            <div className="feature">
              <h3>🔍 Advanced Filters</h3>
              <p>Filter by species, weapon, unit, and more</p>
            </div>
          </div>
        </main>

        <footer>
          <p>Data sourced from New Mexico Department of Game and Fish</p>
        </footer>
      </div>
    </>
  )
}

export default App
