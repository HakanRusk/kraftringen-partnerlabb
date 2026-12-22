-- Separat, frivillig lagring. Körs bara lokalt i proven.
CREATE TABLE IF NOT EXISTS market_reports (
  period_start TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  published_on TEXT NOT NULL,
  public_json TEXT NOT NULL,
  private_json TEXT,
  PRIMARY KEY (period_start, revision)
);
