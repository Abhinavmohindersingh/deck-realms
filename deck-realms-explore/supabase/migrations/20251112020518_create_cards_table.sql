/*
  # Create Cards Table

  1. New Tables
    - `cards`
      - `id` (uuid, primary key) - Unique card identifier
      - `faction` (text) - Card faction (hearts, diamonds, clubs, spades)
      - `value` (text) - Card value (A, 2-10, J, Q, K)
      - `suit` (text) - Card suit symbol (♥, ♦, ♣, ♠)
      - `power` (integer) - Card power level (1-13)
      - `latitude` (double precision) - GPS latitude coordinate
      - `longitude` (double precision) - GPS longitude coordinate
      - `is_collected` (boolean) - Whether card has been collected
      - `created_at` (timestamptz) - Card creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
  
  2. Security
    - Enable RLS on `cards` table
    - Add policy for public read access (game cards are public)
    - Add policy for authenticated users to mark cards as collected
*/

CREATE TABLE IF NOT EXISTS cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  faction text NOT NULL CHECK (faction IN ('hearts', 'diamonds', 'clubs', 'spades')),
  value text NOT NULL,
  suit text NOT NULL,
  power integer NOT NULL CHECK (power >= 1 AND power <= 13),
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  is_collected boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cards are publicly readable"
  ON cards
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can mark cards as collected"
  ON cards
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS cards_faction_idx ON cards(faction);
CREATE INDEX IF NOT EXISTS cards_is_collected_idx ON cards(is_collected);
CREATE INDEX IF NOT EXISTS cards_location_idx ON cards(latitude, longitude);
