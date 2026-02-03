'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { Scan, Save, FileSpreadsheet, CheckCircle, AlertCircle, RefreshCw, StopCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type LogEntry = {
  id: string
  serialNumber: string
  elcotNumber: string
  status: 'success' | 'error' | 'pending'
  message?: string
  timestamp: Date
}

export default function Home() {
  const [serial, setSerial] = useState('')
  const [elcot, setElcot] = useState('')
  const [scanningField, setScanningField] = useState<'serial' | 'elcot' | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const scannerRef = useRef<Html5Qrcode | null>(null)

  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error)
      }
    }
  }, [])

  const startScan = async (field: 'serial' | 'elcot') => {
    // If already scanning, stop first
    if (scanningField) {
      await stopScan()
    }

    setScanningField(field)

    // Slight delay to allow DOM to render the reader element
    setTimeout(async () => {
      try {
        if (!scannerRef.current) {
          scannerRef.current = new Html5Qrcode("reader")
        }

        await scannerRef.current.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0
          },
          (decodedText) => {
            handleScanSuccess(decodedText, field)
          },
          () => { }
        )
      } catch (err) {
        console.error("Error starting scanner", err)
        setScanningField(null)
        alert("Could not start camera. Please ensure you have granted camera permissions.")
      }
    }, 100)
  }

  const stopScan = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop()
        }
      } catch (e) { console.error(e) }
    }
    setScanningField(null)
  }

  const handleScanSuccess = async (text: string, field: 'serial' | 'elcot') => {
    await stopScan()
    if (field === 'serial') {
      setSerial(text)
    } else {
      setElcot(text)
    }
  }

  const handleSave = async () => {
    if (!serial || !elcot) return

    setIsSaving(true)
    const tempId = Math.random().toString(36).substr(2, 9)
    const newLog: LogEntry = {
      id: tempId,
      serialNumber: serial,
      elcotNumber: elcot,
      status: 'pending',
      timestamp: new Date()
    }

    setLogs(prev => [newLog, ...prev])

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serialNumber: serial, elcotNumber: elcot })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save')
      }

      setLogs(prev => prev.map(l => l.id === tempId ? { ...l, status: 'success' } : l))
      setSerial('')
      setElcot('')
    } catch (error: any) {
      setLogs(prev => prev.map(l => l.id === tempId ? { ...l, status: 'error', message: error.message } : l))
    } finally {
      setIsSaving(false)
    }
  }

  const downloadReport = () => {
    window.location.href = '/api/report'
  }

  return (
    <main className="container">
      <header className="glass-panel p-6 mb-8 flex justify-between items-center mobile-col gap-4">
        <div>
          <h1 className="title-gradient text-2xl mb-2">
            Laptop Scanner Pro
          </h1>
          <p className="text-gray">Government Asset Tracking System</p>
        </div>
        <button
          onClick={downloadReport}
          className="btn btn-outline">
          <FileSpreadsheet size={20} />
          Export Report
        </button>
      </header>

      <div className="grid grid-cols-2 gap-8">
        {/* Left: Input Zone */}
        <div className="glass-panel p-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-cyan">
            <Scan size={24} />
            New Entry
          </h2>

          {/* Scanner Viewport */}
          <div id="reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', marginBottom: scanningField ? '1.5rem' : '0', display: scanningField ? 'block' : 'none' }}></div>

          {scanningField && (
            <button onClick={() => stopScan()} className="btn w-full mb-6" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }}>
              <StopCircle size={20} /> Stop Scanning
            </button>
          )}

          <div className="flex flex-col gap-4">
            <div className="input-group">
              <label className="label">Serial Number</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="Scan or enter Serial..."
                  className="input-field"
                />
                <button
                  onClick={() => startScan('serial')}
                  className="btn btn-outline">
                  <Scan size={20} />
                </button>
              </div>
            </div>

            <div className="input-group">
              <label className="label">ELCOT Number</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={elcot}
                  onChange={(e) => setElcot(e.target.value)}
                  placeholder="Scan or enter ELCOT..."
                  className="input-field"
                />
                <button
                  onClick={() => startScan('elcot')}
                  className="btn btn-outline">
                  <Scan size={20} />
                </button>
              </div>
            </div>

            <button
              disabled={!serial || !elcot || isSaving}
              onClick={handleSave}
              className={`btn w-full mt-4 ${(!serial || !elcot) ? 'btn-outline' : 'btn-glow'}`}
              style={{ cursor: (!serial || !elcot) ? 'not-allowed' : 'pointer', opacity: (!serial || !elcot) ? 0.5 : 1 }}
            >
              {isSaving ? <RefreshCw className="animate-spin" size={20} /> : <Save size={20} />}
              {isSaving ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </div>

        {/* Right: History */}
        <div className="glass-panel flex flex-col h-[600px]">
          <div className="p-6 border-b" style={{ borderBottom: '1px solid var(--border)' }}>
            <h2 className="text-xl font-bold">Recent Activity</h2>
          </div>
          <div className="flex-1" style={{ overflowY: 'auto', padding: '1.5rem' }}>
            <div className="flex flex-col gap-4">
              <AnimatePresence>
                {logs.length === 0 && (
                  <p className="text-center text-gray p-8">No scans yet this session.</p>
                )}
                {logs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-4 rounded-xl flex justify-between items-center"
                    style={{
                      background: log.status === 'success' ? 'rgba(52, 211, 153, 0.1)' : log.status === 'error' ? 'rgba(248, 113, 113, 0.1)' : 'rgba(255,255,255,0.05)',
                      border: log.status === 'success' ? '1px solid rgba(52, 211, 153, 0.2)' : log.status === 'error' ? '1px solid rgba(248, 113, 113, 0.2)' : '1px solid rgba(255,255,255,0.05)'
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-gray" style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>S:</span>
                        <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{log.serialNumber}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray" style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>E:</span>
                        <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{log.elcotNumber}</span>
                      </div>
                      {log.message && <div className="text-red text-sm mt-1">{log.message}</div>}
                    </div>
                    <div className="ml-4">
                      {log.status === 'success' && <CheckCircle className="text-green" size={24} />}
                      {log.status === 'error' && <AlertCircle className="text-red" size={24} />}
                      {log.status === 'pending' && <RefreshCw className="text-cyan animate-spin" size={24} />}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
