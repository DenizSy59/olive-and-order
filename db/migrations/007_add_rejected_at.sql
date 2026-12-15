-- "Already returned" must skip rejected requests, also after they are closed.
-- A request that is Rejected and then Closed no longer says "Rejected" in its status,
-- so we keep the moment of rejection in its own column instead of searching the history.
ALTER TABLE return_requests ADD COLUMN rejected_at TIMESTAMPTZ;

UPDATE return_requests r
SET rejected_at = h.changed_at
FROM status_history h
WHERE h.return_id = r.id AND h.to_status = 'Rejected';

-- Rejected requests always have the date, and only they (or their closed form) can have it.
ALTER TABLE return_requests
  ADD CONSTRAINT return_requests_rejected_at_check
  CHECK (
    (status = 'Rejected' AND rejected_at IS NOT NULL)
    OR (status = 'Closed')
    OR (status NOT IN ('Rejected', 'Closed') AND rejected_at IS NULL)
  );
