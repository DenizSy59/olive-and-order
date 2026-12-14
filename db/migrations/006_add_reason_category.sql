ALTER TABLE return_requests
  ADD COLUMN reason_category TEXT NOT NULL DEFAULT 'other'
  CHECK (reason_category IN ('damaged', 'wrong_item', 'not_as_described', 'size_or_fit', 'changed_mind', 'other'));
