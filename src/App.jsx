import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const API_KEY = '9de5708aa31136cbeb4d9016cfa9d758'

const DEFAULT_CITIES = ['Jaipur', 'Delhi', 'Mumbai', 'London']

function App() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [forecast, setForecast] = useState([])
  const [fiveDay, setFiveDay] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchWeather = async (city) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      )
      const data = await res.json()
      if (data.cod !== 200) {
        setError('City not found!')
        setLoading(false)
        return
      }

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
      )
      const forecastData = await forecastRes.json()

      // 24hr chart data
      const chartData = forecastData.list.slice(0, 8).map(item => ({
        time: item.dt_txt.split(' ')[1].slice(0, 5),
        temp: Math.round(item.main.temp),
        humidity: item.main.humidity
      }))

      // 5-day forecast (one per day at noon)
      const dailyMap = {}
      forecastData.list.forEach(item => {
        const date = item.dt_txt.split(' ')[0]
        if (!dailyMap[date]) dailyMap[date] = item
      })
      const fiveDayData = Object.values(dailyMap).slice(0, 5)

      setSelected(data)
      setForecast(chartData)
      setFiveDay(fiveDayData)
    } catch {
      setError('Something went wrong!')
    }
    setLoading(false)
  }

  const getIcon = (desc = '') => {
    if (desc.includes('rain')) return '🌧️'
    if (desc.includes('cloud')) return '☁️'
    if (desc.includes('clear')) return '☀️'
    if (desc.includes('snow')) return '❄️'
    if (desc.includes('thunder')) return '⛈️'
    if (desc.includes('mist') || desc.includes('fog')) return '🌫️'
    return '🌤️'
  }

  const getDayName = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  const glass = {
    background: 'rgba(255,255,255,0.08)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '20px',
  }

  return (
    <div className="min-h-screen text-white p-6" style={{
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)'
    }}>
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div style={{ position: 'absolute', top: '5%', left: '5%', width: '400px', height: '400px', background: 'rgba(100,100,255,0.12)', borderRadius: '50%', filter: 'blur(100px)' }} />
        <div style={{ position: 'absolute', bottom: '5%', right: '5%', width: '500px', height: '500px', background: 'rgba(200,100,255,0.08)', borderRadius: '50%', filter: 'blur(120px)' }} />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-extrabold mb-2">🌍 Weather Dashboard</h1>
          <p className="text-purple-300 tracking-widest text-sm uppercase">Live forecasts · Real-time data</p>
        </div>

        {/* Search */}
        <div className="flex gap-3 mb-6 max-w-xl mx-auto">
          <input
            type="text"
            placeholder="Search any city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchWeather(search)}
            style={{ ...glass, flex: 1, padding: '14px 20px', color: 'white', outline: 'none', fontSize: '15px', background: 'rgba(255,255,255,0.1)' }}
          />
          <button
            onClick={() => fetchWeather(search)}
            style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '16px', padding: '14px 24px', color: 'white', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}
          >
            {loading ? '...' : '🔍 Search'}
          </button>
        </div>

        {/* Quick city buttons */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {DEFAULT_CITIES.map(city => (
            <button
              key={city}
              onClick={() => fetchWeather(city)}
              style={{ ...glass, padding: '8px 20px', fontSize: '13px', cursor: 'pointer', color: 'white', background: 'rgba(255,255,255,0.06)' }}
            >
              {city}
            </button>
          ))}
        </div>

        {error && (
          <p className="text-red-400 text-center mb-6">{error}</p>
        )}

        {!selected && !error && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-7xl mb-4">🌍</p>
            <p className="text-xl">Search a city to see live weather data</p>
          </div>
        )}

        {selected && (
          <div className="space-y-6">

            {/* Top Row — Main card + Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Main Weather Card */}
              <div style={{ ...glass, padding: '32px', background: 'rgba(103,78,167,0.2)' }}>
                <div style={{ fontSize: '70px', lineHeight: 1, marginBottom: '12px' }}>
                  {getIcon(selected.weather[0].description)}
                </div>
                <h2 className="text-2xl font-bold">{selected.name}, {selected.sys.country}</h2>
                <p className="text-purple-300 capitalize mb-4">{selected.weather[0].description}</p>
                <p style={{ fontSize: '80px', fontWeight: 800, background: 'linear-gradient(135deg, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>
                  {Math.round(selected.main.temp)}°C
                </p>
                <p className="text-gray-400 text-sm mt-2">
                  H: {Math.round(selected.main.temp_max)}° · L: {Math.round(selected.main.temp_min)}°
                </p>
              </div>

              {/* Stats Grid */}
              <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                {[
                  { icon: '🌡️', label: 'Feels Like', value: `${Math.round(selected.main.feels_like)}°C` },
                  { icon: '💧', label: 'Humidity', value: `${selected.main.humidity}%` },
                  { icon: '💨', label: 'Wind Speed', value: `${selected.wind.speed} m/s` },
                  { icon: '🔵', label: 'Pressure', value: `${selected.main.pressure} hPa` },
                  { icon: '👁️', label: 'Visibility', value: `${(selected.visibility / 1000).toFixed(1)} km` },
                  { icon: '☁️', label: 'Cloud Cover', value: `${selected.clouds.all}%` },
                ].map(item => (
                  <div key={item.label} style={{ ...glass, padding: '20px' }}>
                    <div style={{ fontSize: '28px', marginBottom: '8px' }}>{item.icon}</div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{item.label}</p>
                    <p className="font-bold text-xl">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Temperature Chart */}
            <div style={{ ...glass, padding: '24px' }}>
              <h3 className="text-lg font-bold mb-4 text-purple-300">📈 Temperature Next 24 Hours</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={forecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="time" stroke="#9ca3af" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(30,20,60,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }} />
                  <Line type="monotone" dataKey="temp" stroke="#a78bfa" strokeWidth={2.5} dot={{ fill: '#a78bfa', r: 4 }} name="Temp °C" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 5-Day Forecast */}
            <div style={{ ...glass, padding: '24px' }}>
              <h3 className="text-lg font-bold mb-4 text-blue-300">📅 5-Day Forecast</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {fiveDay.map((day, i) => (
                  <div key={i} style={{ ...glass, padding: '16px', textAlign: 'center', background: 'rgba(255,255,255,0.05)' }}>
                    <p className="text-gray-400 text-xs mb-2">{getDayName(day.dt_txt)}</p>
                    <div style={{ fontSize: '30px', marginBottom: '8px' }}>{getIcon(day.weather[0].description)}</div>
                    <p className="font-bold text-lg">{Math.round(day.main.temp)}°C</p>
                    <p className="text-gray-400 text-xs capitalize">{day.weather[0].description}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}

export default App