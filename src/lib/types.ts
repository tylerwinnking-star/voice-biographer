export type Parent = {
  id: string;
  user_id: string;
  name: string;
  phone_number: string;
  timezone: string;
  call_day: number; // 0 = Sunday
  call_time: string; // "HH:MM:SS", local to timezone
  starter_topics: string[];
  active: boolean;
};

export type CallStatus = "scheduled" | "in_progress" | "completed" | "no_answer" | "failed";

export type Call = {
  id: string;
  parent_id: string;
  status: CallStatus;
  scheduled_at: string;
  completed_at: string | null;
  audio_url: string | null;
  raw_transcript: string | null;
  cleaned_chapter: string | null;
  summary: string | null;
  follow_ups: string[];
  ended_reason: string | null;
};
