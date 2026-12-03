
CREATE OR REPLACE FUNCTION public.decrement_product_stock(_items jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  item jsonb;
  pid uuid;
  qty int;
  current_stock int;
  current_status text;
  failures jsonb := '[]'::jsonb;
BEGIN
  -- First pass: validate all items
  FOR item IN SELECT * FROM jsonb_array_elements(_items) LOOP
    pid := (item->>'product_id')::uuid;
    qty := (item->>'quantity')::int;

    SELECT stock_quantity, stock_status INTO current_stock, current_status
    FROM public.products WHERE id = pid FOR UPDATE;

    IF NOT FOUND THEN
      failures := failures || jsonb_build_object('product_id', pid, 'reason', 'not_found');
      CONTINUE;
    END IF;

    -- Skip pre-order items (no stock deduction)
    IF current_status = 'pre_order' THEN
      CONTINUE;
    END IF;

    IF current_status = 'out_of_stock' OR current_stock < qty THEN
      failures := failures || jsonb_build_object(
        'product_id', pid,
        'reason', 'insufficient_stock',
        'available', COALESCE(current_stock, 0),
        'requested', qty
      );
    END IF;
  END LOOP;

  IF jsonb_array_length(failures) > 0 THEN
    RETURN jsonb_build_object('success', false, 'failures', failures);
  END IF;

  -- Second pass: apply
  FOR item IN SELECT * FROM jsonb_array_elements(_items) LOOP
    pid := (item->>'product_id')::uuid;
    qty := (item->>'quantity')::int;

    UPDATE public.products
    SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 0) - qty),
        stock_status = CASE
          WHEN stock_status = 'pre_order' THEN 'pre_order'
          WHEN COALESCE(stock_quantity, 0) - qty <= 0 THEN 'out_of_stock'
          ELSE stock_status
        END,
        updated_at = now()
    WHERE id = pid AND stock_status <> 'pre_order';
  END LOOP;

  RETURN jsonb_build_object('success', true);
END;
$$;
