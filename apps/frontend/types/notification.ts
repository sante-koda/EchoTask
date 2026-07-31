export interface Notification {
  id: string;
  recipient: string;
  notification_type: string;
  title: string;
  message: string;
  related_task: string | null;
  related_meeting: string | null;
  is_read: boolean;
  created_at: string;
}
