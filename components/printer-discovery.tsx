"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Search, WifiOff, RefreshCw } from "lucide-react"
import { UDPDiscovery, type DiscoveredPrinter } from "@/lib/udp-discovery"

interface PrinterDiscoveryProps {
  onPrinterSelected: (printer: DiscoveredPrinter) => void
  onManualConnect: () => void
}

export function PrinterDiscovery({ onPrinterSelected, onManualConnect }: PrinterDiscoveryProps) {
  const [discoveredPrinters, setDiscoveredPrinters] = useState<DiscoveredPrinter[]>([])
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [discoveryError, setDiscoveryError] = useState<string | null>(null)
  const [discovery, setDiscovery] = useState<UDPDiscovery | null>(null)

  useEffect(() => {
    const discoveryInstance = new UDPDiscovery()
    setDiscovery(discoveryInstance)

    return () => {
      discoveryInstance.stopDiscovery()
    }
  }, [])

  // Auto-start discovery when component mounts
  useEffect(() => {
    if (discovery && !isDiscovering) {
      startDiscovery()
    }
  }, [discovery])

  const startDiscovery = async () => {
    if (!discovery || isDiscovering) return

    setIsDiscovering(true)
    setDiscoveryError(null)
    setDiscoveredPrinters([])

    try {
      discovery.on('discovered', (printer: DiscoveredPrinter) => {
        setDiscoveredPrinters(prev => {
          // Check for duplicates
          const exists = prev.some(p => p.data.MainboardIP === printer.data.MainboardIP)
          if (!exists) {
            return [...prev, printer]
          }
          return prev
        })
      })

      discovery.on('complete', (printers: DiscoveredPrinter[]) => {
        console.log('Discovery completed:', printers)
        setIsDiscovering(false)
      })

      discovery.on('error', (error: any) => {
        console.error('Discovery error:', error)
        setDiscoveryError(error.message || 'Discovery failed')
        setIsDiscovering(false)
      })

      await discovery.discoverPrinters({
        timeout: 10000,
        broadcastAddress: "255.255.255.255",
        port: 3030,
        retries: 3
      })
    } catch (error: any) {
      console.error('Discovery failed:', error)
      setDiscoveryError(error.message || 'Discovery failed')
      setIsDiscovering(false)
    }
  }

  const stopDiscovery = () => {
    if (discovery) {
      discovery.stopDiscovery()
      setIsDiscovering(false)
    }
  }

  const handlePrinterSelect = (printer: DiscoveredPrinter) => {
    onPrinterSelected(printer)
  }

  const getStatusBadge = (printer: DiscoveredPrinter) => {
    const age = Date.now() - printer.timestamp
    if (age < 5000) {
      return <span className="nx-tag nx-tag--ok">Online</span>
    } else if (age < 30000) {
      return <span className="nx-tag nx-tag--warn">Recent</span>
    } else {
      return <span className="nx-tag cc-tag-off">Stale</span>
    }
  }

  return (
    <div className="w-full min-w-0 space-y-4">
        {/* Discovery Controls */}
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={startDiscovery}
            disabled={isDiscovering}
            className="min-w-[12rem] flex-1"
          >
            {isDiscovering ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Discovering...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Discover Printers
              </>
            )}
          </Button>
          
          {isDiscovering && (
            <Button
              onClick={stopDiscovery}
              variant="outline"
              size="sm"
            >
              Stop
            </Button>
          )}
          
          <Button
            onClick={onManualConnect}
            variant="outline"
            size="sm"
          >
            Manual Connect
          </Button>
        </div>

        {/* Error Display */}
        {discoveryError && (
          <div className="nx-note nx-note--bad text-sm text-bad" role="alert">{discoveryError}</div>
        )}

        {/* Discovery Status */}
        {isDiscovering && (
          <div className="flex items-center gap-2 text-sm text-ink-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Scanning network for printers...
          </div>
        )}

        {/* Discovered Printers */}
        {discoveredPrinters.length > 0 && (
          <div className="space-y-2">
            <div className="cc-label">Discovered printers · <span className="cc-value">{discoveredPrinters.length}</span></div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {discoveredPrinters.map((printer) => (
                <div
                  key={printer.id}
                  className="cursor-pointer rounded-lg border border-rule-soft bg-paper p-3 transition-colors hover:border-rule hover:bg-hover"
                  onClick={() => handlePrinterSelect(printer)}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="cc-head text-lg">{printer.data.Name}</span>
                        {getStatusBadge(printer)}
                      </div>
                      <div className="text-sm text-ink-2">
                        {printer.data.MachineName} · {printer.data.BrandName}
                      </div>
                      <div className="cc-value break-all text-xs text-ink-2">
                        {printer.data.MainboardIP} · ID: {printer.data.MainboardID}
                      </div>
                      <div className="cc-value text-xs text-ink-3">
                        Protocol: {printer.data.ProtocolVersion} · Firmware: {printer.data.FirmwareVersion}
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Connect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Printers Found */}
        {!isDiscovering && discoveredPrinters.length === 0 && !discoveryError && (
          <div className="nx-empty">
            <WifiOff className="mx-auto mb-3 h-8 w-8 text-ink-3" />
            <strong>No printers discovered</strong>
            Click &quot;Discover Printers&quot; to scan your network
          </div>
        )}

        {/* Discovery Info */}
        <div className="border-t border-rule-soft pt-3 text-xs text-ink-2">
          <div className="cc-label">Discovery methods</div>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>WebRTC-based local network scanning</li>
            <li>Backend UDP broadcast (if available)</li>
            <li>Common network range scanning</li>
            <li>Simulated discovery (development)</li>
          </ul>
        </div>
    </div>
  )
} 