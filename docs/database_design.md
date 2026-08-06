# Database Design

This document details the dual-database schema design for the AI Palmistry & Tarot Intelligence Platform.

## 1. PostgreSQL (Relational Data)
Used for structured data requiring strong consistency, relationships, and transactional integrity.

### Tables

**`users`**
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password_hash` (String)
- `name` (String)
- `age_group` (String)
- `role` (Enum: User, TarotReader, SpiritualConsultant, Admin)
- `interests` (JSONB)
- `spiritual_goals` (JSONB)
- `reading_preferences` (JSONB)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

**`reading_sessions`**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key -> users.id)
- `type` (Enum: Palmistry, Tarot, Combined)
- `status` (String)
- `insight_score` (Float)
- `created_at` (Timestamp)

**`notifications`**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key -> users.id)
- `type` (String)
- `title` (String)
- `message` (Text)
- `is_read` (Boolean, Default: false)
- `created_at` (Timestamp)

**`recommendations`**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key -> users.id)
- `session_id` (UUID, Foreign Key -> reading_sessions.id)
- `category` (String)
- `content` (Text)
- `relevance_score` (Float)
- `created_at` (Timestamp)

## 2. MongoDB (Semi-Structured Data)
Used for flexible, document-based storage of complex reading outputs and AI interpretations.

### Collections

**`palm_readings`**
- `_id`, `user_id`, `session_id`
- `image_path`, `preprocessed_image_path`
- `features`: Nested object containing confidence and interpretations for: `life_line`, `head_line`, `heart_line`, `fate_line`, `sun_line`, `palm_shape`, `finger_structure`
- `analysis_confidence`
- `created_at`

**`tarot_readings`**
- `_id`, `user_id`, `session_id`
- `spread_type`, `deck_type`
- `cards`: Array of objects (position, card_name, orientation, image_url, interpretation)
- `overall_interpretation`
- `created_at`

**`interpretations`**
- `_id`, `session_id`, `user_id`, `type`
- `insights`: Nested object across 7 categories (personality, relationships, career, finance, health, personal_growth, life_opportunities)
- `scores`: Object tracking individual component scores for the Weighted Insight Score.
- `created_at`
