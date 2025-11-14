/*
  # Market System Schema

  ## Overview
  Creates a complete card trading marketplace where players can list cards for trade,
  make offers, and complete trades with other players.

  ## New Tables

  ### `profiles`
  - `id` (uuid, primary key) - References auth.users
  - `username` (text, unique) - Player's display name
  - `created_at` (timestamptz) - Account creation timestamp

  ### `market_listings`
  - `id` (uuid, primary key) - Unique listing identifier
  - `seller_id` (uuid) - References profiles.id
  - `card_suit` (text) - Card suit being offered (hearts, diamonds, clubs, spades)
  - `card_rank` (text) - Card rank being offered (2-10, J, Q, K, A)
  - `wanted_suit` (text, nullable) - Desired card suit
  - `wanted_rank` (text, nullable) - Desired card rank
  - `description` (text) - Additional listing details
  - `status` (text) - Listing status (active, completed, cancelled)
  - `created_at` (timestamptz) - Listing creation time
  - `updated_at` (timestamptz) - Last update time

  ### `trade_offers`
  - `id` (uuid, primary key) - Unique offer identifier
  - `listing_id` (uuid) - References market_listings.id
  - `buyer_id` (uuid) - References profiles.id
  - `offered_suit` (text) - Card suit being offered
  - `offered_rank` (text) - Card rank being offered
  - `message` (text) - Optional message from buyer
  - `status` (text) - Offer status (pending, accepted, rejected, countered)
  - `created_at` (timestamptz) - Offer creation time
  - `updated_at` (timestamptz) - Last update time

  ### `counter_offers`
  - `id` (uuid, primary key) - Unique counter offer identifier
  - `original_offer_id` (uuid) - References trade_offers.id
  - `counter_suit` (text) - Counter offered card suit
  - `counter_rank` (text) - Counter offered card rank
  - `message` (text) - Message explaining counter offer
  - `status` (text) - Counter status (pending, accepted, rejected)
  - `created_at` (timestamptz) - Counter offer creation time

  ## Security
  - Enable RLS on all tables
  - Profiles: Users can read all profiles, but only update their own
  - Market Listings: Anyone can read active listings, only seller can create/update/delete their listings
  - Trade Offers: Users can read offers related to their listings or offers they made, create offers, update their own offers
  - Counter Offers: Users can read counters related to their offers/listings, sellers can create counters, buyers can accept/reject

  ## Important Notes
  1. All card operations assume users have the cards in their deck (enforced at application level)
  2. When a trade is accepted, the application handles the card swap
  3. Listings and offers track history through status changes
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create market listings table
CREATE TABLE IF NOT EXISTS market_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  card_suit text NOT NULL,
  card_rank text NOT NULL,
  wanted_suit text,
  wanted_rank text,
  description text DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE market_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active listings"
  ON market_listings FOR SELECT
  TO authenticated
  USING (status = 'active' OR seller_id = auth.uid());

CREATE POLICY "Users can create their own listings"
  ON market_listings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can update their own listings"
  ON market_listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can delete their own listings"
  ON market_listings FOR DELETE
  TO authenticated
  USING (auth.uid() = seller_id);

-- Create trade offers table
CREATE TABLE IF NOT EXISTS trade_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES market_listings(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  offered_suit text NOT NULL,
  offered_rank text NOT NULL,
  message text DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE trade_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view offers related to them"
  ON trade_offers FOR SELECT
  TO authenticated
  USING (
    buyer_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM market_listings
      WHERE market_listings.id = trade_offers.listing_id
      AND market_listings.seller_id = auth.uid()
    )
  );

CREATE POLICY "Users can create trade offers"
  ON trade_offers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can update their own offers"
  ON trade_offers FOR UPDATE
  TO authenticated
  USING (auth.uid() = buyer_id)
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Sellers can update offers on their listings"
  ON trade_offers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM market_listings
      WHERE market_listings.id = trade_offers.listing_id
      AND market_listings.seller_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM market_listings
      WHERE market_listings.id = trade_offers.listing_id
      AND market_listings.seller_id = auth.uid()
    )
  );

-- Create counter offers table
CREATE TABLE IF NOT EXISTS counter_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_offer_id uuid NOT NULL REFERENCES trade_offers(id) ON DELETE CASCADE,
  counter_suit text NOT NULL,
  counter_rank text NOT NULL,
  message text DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE counter_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view counters related to them"
  ON counter_offers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM trade_offers
      WHERE trade_offers.id = counter_offers.original_offer_id
      AND (
        trade_offers.buyer_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM market_listings
          WHERE market_listings.id = trade_offers.listing_id
          AND market_listings.seller_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Sellers can create counter offers"
  ON counter_offers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trade_offers
      JOIN market_listings ON market_listings.id = trade_offers.listing_id
      WHERE trade_offers.id = counter_offers.original_offer_id
      AND market_listings.seller_id = auth.uid()
    )
  );

CREATE POLICY "Buyers can update counter offer status"
  ON counter_offers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM trade_offers
      WHERE trade_offers.id = counter_offers.original_offer_id
      AND trade_offers.buyer_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trade_offers
      WHERE trade_offers.id = counter_offers.original_offer_id
      AND trade_offers.buyer_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_market_listings_seller ON market_listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_market_listings_status ON market_listings(status);
CREATE INDEX IF NOT EXISTS idx_trade_offers_listing ON trade_offers(listing_id);
CREATE INDEX IF NOT EXISTS idx_trade_offers_buyer ON trade_offers(buyer_id);
CREATE INDEX IF NOT EXISTS idx_counter_offers_original ON counter_offers(original_offer_id);