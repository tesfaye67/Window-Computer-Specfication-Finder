import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('systemAPI', {
  getCpuInfo: () => ipcRenderer.invoke('get-cpu-info'),
  getRamInfo: () => ipcRenderer.invoke('get-ram-info'),
  getStorageInfo: () => ipcRenderer.invoke('get-storage-info'),
  getBatteryInfo: () => ipcRenderer.invoke('get-battery-info'),
  getOsInfo: () => ipcRenderer.invoke('get-os-info'),
  getGpuInfo: () => ipcRenderer.invoke('get-gpu-info'),
})
