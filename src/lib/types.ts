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
  consent_at?: string | null; // when the account holder confirmed the person agreed to AI calls and recording
  consent_text_version?: string | null;
  consent_given_by?: string | null;
  consent_phone_number?: string | null; // consent covers this number; a new number needs new consent
  opted_out_at?: string | null; // the person asked not to be called again; never resumed automatically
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
