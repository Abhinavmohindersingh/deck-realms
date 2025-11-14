/*
  # Fix Cards Table Insert Policy

  1. Changes
    - Add INSERT policy to allow anyone to insert cards
    - This enables card generation from the application
*/

CREATE POLICY "Anyone can insert cards"
  ON cards
  FOR INSERT
  TO public
  WITH CHECK (true);
