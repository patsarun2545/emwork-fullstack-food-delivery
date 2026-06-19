-- ===== Q5: Rush Hour Cancellation Crisis =====

CREATE TABLE cancellation_logs (
  id                      BIGSERIAL PRIMARY KEY,
  rider_id                INT NOT NULL REFERENCES riders(id),
  order_id                INT NOT NULL REFERENCES orders(id),
  zone_id                 INT NOT NULL,
  cancelled_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reason_code             VARCHAR(50),
  distance_to_restaurant  FLOAT,
  time_since_accept_sec   INT,
  had_incentive           BOOLEAN
);

CREATE INDEX idx_cancel_rider_time ON cancellation_logs(rider_id, cancelled_at);
CREATE INDEX idx_cancel_zone       ON cancellation_logs(zone_id, cancelled_at);

CREATE TABLE zone_incentives (
  id           BIGSERIAL PRIMARY KEY,
  zone_id      INT NOT NULL,
  bonus_amount DECIMAL(10,2) NOT NULL,
  reason       VARCHAR(100),
  active_from  TIMESTAMPTZ NOT NULL,
  active_until TIMESTAMPTZ NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Fraud Detection Query
SELECT
  rider_id,
  COUNT(*)                                        AS total_cancels,
  AVG(time_since_accept_sec)                      AS avg_accept_to_cancel_sec,
  SUM(CASE WHEN had_incentive THEN 1 ELSE 0 END)  AS cancel_with_bonus_count,
  COUNT(*) FILTER (
    WHERE cancelled_at::time BETWEEN '11:00' AND '14:00'
       OR cancelled_at::time BETWEEN '17:00' AND '20:00'
  )                                               AS rush_hour_cancels
FROM cancellation_logs
WHERE cancelled_at >= NOW() - INTERVAL '7 days'
GROUP BY rider_id
HAVING COUNT(*) >= 5
ORDER BY total_cancels DESC;