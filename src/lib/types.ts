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
  // The storyteller's own spoken yes on a call (written by the Vapi webhook). Until it covers this phone number, every
  // call opens with the consent question.
  consent_at?: string | null;
  consent_text_version?: string | null;
  consent_given_by?: string | null; // 'storyteller_voice'
  consent_phone_number?: string | null;
  // The account holder's checkbox: permission for the first (consent) call to this number.
  call_permission_at?: string | null;
  call_permission_by?: string | null;
  call_permission_phone?: string | null;
  call_permission_version?: string | null;
  paused_reason?: "consent_unclear" | null; // paused automatically: the consent call ended without a clear yes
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
