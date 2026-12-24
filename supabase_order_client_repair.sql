BEGIN;

-- Link enquiries to an existing client only when email/phone identify one unique row.
WITH client_matches AS (
    SELECT DISTINCT
        e.id AS enquiry_id,
        c.id AS client_id
    FROM public.enquiries AS e
    JOIN public.clients AS c
      ON (
          NULLIF(BTRIM(e.email), '') IS NOT NULL
          AND LOWER(BTRIM(c.email)) = LOWER(BTRIM(e.email))
      )
      OR (
          LENGTH(REGEXP_REPLACE(COALESCE(e.mobile, ''), '\D', '', 'g')) >= 10
          AND RIGHT(REGEXP_REPLACE(COALESCE(c.mobile, ''), '\D', '', 'g'), 10)
              = RIGHT(REGEXP_REPLACE(COALESCE(e.mobile, ''), '\D', '', 'g'), 10)
      )
    WHERE e.client_id IS NULL
), unambiguous_matches AS (
    SELECT enquiry_id, (ARRAY_AGG(client_id))[1] AS client_id
    FROM client_matches
    GROUP BY enquiry_id
    HAVING COUNT(*) = 1
)
UPDATE public.enquiries AS e
SET client_id = matches.client_id
FROM unambiguous_matches AS matches
WHERE e.id = matches.enquiry_id;

-- Make linked orders use the enquiry's canonical client record.
UPDATE public.orders AS o
SET client_id = e.client_id
FROM public.quotations AS q
JOIN public.enquiries AS e ON e.id = q.enquiry_id
WHERE o.quotation_id = q.id
  AND e.client_id IS NOT NULL
  AND o.client_id IS DISTINCT FROM e.client_id;

-- Verify each linked order against its enquiry and client record.
SELECT
    o.order_number,
    q.quotation_number,
    e.enquiry_id,
    e.client_name AS enquiry_client_name,
    c.client_name AS linked_client_name,
    o.client_id = e.client_id AS client_link_matches
FROM public.orders AS o
JOIN public.quotations AS q ON q.id = o.quotation_id
JOIN public.enquiries AS e ON e.id = q.enquiry_id
LEFT JOIN public.clients AS c ON c.id = o.client_id
ORDER BY o.created_at DESC;

COMMIT;
