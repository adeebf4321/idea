-- Schema for Idea Vault Supabase Database
-- Run this script in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query -> Run)

CREATE TABLE IF NOT EXISTS public.ideas (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT 'cyan',
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  is_pinned BOOLEAN DEFAULT FALSE,
  user_id TEXT NOT NULL
);

-- Enable Row Level Security (optional, but good practice for public schemas)
ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;

-- Allow all operations for authenticated and anonymous users via API/server
CREATE POLICY "Allow all access to ideas" 
ON public.ideas 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Create an index on user_id and created_at for faster queries
CREATE INDEX IF NOT EXISTS idx_ideas_user_id ON public.ideas(user_id);
CREATE INDEX IF NOT EXISTS idx_ideas_created_at ON public.ideas(created_at DESC);
