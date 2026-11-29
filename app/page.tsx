"use client"

import React, { useState, useEffect, useRef } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AnimatedProgress } from "@/components/animated-progress"
import { AnimatedSlider } from "@/components/animated-slider"
import { StatusCard } from "@/components/status-card"
import { usePrinter } from "@/lib/printer-context"
import { SDCPClient } from "@/lib/sdcp-client"
import {
  Settings,
  Play,
  Pause,
  Square,
  Camera,
  Lightbulb,
  Fan,
  Cog,
  Thermometer,
  FileText,
  Upload,
  Download,
  ZoomIn,
  ZoomOut,
  Move,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Activity,
  HardDrive,
  Cpu,
  MemoryStick,
  Zap,
  Home,
  CheckCircle,
  XCircle,
  Trash2,
} from "lucide-react"
import { Table } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert } from "@/components/ui/alert"
import { Collapsible } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { PrinterDiscovery } from "@/components/printer-discovery"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Wifi } from "lucide-react"


function PrintFilesTab(props: any) {
  const getDisplayName = (name: string) => name.split("/").pop() || name
  const getFileSizeLabel = (entry: any) => {
    if (entry.type !== 1 || typeof entry.usedSize !== "number" || !Number.isFinite(entry.usedSize)) {
      return "-"
    }

    return `${(entry.usedSize / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <div className="min-w-0">
      {props.uploadProgress !== null && (
        <div className="mb-3">
          <AnimatedProgress value={props.uploadProgress} showPercentage />
        </div>
      )}
      <div className="mb-3 flex flex-wrap gap-1.5">
        <Button size="sm" variant={props.filePath.startsWith("/local/") ? "default" : "outline"} onClick={() => props.handleSwitchStorage("/local/")} disabled={!props.isConnected}>Onboard</Button>
        {props.filePath !== "/local/" && (
          <Button size="sm" variant="outline" onClick={props.handleBack} disabled={!props.isConnected}>Back</Button>
        )}
        <Button size="sm" variant="destructive" onClick={props.handleDeleteSelected} disabled={!props.isConnected || (props.selectedFiles.size === 0 && props.selectedFolders.size === 0)}>Delete Selected</Button>
      </div>
      <div className="mb-3 max-h-64 overflow-y-auto border-y border-rule-soft">
        <Table className="w-full table-fixed text-sm">
          <thead>
            <tr className="border-b border-rule">
              <th className="w-7 py-2 pr-1"></th>
              <th className="cc-label py-2 pr-2 text-left font-normal">Name</th>
              <th className="cc-label w-16 py-2 pr-2 text-right font-normal">Size</th>
              <th className="cc-label w-[4.75rem] py-2 text-right font-normal">Action</th>
            </tr>
          </thead>
          <tbody>
            {props.isLoadingFiles ? (
              <tr><td colSpan={4} className="py-3 text-ink-2">Loading...</td></tr>
            ) : props.fileEntries.length > 0 ? (
              props.fileEntries.map((entry: any, idx: number) => (
                <tr key={entry.name} className="border-b border-rule-soft last:border-b-0 hover:bg-hover">
                  <td className="py-1 pr-1 align-middle">
                    {entry.type === 1 ? (
                      <Checkbox checked={props.selectedFiles.has(entry.name)} onCheckedChange={checked => props.handleSelectFile(entry.name, !!checked)} />
                    ) : (
                      <Checkbox checked={props.selectedFolders.has(entry.name)} onCheckedChange={checked => props.handleSelectFolder(entry.name, !!checked)} />
                    )}
                  </td>
                  <td className="min-w-0 py-1 pr-2 align-middle" title={getDisplayName(entry.name)}>
                    {entry.type === 0 ? (
                      <Button variant="link" className="h-7 min-w-0 max-w-full justify-start truncate px-0 py-0 text-sm" onClick={() => props.handleEnterFolder(entry)}>{getDisplayName(entry.name)}</Button>
                    ) : (
                      <span className="block truncate">{getDisplayName(entry.name)}</span>
                    )}
                  </td>
                  <td className="cc-value py-1 pr-2 text-right align-middle text-xs text-ink-2">{getFileSizeLabel(entry)}</td>
                  <td className="whitespace-nowrap py-1 text-right align-middle">
                    {entry.type === 1 && (
                      <Button size="icon" className="h-8 w-8" variant="ghost" onClick={() => props.handlePrintControl("start", entry.name)} disabled={!props.isConnected || props.isPrintInProgress} title="Print"><Play className="h-4 w-4" /></Button>
                    )}
                    <Button size="icon" className="h-8 w-8 text-bad" variant="ghost" onClick={async () => { await props.deleteFiles(entry.type === 1 ? [entry.name] : [], entry.type === 0 ? [entry.name] : []); props.loadFileList(); }} disabled={!props.isConnected} title="Delete"><Trash2 className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={4} className="py-3 text-ink-2">No files or folders found</td></tr>
            )}
          </tbody>
        </Table>
      </div>
      <div className="flex gap-1.5">
        <Button size="sm" className="flex-1" disabled={!props.isConnected} onClick={() => props.fileInputRef.current?.click()}>
          <Upload className="h-4 w-4" />Upload
          <input ref={props.fileInputRef} type="file" accept=".gcode" onChange={props.handleFileUpload} className="hidden" />
        </Button>
        <Button size="sm" variant="outline" className="flex-1" onClick={() => props.loadFileList()} disabled={!props.isConnected}>
          <Download className="h-4 w-4" />Refresh
        </Button>
      </div>
    </div>
  );
}

function PrintHistoryTab(props: any) {
  return (
    <Card className="p-5">
      <h2>Print History</h2>
      {props.isLoadingHistory ? (
        <div className="text-ink-2">Loading...</div>
      ) : props.historyTasks.length === 0 ? (
        <div className="nx-empty">No print history found.</div>
      ) : (
        <div className="flex flex-col gap-2">
          {props.historyTasks.map((taskId: string) => (
            <div key={taskId} className="flex cursor-pointer flex-wrap items-start gap-4 rounded-lg border border-rule-soft p-3 hover:border-rule hover:bg-hover" onClick={() => props.handleSelectTask(taskId)}>
              <span className="cc-value break-all text-xs">{taskId}</span>
              {props.selectedTask === taskId && props.taskDetails && (
                <div className="flex min-w-0 flex-col gap-1 text-sm">
                  {props.taskDetails.Thumbnail && <img src={props.taskDetails.Thumbnail} alt="Thumbnail" className="h-24 w-24 rounded-lg border border-rule-soft object-cover" />}
                  <div><b>Name:</b> {props.taskDetails.TaskName}</div>
                  <div><b>Status:</b> <span className="cc-value">{props.taskDetails.TaskStatus}</span></div>
                  <div><b>Error Reason:</b> <span className="cc-value">{props.taskDetails.ErrorStatusReason}</span></div>
                  <div><b>Start:</b> <span className="cc-value">{new Date(props.taskDetails.BeginTime * 1000).toLocaleString()}</span></div>
                  <div><b>End:</b> <span className="cc-value">{new Date(props.taskDetails.EndTime * 1000).toLocaleString()}</span></div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function AdvancedTab(props: any) {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <h2>Advanced Controls</h2>
      {props.advancedMessage && <Alert>{props.advancedMessage}</Alert>}
      <div className="flex flex-wrap items-center gap-3">
        <span>Time-lapse:</span>
        <Switch checked={props.isTimeLapseOn} onCheckedChange={props.handleTimeLapseToggle} />
        <span className="cc-value text-sm text-ink-2">{props.isTimeLapseOn ? "Enabled" : "Disabled"}</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={props.handleStopMaterialFeed}>Stop Material Feed</Button>
        <Button variant="outline" onClick={props.handleSkipPreheat}>Skip Preheat</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Input className="sm:flex-1" value={props.printerName} onChange={e => props.setPrinterName(e.target.value)} placeholder="New printer name" />
        <Button onClick={props.handleChangePrinterName}>Change Name</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Input className="cc-value sm:flex-1" value={props.terminateUuid} onChange={e => props.setTerminateUuid(e.target.value)} placeholder="Transfer UUID" />
        <Input className="sm:flex-1" value={props.terminateFile} onChange={e => props.setTerminateFile(e.target.value)} placeholder="File name" />
        <Button onClick={props.handleTerminateTransfer}>Terminate Transfer</Button>
      </div>
      <div className="mt-2">
        <h3>Extended Status/Attributes</h3>
        <pre className="cc-value overflow-x-auto rounded-lg border border-rule-soft bg-hover p-3 text-xs">
{JSON.stringify(props.attributes, null, 2)}
        </pre>
      </div>
    </Card>
  );
}

const tabsConfig = [
  { id: 'files', label: 'Print Files', component: PrintFilesTab },
  { id: 'history', label: 'Print History', component: PrintHistoryTab },
  { id: 'advanced', label: 'Advanced', component: AdvancedTab },
];

export default function ElegooPrinterUI() {
  const {
    isConnected,
    status,
    attributes,
    videoUrl,
    connect,
    disconnect,
    startPrint,
    pausePrint,
    stopPrint,
    continuePrint,
    setPrintSpeed,
    setTemperature,
    setFanSpeeds,
    setLighting,
    enableVideoStream,
    disableVideoStream,
    getFileList,
    uploadFile,
    homeAxis,
    moveAxis,
    deleteFiles,
    getHistoryTasks,
    getTaskDetails,
    enableTimeLapse,
    disableTimeLapse,
    stopMaterialFeeding,
    skipPreheating,
    changePrinterName,
    terminateFileTransfer,
  } = usePrinter()

  const { toast } = useToast()

  const [ipAddress, setIpAddress] = useState("192.168.1.100")

  // Load saved IP address from localStorage on mount
  useEffect(() => {
    const savedIP = localStorage.getItem('printerIP')
    if (savedIP) {
      setIpAddress(savedIP)
      setIpLoadedFromCache(true)
      // Show a brief toast notification that IP was loaded from cache
      setTimeout(() => {
        toast({
          title: "IP Address Restored",
          description: `Loaded saved IP: ${savedIP}`,
        })
      }, 500)
    }
  }, [])
  const [isConnecting, setIsConnecting] = useState(false)
  const [printSpeed, setPrintSpeedLocal] = useState("balanced")
  const [bedTemp, setBedTemp] = useState([60])
  const [nozzleTemp, setNozzleTemp] = useState([200])
  const [fanSpeed, setFanSpeed] = useState([75])
  const [lightBrightness, setLightBrightness] = useState([80])
  const [isLightsOn, setIsLightsOn] = useState(true)
  const [printFiles, setPrintFiles] = useState<any[]>([])
  const [selectedStepSize, setSelectedStepSize] = useState(1)
  const [filePath, setFilePath] = useState("/local/");
  const [fileEntries, setFileEntries] = useState<any[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [selectedFolders, setSelectedFolders] = useState<Set<string>>(new Set());
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [historyTasks, setHistoryTasks] = useState<any[]>([]);
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [taskDetails, setTaskDetails] = useState<any | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isTimeLapseOn, setIsTimeLapseOn] = useState(false);
  const [printerName, setPrinterName] = useState("");
  const [terminateUuid, setTerminateUuid] = useState("");
  const [terminateFile, setTerminateFile] = useState("");
  const [advancedMessage, setAdvancedMessage] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [showDiscoveryDialog, setShowDiscoveryDialog] = useState(false);
  const [discoveredPrinters, setDiscoveredPrinters] = useState<any[]>([]);
  const [ipLoadedFromCache, setIpLoadedFromCache] = useState(false);

  // Load discovered printers from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('discoveredPrinters')
    if (saved) {
      try {
        const printers = JSON.parse(saved)
        setDiscoveredPrinters(printers)
      } catch (error) {
        console.error('Failed to load discovered printers:', error)
      }
    }
  }, [])

  // Add a ref for the file input
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Remove AnimatedSlider for temperature, add plus/minus and number input for nozzle and bed
  // Add local state for nozzle and bed input
  const [nozzleInput, setNozzleInput] = useState(nozzleTemp[0]);
  const [bedInput, setBedInput] = useState(bedTemp[0]);

  // When status changes, only update the displayed current temp, not the input
  useEffect(() => {
    if (status) {
      setFanSpeed([status.CurrentFanSpeed?.ModelFan ?? 0]);
      setIsLightsOn(status.LightStatus?.SecondLight === 1);
    }
  }, [status]);

  useEffect(() => {
    if (isConnected) {
      loadFileList(filePath);
    }
  }, [isConnected, filePath]);

  const handleConnect = async () => {
    setIsConnecting(true)
    try {
      await connect(ipAddress)
      // Clear discovered printers when successfully connected
      setDiscoveredPrinters([])
      localStorage.removeItem('discoveredPrinters')
    } catch (error) {
      console.error("Connection failed:", error)
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnect = () => {
    disconnect()
    // Optionally clear saved IP on disconnect
    // Uncomment the line below if you want to clear the IP when disconnecting
    // localStorage.removeItem('printerIP')
  }

  const handlePrinterDiscovered = (printer: any) => {
    const newIP = printer.data.MainboardIP
    setIpAddress(newIP)
    // Save IP to localStorage
    localStorage.setItem('printerIP', newIP)
    setShowDiscoveryDialog(false)
    
    // Add to discovered printers list
    setDiscoveredPrinters(prev => {
      const exists = prev.some(p => p.data.MainboardIP === printer.data.MainboardIP)
      if (!exists) {
        const newList = [...prev, printer]
        // Save to localStorage
        localStorage.setItem('discoveredPrinters', JSON.stringify(newList))
        return newList
      }
      return prev
    })
    
    toast({
      title: "Printer Discovered!",
      description: `Found ${printer.data.Name} at ${newIP}`,
    })
  }

  const handleManualConnect = () => {
    setShowDiscoveryDialog(false)
  }

  const clearCachedIP = () => {
    localStorage.removeItem('printerIP')
    setIpAddress("192.168.1.100")
    setIpLoadedFromCache(false)
    toast({
      title: "Cache Cleared",
      description: "Saved IP address has been cleared",
    })
  }

  const loadFileList = async (path = filePath) => {
    setIsLoadingFiles(true);
    try {
      const response = await getFileList(path);
      if (response.Data?.Data?.FileList) {
        setFileEntries(response.Data.Data.FileList);
      }
    } catch (error) {
      console.error("Failed to load file list:", error);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleEnterFolder = (folder: any) => {
    setFilePath(folder.name);
    setSelectedFiles(new Set());
    setSelectedFolders(new Set());
  };

  const handleBack = () => {
    if (filePath === "/local/" || filePath === "/usb/") return;
    const parts = filePath.split("/").filter(Boolean);
    parts.pop();
    setFilePath("/" + parts.join("/") + (parts.length ? "/" : ""));
    setSelectedFiles(new Set());
    setSelectedFolders(new Set());
  };

  const handleSelectFile = (name: string, checked: boolean) => {
    setSelectedFiles(prev => {
      const next = new Set(prev);
      if (checked) next.add(name); else next.delete(name);
      return next;
    });
  };
  const handleSelectFolder = (name: string, checked: boolean) => {
    setSelectedFolders(prev => {
      const next = new Set(prev);
      if (checked) next.add(name); else next.delete(name);
      return next;
    });
  };

  const handleDeleteSelected = async () => {
    if (!isConnected) return;
    try {
      await deleteFiles(Array.from(selectedFiles), Array.from(selectedFolders));
      setSelectedFiles(new Set());
      setSelectedFolders(new Set());
      loadFileList();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleSwitchStorage = (storage: "/local/" | "/usb/") => {
    setFilePath(storage);
    setSelectedFiles(new Set());
    setSelectedFolders(new Set());
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setUploadProgress(0);
      const arrayBuffer = await file.arrayBuffer()
      await uploadFile(file.name, arrayBuffer, (progress: number) => setUploadProgress(progress));
    } catch (error) {
      console.error("File upload failed:", error)
    } finally {
      setTimeout(() => {
        setUploadProgress(null);
        loadFileList(); // Refresh file list after progress bar disappears
      }, 1000);
    }
  }

  const handlePrintControl = async (action: "start" | "pause" | "stop" | "continue", filename?: string) => {
    try {
      switch (action) {
        case "start":
          if (filename) await startPrint(filename)
          break
        case "pause":
          await pausePrint()
          break
        case "stop":
          await stopPrint()
          break
        case "continue":
          await continuePrint()
          break
      }
    } catch (error) {
      console.error(`Print ${action} failed:`, error)
    }
  }

  const handleTemperatureChange = async (type: "nozzle" | "bed", value: number[]) => {
    try {
      if (type === "nozzle") {
        setNozzleTemp(value)
        await setTemperature(value[0], undefined)
      } else {
        setBedTemp(value)
        await setTemperature(undefined, value[0])
      }
    } catch (error) {
      console.error("Temperature change failed:", error)
    }
  }

  const handleFanSpeedChange = async (value: number[]) => {
    setFanSpeed(value)
    try {
      await setFanSpeeds({ ModelFan: value[0] })
    } catch (error) {
      console.error("Fan speed change failed:", error)
    }
  }

  const handleLightingToggle = async (enabled: boolean) => {
    setIsLightsOn(enabled)
    try {
      await setLighting(enabled)
    } catch (error) {
      console.error("Lighting toggle failed:", error)
    }
  }

  const handleSpeedProfileChange = async (profileId: string) => {
    setPrintSpeedLocal(profileId)
    const speedMap: { [key: string]: number } = {
      silent: 50,
      balanced: 80,
      sport: 120,
      ludicrous: 200,
    }
    try {
      await setPrintSpeed(speedMap[profileId])
    } catch (error) {
      console.error("Speed profile change failed:", error)
    }
  }

  const handleAxisMovement = async (axis: "X" | "Y" | "Z", direction: number) => {
    try {
      await moveAxis(axis, direction * selectedStepSize)
    } catch (error) {
      console.error("Axis movement failed:", error)
    }
  }

  const handleHoming = async (axis?: "X" | "Y" | "Z") => {
    try {
      await homeAxis(axis)
    } catch (error) {
      console.error("Homing failed:", error)
    }
  }

  const handleVideoStream = async (enable: boolean) => {
    try {
      if (enable) {
        await enableVideoStream()
      } else {
        await disableVideoStream()
      }
    } catch (error) {
      console.error("Video stream toggle failed:", error)
    }
  }

  const handleTimeLapseToggle = async (checked: boolean) => {
    try {
      if (checked) {
        await enableTimeLapse();
        setIsTimeLapseOn(true);
        setAdvancedMessage("Time-lapse enabled.");
      } else {
        await disableTimeLapse();
        setIsTimeLapseOn(false);
        setAdvancedMessage("Time-lapse disabled.");
      }
    } catch (e) {
      setAdvancedMessage("Failed to toggle time-lapse.");
    }
  };

  const handleChangePrinterName = async () => {
    try {
      await changePrinterName(printerName);
      setAdvancedMessage("Printer name changed.");
    } catch (e) {
      setAdvancedMessage("Failed to change printer name.");
    }
  };

  const handleStopMaterialFeed = async () => {
    try {
      await stopMaterialFeeding();
      setAdvancedMessage("Material feeding stopped.");
    } catch (e) {
      setAdvancedMessage("Failed to stop material feeding.");
    }
  };

  const handleSkipPreheat = async () => {
    try {
      await skipPreheating();
      setAdvancedMessage("Preheating skipped.");
    } catch (e) {
      setAdvancedMessage("Failed to skip preheating.");
    }
  };

  const handleTerminateTransfer = async () => {
    try {
      await terminateFileTransfer(terminateUuid, terminateFile);
      setAdvancedMessage("File transfer terminated.");
    } catch (e) {
      setAdvancedMessage("Failed to terminate file transfer.");
    }
  };

  // Get current status information
  const currentStatus = status?.CurrentStatus?.[0] || 0
  const printerStatusText = SDCPClient.getStatusText(currentStatus)
  const printInfoStatus = status?.PrintInfo?.Status;
  // Print status helpers
  const isPrintActive = printInfoStatus === 1 || printInfoStatus === 2 || printInfoStatus === 3 || printInfoStatus === 4;
  const isPrintPausing = printInfoStatus === 5; // Pausing
  const isPrintPaused = printInfoStatus === 6; // Paused
  const isPrintStopping = printInfoStatus === 7; // Stopping
  const isPrintStopped = printInfoStatus === 8; // Stopped
  const isPrintComplete = printInfoStatus === 9; // Complete
  const hasActivePrintDetails = Boolean(
    status?.PrintInfo?.Filename &&
      status?.PrintInfo?.Filename !== "No active print" &&
      ((status?.PrintInfo?.CurrentLayer ?? 0) > 0 || (status?.PrintInfo?.TotalLayer ?? 0) > 0),
  )
  const isPrintInProgress =
    isPrintActive || isPrintPausing || isPrintPaused || isPrintStopping || currentStatus === 1 || hasActivePrintDetails;
  const printProgress = status?.PrintInfo
    ? Math.round((status.PrintInfo.CurrentLayer / status.PrintInfo.TotalLayer) * 100)
    : 0
  const currentPrintFile = status?.PrintInfo?.Filename || "No active print"
  const formatTemperature = (value: unknown) => {
    const numericValue = Number(value)
    return Number.isFinite(numericValue) ? numericValue.toFixed(1) : "0.0"
  }

  const speedProfiles = [
    { id: "silent", name: "Silent", speed: "50mm/s", color: "bg-chart-1" },
    { id: "balanced", name: "Balanced", speed: "80mm/s", color: "bg-ok" },
    { id: "sport", name: "Sport", speed: "120mm/s", color: "bg-warn" },
    { id: "ludicrous", name: "Ludicrous", speed: "200mm/s", color: "bg-bad" },
  ]

  const getConnectionStatus = () => {
    if (isConnecting) return { text: "Connecting...", variant: "secondary" as const, icon: Activity }
    if (isConnected) return { text: "Connected", variant: "default" as const, icon: CheckCircle }
    return { text: "Disconnected", variant: "destructive" as const, icon: XCircle }
  }

  const connectionStatus = getConnectionStatus()

  const [cameraError, setCameraError] = useState(false);

  // Only set the camera video URL after connection
  const [connectedIp, setConnectedIp] = useState<string | null>(null);
  useEffect(() => {
    if (isConnected) setConnectedIp(ipAddress);
  }, [isConnected, ipAddress]);
  const debugVideoUrl = connectedIp ? `http://${connectedIp}:3031/video` : null;

  // Fan states for individual fans
  const modelFanSpeed = status?.CurrentFanSpeed?.ModelFan ?? 0;
  const auxFanSpeed = status?.CurrentFanSpeed?.AuxiliaryFan ?? 0;
  const boxFanSpeed = status?.CurrentFanSpeed?.BoxFan ?? 0;
  const isModelFanOn = modelFanSpeed > 0;
  const isAuxFanOn = auxFanSpeed > 0;

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const resp = await getHistoryTasks();
      const ids = resp.Data?.Data?.HistoryData || [];
      setHistoryTasks(ids);
    } catch (e) {
      setHistoryTasks([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleSelectTask = async (taskId: string) => {
    setSelectedTask(taskId);
    setTaskDetails(null);
    try {
      const resp = await getTaskDetails([taskId]);
      setTaskDetails(resp.Data?.Data?.HistoryDetailList?.[0] || null);
    } catch (e) {
      setTaskDetails(null);
    }
  };

  // Add state for collapsible
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const tabProps = {
    isConnected,
    status,
    attributes,
    videoUrl,
    connect,
    disconnect,
    startPrint,
    pausePrint,
    stopPrint,
    continuePrint,
    setPrintSpeed,
    setTemperature,
    setFanSpeeds,
    setLighting,
    enableVideoStream,
    disableVideoStream,
    getFileList,
    uploadFile,
    homeAxis,
    moveAxis,
    deleteFiles,
    getHistoryTasks,
    getTaskDetails,
    enableTimeLapse,
    disableTimeLapse,
    stopMaterialFeeding,
    skipPreheating,
    changePrinterName,
    terminateFileTransfer,
    loadFileList,
    filePath,
    setFilePath,
    fileEntries,
    setFileEntries,
    selectedFiles,
    setSelectedFiles,
    selectedFolders,
    setSelectedFolders,
    isLoadingFiles,
    setIsLoadingFiles,
    historyTasks,
    setHistoryTasks,
    selectedTask,
    setSelectedTask,
    taskDetails,
    setTaskDetails,
    isLoadingHistory,
    setIsLoadingHistory,
    isTimeLapseOn,
    setIsTimeLapseOn,
    printerName,
    setPrinterName,
    terminateUuid,
    setTerminateUuid,
    terminateFile,
    setTerminateFile,
    advancedMessage,
    setAdvancedMessage,
    uploadProgress,
    setUploadProgress,
    fileInputRef,
    handlePrintControl,
    handleTemperatureChange,
    handleFanSpeedChange,
    handleLightingToggle,
    handleSpeedProfileChange,
    handleAxisMovement,
    handleHoming,
    handleVideoStream,
    handleTimeLapseToggle,
    handleChangePrinterName,
    handleStopMaterialFeed,
    handleSkipPreheat,
    handleTerminateTransfer,
    selectedStepSize,
    setSelectedStepSize,
    nozzleInput,
    setNozzleInput,
    bedInput,
    setBedInput,
    modelFanSpeed,
    auxFanSpeed,
    boxFanSpeed,
    isModelFanOn,
    isAuxFanOn,
    loadHistory,
    handleSelectTask,
    handleSelectFile,
    handleSelectFolder,
    handleDeleteSelected,
    handleSwitchStorage,
    handleFileUpload,
    handleEnterFolder,
    handleBack,
    isAdvancedOpen,
    setIsAdvancedOpen,
    isPrintInProgress,
  }

  const connectionTagClass = isConnecting ? "nx-tag nx-tag--warn" : isConnected ? "nx-tag nx-tag--ok" : "nx-tag nx-tag--bad"
  const printProgressLabel = Number.isFinite(printProgress) ? printProgress : 0

  return (
    <div className="min-w-0">
      {/* Titulek */}
      <div className="nx-title">
        <a
          href="/portal/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3"
        >
          ← Portál
        </a>
        <p className="nx-kicker">3D printer · SDCP over LAN</p>
        <h1>
          Elegoo Centauri <em>Carbon</em>
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className={connectionTagClass}>{connectionStatus.text}</span>
          <span className="nx-tag" data-tone="amber">{printerStatusText}</span>
        </div>
      </div>

      {/* Pripojeni */}
      <section className="nx-panel" aria-label="Printer connection">
        <div className="flex flex-wrap items-end gap-3">
          <div className="nx-field w-full min-w-0 sm:w-auto">
            <label htmlFor="ip-address" className="nx-field__label">
              IP Address
            </label>
            <div className="flex min-w-0 items-center gap-2">
              <Input
                id="ip-address"
                value={ipAddress}
                onChange={(e) => {
                  const newIP = e.target.value
                  setIpAddress(newIP)
                  // Save IP to localStorage when manually changed
                  localStorage.setItem('printerIP', newIP)
                }}
                className="cc-value min-w-0 flex-1 sm:w-52 sm:flex-none"
                inputMode="decimal"
                disabled={isConnected}
              />
              {ipLoadedFromCache && !isConnected && (
                <>
                  <span className="nx-tag nx-tag--ok">Cached</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={clearCachedIP}
                    className="h-8 w-8 flex-none text-bad"
                    title="Clear cached IP"
                    aria-label="Clear cached IP"
                  >
                    ×
                  </Button>
                </>
              )}
            </div>
          </div>
          {isConnected ? (
            <Button variant="outline" onClick={handleDisconnect} className="text-bad">
              <XCircle className="h-4 w-4" />
              Disconnect
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={handleConnect} disabled={isConnecting}>
                <Settings className="h-4 w-4" />
                {isConnecting ? "Connecting..." : "Connect"}
              </Button>
              <Dialog open={showDiscoveryDialog} onOpenChange={setShowDiscoveryDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Wifi className="h-4 w-4" />
                    Discover
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 pr-8">
                      <Wifi className="h-5 w-5 flex-none text-ink-2" />
                      Printer Discovery
                    </DialogTitle>
                  </DialogHeader>
                  <PrinterDiscovery
                    onPrinterSelected={handlePrinterDiscovered}
                    onManualConnect={handleManualConnect}
                  />
                </DialogContent>
              </Dialog>
            </div>
          )}
          {!isConnected && (
            <span className="flex items-center gap-1.5 pb-2.5 text-sm text-ink-2 sm:ml-auto">
              <Wifi className="h-3.5 w-3.5 flex-none" />
              Click &quot;Discover&quot; to find printers
            </span>
          )}
        </div>
      </section>

      {/* Recently Discovered Printers */}
      {!isConnected && discoveredPrinters.length > 0 && (
        <section className="nx-note mt-4" aria-label="Recently discovered printers">
          <div className="cc-label mb-2.5 flex items-center gap-2">
            <Wifi className="h-3.5 w-3.5" />
            Recently Discovered Printers
          </div>
          <div className="flex flex-wrap gap-2">
            {discoveredPrinters.map((printer, index) => (
              <Button
                key={printer.id || index}
                size="sm"
                variant="outline"
                onClick={() => {
                  const newIP = printer.data.MainboardIP
                  setIpAddress(newIP)
                  // Save IP to localStorage
                  localStorage.setItem('printerIP', newIP)
                  toast({
                    title: "Printer Selected",
                    description: `Ready to connect to ${printer.data.Name}`,
                  })
                }}
                className="h-auto min-h-[34px] max-w-full whitespace-normal py-1.5 text-left"
              >
                <span>{printer.data.Name}</span>
                <span className="cc-value text-xs font-normal text-ink-2">{printer.data.MainboardIP}</span>
              </Button>
            ))}
          </div>
        </section>
      )}

      {/* 01 Tisk */}
      <div className="nx-section-head">
        <span className="nx-section-head__num">01</span>
        <h2>Print</h2>
        <span className="nx-section-head__aside">{isPrintInProgress ? "in progress" : "idle"}</span>
      </div>
      <div className="grid grid-cols-1 items-start gap-[18px] md:grid-cols-2 lg:grid-cols-3">
        {/* Current Print Status */}
        <StatusCard
          title="Current Print"
          icon={<Activity />}
          status={isPrintInProgress ? "online" : "offline"}
        >
          <div className="space-y-4">
            <div className="min-w-0">
              <div className="cc-value truncate text-sm" title={currentPrintFile}>{currentPrintFile}</div>
              {status?.PrintInfo && (
                <div className="cc-value mt-1 text-xs text-ink-2">
                  Layer {status.PrintInfo.CurrentLayer} of {status.PrintInfo.TotalLayer}
                </div>
              )}
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="cc-readout">{printProgressLabel}%</span>
              <span className="cc-label">Progress</span>
            </div>
            <AnimatedProgress value={printProgress} />
            <div className="flex flex-wrap gap-2">
              {/* Show Pause only when progress bar is updating and not paused */}
              {(printProgress > 0 && printProgress < 100 && !isPrintPaused) && (
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => handlePrintControl("pause")}
                  disabled={!isConnected}
                >
                  <Pause className="h-4 w-4" />
                  Pause
                </Button>
              )}
              {/* Show Resume only when progress bar is updating and paused */}
              {(printProgress > 0 && printProgress < 100 && isPrintPaused) && (
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => handlePrintControl("continue")}
                  disabled={!isConnected}
                >
                  <Play className="h-4 w-4" />
                  Resume
                </Button>
              )}
              {/* Always show Stop when a print is in progress */}
              {isPrintInProgress && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  onClick={() => handlePrintControl("stop")}
                  disabled={!isConnected}
                >
                  <Square className="h-4 w-4" />
                  Stop
                </Button>
              )}
            </div>
          </div>
        </StatusCard>

        {/* Print Files */}
        <StatusCard
          title="Print Files"
          icon={<FileText />}
          status={isConnected ? "online" : "offline"}
        >
          <PrintFilesTab {...tabProps} />
        </StatusCard>

        {/* Camera Control */}
        <StatusCard
          title="Camera Feed"
          icon={<Camera />}
          status={isConnected ? "online" : "offline"}
          className="md:col-span-2 lg:col-span-1"
        >
          <div className="relative mb-3 flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-rule-soft bg-hover">
            {debugVideoUrl && !cameraError && (
              <img
                src={debugVideoUrl}
                alt="Debug Camera Feed"
                className="h-full w-full object-cover"
                onError={(e) => { e.currentTarget.style.display = 'none'; setCameraError(true); }}
              />
            )}
            {cameraError && (
              <div className="flex h-full w-full flex-col items-center justify-center p-3">
                <Camera className="h-10 w-10 text-ink-3" />
                <span className="mt-2 text-xs text-ink-2">Camera unavailable.</span>
                <div className="mt-2 text-center text-xs text-bad">
                  Could not load camera feed.<br />
                  Make sure the printer is on, the camera is connected, and the stream is available at:<br />
                  <span className="cc-value break-all">{debugVideoUrl || 'Not connected'}</span>
                </div>
              </div>
            )}
          </div>
          <div className="break-all text-center text-xs text-ink-2">
            Camera URL: <span className="cc-value">{debugVideoUrl || 'Not connected'}</span>
          </div>
        </StatusCard>
      </div>

      {/* 02 Ovladani */}
      <div className="nx-section-head">
        <span className="nx-section-head__num">02</span>
        <h2>Controls</h2>
      </div>
      <div className="grid grid-cols-1 items-start gap-[18px] md:grid-cols-2 lg:grid-cols-3">
        {/* Temperature Control */}
        <StatusCard
          title="Temperature"
          icon={<Thermometer />}
          status={isConnected ? "online" : "offline"}
        >
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="cc-label">Nozzle</div>
                  <div className="cc-readout mt-1.5">
                    {formatTemperature(status?.TempOfNozzle)}
                    <span className="ml-0.5 text-base text-ink-2">°C</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="cc-label">Target</div>
                  <div className="cc-value mt-1.5 text-sm">{formatTemperature(nozzleInput)}°C</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Button size="sm" variant="outline" className="w-[34px] px-0" onClick={() => setNozzleInput(Math.max(0, nozzleInput - 5))} disabled={!isConnected} aria-label="Nozzle target -5">-</Button>
                <Input
                  type="number"
                  value={nozzleInput}
                  min={0}
                  max={300}
                  step={1}
                  onChange={e => setNozzleInput(Number(e.target.value))}
                  className="cc-value h-[34px] w-20 flex-none px-2 text-center text-sm"
                  aria-label="Nozzle target temperature"
                  disabled={!isConnected}
                />
                <Button size="sm" variant="outline" className="w-[34px] px-0" onClick={() => setNozzleInput(Math.min(300, nozzleInput + 5))} disabled={!isConnected} aria-label="Nozzle target +5">+</Button>
                <Button size="sm" className="ml-auto" onClick={() => handleTemperatureChange("nozzle", [nozzleInput])} disabled={!isConnected}>Set</Button>
              </div>
            </div>
            <div className="space-y-3 border-t border-rule-soft pt-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="cc-label">Bed</div>
                  <div className="cc-readout mt-1.5">
                    {formatTemperature(status?.TempOfHotbed)}
                    <span className="ml-0.5 text-base text-ink-2">°C</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="cc-label">Target</div>
                  <div className="cc-value mt-1.5 text-sm">{formatTemperature(bedInput)}°C</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Button size="sm" variant="outline" className="w-[34px] px-0" onClick={() => setBedInput(Math.max(0, bedInput - 5))} disabled={!isConnected} aria-label="Bed target -5">-</Button>
                <Input
                  type="number"
                  value={bedInput}
                  min={0}
                  max={120}
                  step={1}
                  onChange={e => setBedInput(Number(e.target.value))}
                  className="cc-value h-[34px] w-20 flex-none px-2 text-center text-sm"
                  aria-label="Bed target temperature"
                  disabled={!isConnected}
                />
                <Button size="sm" variant="outline" className="w-[34px] px-0" onClick={() => setBedInput(Math.min(120, bedInput + 5))} disabled={!isConnected} aria-label="Bed target +5">+</Button>
                <Button size="sm" className="ml-auto" onClick={() => handleTemperatureChange("bed", [bedInput])} disabled={!isConnected}>Set</Button>
              </div>
            </div>
          </div>
        </StatusCard>

        {/* Print Speed Control */}
        <StatusCard title="Print Speed" icon={<Zap />}>
          <div className="grid grid-cols-2 gap-2.5">
            {speedProfiles.map((profile) => (
              <Button
                key={profile.id}
                variant={printSpeed === profile.id ? "default" : "outline"}
                size="sm"
                onClick={() => handleSpeedProfileChange(profile.id)}
                disabled={!isConnected || !(printProgress > 0 && printProgress < 100)}
                className="h-auto flex-col items-stretch gap-1 rounded-lg p-3 text-left"
              >
                <span>{profile.name}</span>
                <span className="cc-value text-xs font-normal opacity-75">{profile.speed}</span>
                <span className={`mt-1.5 block h-1 w-full rounded-md ${profile.color}`}></span>
              </Button>
            ))}
          </div>
        </StatusCard>

        {/* Fan & Light Control */}
        <StatusCard title="Fan & Lights" icon={<Fan />} className="md:col-span-2 lg:col-span-1">
          <div className="space-y-3">
            {/* Part Cooling Fan (ModelFan) */}
            <div className="flex items-center justify-between gap-3 rounded-md border border-rule-soft px-3 py-2.5">
              <Label className="flex min-w-0 items-center gap-2 text-foreground">
                <Fan className={`h-4 w-4 flex-none ${isModelFanOn ? "animate-spin text-tone" : "text-ink-3"}`} />
                Part Cooling Fan
                <span className="cc-value text-xs font-normal text-ink-2">{modelFanSpeed}%</span>
              </Label>
              <Switch
                checked={isModelFanOn}
                onCheckedChange={async (checked) => {
                  try {
                    await setFanSpeeds({ ModelFan: checked ? 100 : 0, AuxiliaryFan: auxFanSpeed });
                  } catch (error) {
                    console.error("ModelFan switch failed:", error);
                  }
                }}
                disabled={!isConnected}
              />
            </div>
            {isModelFanOn && (
              <div className="px-1 pb-1">
                <AnimatedSlider
                  label="Part Cooling Fan Speed"
                  value={[modelFanSpeed]}
                  onValueChange={async (value) => {
                    try {
                      await setFanSpeeds({ ModelFan: value[0], AuxiliaryFan: auxFanSpeed });
                    } catch (error) {
                      console.error("ModelFan speed change failed:", error);
                    }
                  }}
                  max={100}
                  min={0}
                  step={5}
                  unit="%"
                  icon={<Fan className="h-4 w-4 animate-spin text-tone" />}
                />
              </div>
            )}
            {/* Exhaust Fan (AuxiliaryFan) */}
            <div className="flex items-center justify-between gap-3 rounded-md border border-rule-soft px-3 py-2.5">
              <Label className="flex min-w-0 items-center gap-2 text-foreground">
                <Fan className={`h-4 w-4 flex-none ${isAuxFanOn ? "animate-spin text-tone" : "text-ink-3"}`} />
                Exhaust Fan
                <span className="cc-value text-xs font-normal text-ink-2">{auxFanSpeed}%</span>
              </Label>
              <Switch
                checked={isAuxFanOn}
                onCheckedChange={async (checked) => {
                  try {
                    await setFanSpeeds({ ModelFan: modelFanSpeed, AuxiliaryFan: checked ? 100 : 0 });
                  } catch (error) {
                    console.error("AuxFan switch failed:", error);
                  }
                }}
                disabled={!isConnected}
              />
            </div>
            {isAuxFanOn && (
              <div className="px-1 pb-1">
                <AnimatedSlider
                  label="Exhaust Fan Speed"
                  value={[auxFanSpeed]}
                  onValueChange={async (value) => {
                    try {
                      await setFanSpeeds({ ModelFan: modelFanSpeed, AuxiliaryFan: value[0] });
                    } catch (error) {
                      console.error("AuxFan speed change failed:", error);
                    }
                  }}
                  max={100}
                  min={0}
                  step={5}
                  unit="%"
                  icon={<Fan className="h-4 w-4 animate-spin text-tone" />}
                />
              </div>
            )}
            {/* LED Lights */}
            <div className="flex items-center justify-between gap-3 rounded-md border border-rule-soft px-3 py-2.5">
              <Label className="flex min-w-0 items-center gap-2 text-foreground">
                <Lightbulb className={`h-4 w-4 flex-none ${isLightsOn ? "text-tone" : "text-ink-3"}`} />
                LED Lights
              </Label>
              <Switch
                checked={isLightsOn}
                onCheckedChange={handleLightingToggle}
                disabled={!isConnected}
              />
            </div>
          </div>
        </StatusCard>
      </div>

      {/* 03 Pohyb a system */}
      <div className="nx-section-head">
        <span className="nx-section-head__num">03</span>
        <h2>Motion &amp; System</h2>
      </div>
      <div className="grid grid-cols-1 items-start gap-[18px] lg:grid-cols-3">
        {/* Stepper Control */}
        <StatusCard title="Stepper Control" icon={<Cog />} className="lg:col-span-2">
          <Tabs defaultValue="movement" className="w-full">
            <TabsList>
              <TabsTrigger value="movement">Movement</TabsTrigger>
              <TabsTrigger value="homing">Homing</TabsTrigger>
            </TabsList>

            <TabsContent value="movement" className="space-y-5">
              <div className="flex flex-wrap gap-8">
                <div className="space-y-2.5">
                  <div className="cc-label">X/Y Movement</div>
                  <div className="grid grid-cols-[repeat(3,42px)] gap-1.5">
                    <div></div>
                    <Button size="icon" variant="outline" onClick={() => handleAxisMovement("Y", 1)} disabled={!isConnected} aria-label="Y+">
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <div></div>
                    <Button size="icon" variant="outline" onClick={() => handleAxisMovement("X", -1)} disabled={!isConnected} aria-label="X-">
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="outline" disabled={!isConnected} aria-hidden="true" tabIndex={-1}>
                      <Move className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="outline" onClick={() => handleAxisMovement("X", 1)} disabled={!isConnected} aria-label="X+">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <div></div>
                    <Button size="icon" variant="outline" onClick={() => handleAxisMovement("Y", -1)} disabled={!isConnected} aria-label="Y-">
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <div></div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="cc-label">Z Movement</div>
                  <div className="flex w-[72px] flex-col gap-1.5">
                    <Button variant="outline" className="cc-value" onClick={() => handleAxisMovement("Z", 1)} disabled={!isConnected}>
                      Z+
                    </Button>
                    <Button variant="outline" className="cc-value" onClick={() => handleAxisMovement("Z", -1)} disabled={!isConnected}>
                      Z-
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-rule-soft pt-4">
                <span className="cc-label">Step Size</span>
                <div className="flex flex-wrap gap-1.5">
                  {[0.1, 1, 10, 100].map((step) => (
                    <Button
                      key={step}
                      size="sm"
                      variant={selectedStepSize === step ? "default" : "outline"}
                      className="cc-value font-normal"
                      onClick={() => setSelectedStepSize(step)}
                    >
                      {step}mm
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="homing">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <Button variant="outline" onClick={() => handleHoming("X")} disabled={!isConnected}>
                  <Home className="h-4 w-4" />
                  Home X
                </Button>
                <Button variant="outline" onClick={() => handleHoming("Y")} disabled={!isConnected}>
                  <Home className="h-4 w-4" />
                  Home Y
                </Button>
                <Button variant="outline" onClick={() => handleHoming("Z")} disabled={!isConnected}>
                  <Home className="h-4 w-4" />
                  Home Z
                </Button>
                <Button onClick={() => handleHoming()} disabled={!isConnected}>
                  <Home className="h-4 w-4" />
                  Home All
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </StatusCard>

        {/* System Status */}
        <StatusCard
          title="System Status"
          icon={<Activity />}
          status={isConnected ? "online" : "offline"}
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm">
                  <Cpu className="h-4 w-4 text-ink-2" />
                  Nozzle Temp
                </span>
                <span className="cc-value text-sm">{formatTemperature(status?.TempOfNozzle)}°C</span>
              </div>
              <AnimatedProgress value={Math.min(((status?.TempOfNozzle || 0) / 250) * 100, 100)} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm">
                  <MemoryStick className="h-4 w-4 text-ink-2" />
                  Bed Temp
                </span>
                <span className="cc-value text-sm">{formatTemperature(status?.TempOfHotbed)}°C</span>
              </div>
              <AnimatedProgress value={Math.min(((status?.TempOfHotbed || 0) / 100) * 100, 100)} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm">
                  <HardDrive className="h-4 w-4 text-ink-2" />
                  Storage
                </span>
                <span className="cc-value text-sm">
                  {attributes?.RemainingMemory
                    ? `${(attributes.RemainingMemory / 1024 / 1024 / 1024).toFixed(1)}GB`
                    : "Unknown"}
                </span>
              </div>
              <AnimatedProgress
                value={
                  attributes?.RemainingMemory
                    ? Math.max(0, 100 - (attributes.RemainingMemory / 1024 / 1024 / 1024 / 32) * 100)
                    : 0
                }
              />
            </div>

            <div className="space-y-1.5 border-t border-rule-soft pt-4">
              <div className="cc-value break-all text-xs text-ink-2">Firmware: {attributes?.FirmwareVersion || "Unknown"}</div>
              <div className="cc-value break-all text-xs text-ink-2">Protocol: {attributes?.ProtocolVersion || "Unknown"}</div>
              <span className={isConnected ? "nx-tag nx-tag--ok" : "nx-tag nx-tag--bad"}>{isConnected ? "Connected" : "Disconnected"}</span>
            </div>
          </div>
        </StatusCard>
      </div>

      {/* Advanced (Dev Only) */}
      <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen} className="mt-12">
        <button
          type="button"
          className="mb-3 flex w-full cursor-pointer select-none items-center gap-2 border-t border-dashed border-bad bg-transparent pt-3 text-left text-bad"
          aria-expanded={isAdvancedOpen}
          onClick={() => setIsAdvancedOpen(v => !v)}
        >
          {isAdvancedOpen ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          <span className="cc-head text-xl">Advanced (Dev Only)</span>
        </button>
        {isAdvancedOpen && (
          <div className="rounded-lg border border-dashed border-bad bg-paper p-4">
            <Tabs defaultValue="files" className="w-full">
              <TabsList className="mb-1">
                {tabsConfig.map(tab => (
                  <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>
                ))}
              </TabsList>
              {tabsConfig.map(tab => (
                <TabsContent key={tab.id} value={tab.id}>
                  <tab.component {...tabProps} />
                </TabsContent>
              ))}
            </Tabs>
          </div>
        )}
      </Collapsible>

      {/* Footer with protocol credit and quote */}
      <div className="mt-12 border-t border-rule-soft pt-5 text-center text-xs text-ink-3">
        <div>Protocol put together by <span className="font-semibold text-ink-2">voidsshadows</span> on Discord.</div>
        <div className="mt-2 font-serif text-sm italic">“Life moves pretty fast. If you don't stop and look around once in a while, you could miss it.”<br />— Ferris Bueller's Day Off</div>
      </div>
    </div>
  )
}
