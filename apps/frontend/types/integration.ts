export interface Integration {
  provider: string;
  connected: boolean;
  status?: string;
}

export interface ConnectResponse {
  auth_url: string;
}

export interface ExternalMeeting {
  id: string;
  provider: string;
  external_id: string;
  title: string;
  description: string;
  meeting_url: string;
  platform: string;
  import_status: string;
  start_time: string;
  end_time: string;
  created_at: string;
}

export interface ImportResponse {
  status: string;
  meeting_id: string;
}
