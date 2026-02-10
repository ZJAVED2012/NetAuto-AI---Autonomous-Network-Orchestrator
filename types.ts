
export type Vendor = 'Cisco' | 'Juniper' | 'MikroTik' | 'Arista' | 'Ubiquiti' | 'Fortinet' | 'PaloAlto';
export type Protocol = 'SSH' | 'NETCONF' | 'RESTCONF' | 'SNMP' | 'API';
export type DeviceStatus = 'Online' | 'Offline' | 'Configuring' | 'Warning' | 'Error' | 'Syncing';

export interface NetworkDevice {
  id: string;
  name: string;
  ip: string;
  vendor: Vendor;
  model: string;
  status: DeviceStatus;
  protocol: Protocol;
  username?: string;
  password?: string;
  lastBackup?: string;
  cpuUsage: number;
  memoryUsage: number;
  uptime: string;
  firmware?: string;
}

export interface DeploymentLog {
  id: string;
  timestamp: string;
  deviceId: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'ROLLBACK';
  message: string;
  details?: string;
}

export interface MetricPoint {
  time: string;
  value: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  thinking?: string;
}

export interface GroundingChunk {
  maps?: {
    uri: string;
    title: string;
  };
}
