-- ================================================
-- Migration: Initialize Database Extensions
-- Created: 2026-01-20
-- Description: Enable required PostgreSQL extensions
-- ================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pg_cron for scheduled jobs
CREATE EXTENSION IF NOT EXISTS "pg_cron";

-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
