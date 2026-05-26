import { useEffect, useState } from 'react'
import { Cpu, HardDrive, Microchip, Battery, Monitor, LayoutDashboard } from 'lucide-react'
import './index.css'

// TypeScript declarations for the electron IPC bridging
declare global {
  interface Window {
    systemAPI: {
      getCpuInfo: () => Promise<any>;
      getRamInfo: () => Promise<any>;
      getStorageInfo: () => Promise<any>;
      getBatteryInfo: () => Promise<any>;
      getOsInfo: () => Promise<any>;
      getGpuInfo: () => Promise<any>;
    }
  }
}

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

function App() {
  const [sysInfo, setSysInfo] = useState<any>({
    cpu: null,
    ram: null,
    storage: null,
    battery: null,
    os: null,
    gpu: null,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        if (!window.systemAPI) {
          console.warn('SystemAPI not available - running in browser mode?')
          setLoading(false)
          return
        }

        const [cpu, ram, storage, battery, os, gpu] = await Promise.all([
          window.systemAPI.getCpuInfo(),
          window.systemAPI.getRamInfo(),
          window.systemAPI.getStorageInfo(),
          window.systemAPI.getBatteryInfo(),
          window.systemAPI.getOsInfo(),
          window.systemAPI.getGpuInfo()
        ])

        setSysInfo({ cpu, ram, storage, battery, os, gpu })
      } catch (e) {
        console.error('Failed to load system info:', e)
      } finally {
        setLoading(false)
      }
    }

    loadData()
    // Refresh interval for dynamic data like RAM/Battery
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center' }}>
        <h2 className="title">Loading System Specifications...</h2>
      </div>
    )
  }

  const { cpu, ram, storage, battery, os, gpu } = sysInfo

  // Helper for RAM calculation
  const totalRam = ram?.mem?.total || 0
  const activeRam = ram?.mem?.active || 0
  const ramPercentage = totalRam > 0 ? (activeRam / totalRam) * 100 : 0

  return (
    <>
      <div className="header">
        <h1><LayoutDashboard size={32} style={{ verticalAlign: 'middle', marginRight: '10px' }}/>System Specifications</h1>
        <p>Comprehensive overview of your machine's hardware</p>
        {os && <p style={{marginTop: 8, color: 'var(--accent-blue)'}}>{os.distro} {os.release} ({os.arch})</p>}
      </div>

      <div className="dashboard">
        
        {/* CPU Panel */}
        <div className="panel">
          <h2 className="title"><Cpu /> Processor</h2>
          {cpu ? (
            <>
              <div className="value">{cpu.manufacturer} {cpu.brand}</div>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Cores</span>
                  <span>{cpu.physicalCores} Physical / {cpu.cores} Logical</span>
                </div>
                <div className="info-item">
                  <span className="label">Base Speed</span>
                  <span>{cpu.speed} GHz</span>
                </div>
              </div>
            </>
          ) : <p>No data available</p>}
        </div>

        {/* RAM Panel */}
        <div className="panel">
          <h2 className="title"><Microchip /> Memory (RAM)</h2>
          {ram ? (
            <>
              <div className="value">{formatBytes(activeRam)} / {formatBytes(totalRam)}</div>
              <div className="progress-bg">
                <div className="progress-fill" style={{ width: `${Math.min(ramPercentage, 100)}%` }}></div>
              </div>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Usage</span>
                  <span>{ramPercentage.toFixed(1)}%</span>
                </div>
                {ram.memLayout && ram.memLayout.length > 0 && (
                  <div className="info-item">
                    <span className="label">Type / Speed</span>
                    <span>{ram.memLayout[0].type || 'Unknown'} @ {ram.memLayout[0].clockSpeed || '?'} MHz</span>
                  </div>
                )}
              </div>
            </>
          ) : <p>No data available</p>}
        </div>

        {/* Storage Panel */}
        <div className="panel" style={{ gridColumn: '1 / -1' }}>
          <h2 className="title"><HardDrive /> Storage Devices</h2>
          {storage?.diskLayout ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              {storage.diskLayout.map((disk: any, i: number) => {
                // Find matching fsSize entry if possible to get used capacity
                const fs = storage.fsSize?.find((f: any) => disk.name && disk.name.includes(f.fs))
                return (
                  <div key={i} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{disk.name}</div>
                    <div className="info-grid" style={{ marginTop: 0 }}>
                      <div className="info-item">
                        <span className="label">Type</span>
                        <span style={{ color: disk.type === 'SSD' || disk.type === 'NVMe' ? 'var(--accent-cyan)' : 'var(--text-main)' }}>
                          {disk.type} {disk.interfaceType ? `(${disk.interfaceType})` : ''}
                        </span>
                      </div>
                      <div className="info-item">
                        <span className="label">Capacity</span>
                        <span>{fs ? `${formatBytes(fs.used)} / ` : ''}{formatBytes(disk.size)}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : <p>No data available</p>}
        </div>

        {/* Battery Panel */}
        {battery && battery.hasBattery && (
          <div className="panel">
            <h2 className="title"><Battery /> Battery Health</h2>
            <div className="value">{battery.percent}% {battery.isCharging ? '(Charging)' : ''}</div>
            <div className="progress-bg">
              <div 
                className="progress-fill" 
                style={{ 
                  width: `${battery.percent}%`,
                  background: battery.percent < 20 ? 'red' : 'linear-gradient(90deg, #10b981, #34d399)'
                }}
              ></div>
            </div>
            <div className="info-grid">
              <div className="info-item">
                <span className="label">Health Cycle</span>
                <span>{battery.cycleCount || 'Unknown'} cycles</span>
              </div>
              <div className="info-item">
                <span className="label">Designed / Current</span>
                <span>{battery.designedCapacity} / {battery.maxCapacity} mWh</span>
              </div>
            </div>
          </div>
        )}

        {/* GPU Panel */}
        <div className="panel">
          <h2 className="title"><Monitor /> Graphics (GPU)</h2>
          {gpu && gpu.controllers && gpu.controllers.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {gpu.controllers.map((ctrl: any, i: number) => (
                <div key={i}>
                  <div style={{ fontWeight: 600 }}>{ctrl.model}</div>
                  <div className="info-item" style={{ marginTop: '0.25rem' }}>
                    <span className="label">VRAM</span>
                    <span>{ctrl.vram ? `${ctrl.vram} MB` : 'Dynamic/Shared'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : <p>No data available</p>}
        </div>

      </div>
    </>
  )
}

export default App
