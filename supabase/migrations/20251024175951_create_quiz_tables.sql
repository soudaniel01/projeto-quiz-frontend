/*
  # Create Quiz Data Tables

  1. New Tables
    - `quiz_sessions`
      - `id` (uuid, primary key)
      - `name` (text) - User's name
      - `birth_date` (date) - Date of birth for astrology
      - `zodiac_sign` (text) - Calculated zodiac sign
      - `phone` (text) - WhatsApp contact
      - `created_at` (timestamptz)
      - `completed_at` (timestamptz)
    
    - `quiz_responses`
      - `id` (uuid, primary key)
      - `session_id` (uuid, foreign key)
      - `stage` (integer) - Quiz stage number
      - `question` (text) - Question identifier
      - `answer` (jsonb) - Answer data
      - `created_at` (timestamptz)
    
    - `dream_entries`
      - `id` (uuid, primary key)
      - `session_id` (uuid, foreign key)
      - `dream_title` (text) - User's dream title
      - `dream_description` (text) - Full dream description
      - `intuition_theme` (text) - What user thinks dream means
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public can insert (for quiz flow)
    - No policies for reading (admin only via service role)
*/

CREATE TABLE IF NOT EXISTS quiz_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  birth_date date NOT NULL,
  zodiac_sign text,
  phone text,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE IF NOT EXISTS quiz_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  stage integer NOT NULL,
  question text NOT NULL,
  answer jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dream_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  dream_title text,
  dream_description text NOT NULL,
  intuition_theme text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE dream_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create quiz session"
  ON quiz_sessions
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can create quiz response"
  ON quiz_responses
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can create dream entry"
  ON dream_entries
  FOR INSERT
  TO anon
  WITH CHECK (true);