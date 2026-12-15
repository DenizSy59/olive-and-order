-- Columns that the app filters or sorts by, or joins on.
CREATE INDEX notes_return_idx ON notes (return_id);
CREATE INDEX status_history_return_idx ON status_history (return_id);
CREATE INDEX special_decisions_return_idx ON special_decisions (return_id);
CREATE INDEX return_requests_status_idx ON return_requests (status);
CREATE INDEX return_requests_created_idx ON return_requests (created_at DESC, id DESC);
